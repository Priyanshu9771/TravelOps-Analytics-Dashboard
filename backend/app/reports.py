import os
import io
import csv
from datetime import datetime, timedelta
import pandas as pd
from sqlalchemy.orm import Session

# ReportLab imports for PDF generation
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.pdfgen import canvas

from .models import Booking, Agent, Destination
from .analytics import detect_data_health

class NumberedCanvas(canvas.Canvas):
    """Canvas wrapper to support 'Page X of Y' dynamic footers"""
    def __init__(self, *args, **kwargs):
        super(NumberedCanvas, self).__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            super(NumberedCanvas, self).showPage()
        super(NumberedCanvas, self).save()

    def draw_page_number(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748B"))
        
        # Header banner on every page
        self.setStrokeColor(colors.HexColor("#E2E8F0"))
        self.setLineWidth(0.5)
        self.line(36, 756, 576, 756)
        self.drawString(36, 762, "TravelOps B2B Analytics Executive Report")
        
        # Footer
        self.line(36, 45, 576, 45)
        self.drawString(36, 32, "Confidential - For Internal Business Analyst Use Only")
        page_text = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(576, 32, page_text)
        self.restoreState()


def get_reporting_data(db: Session, interval: str):
    """Filters database bookings based on interval from the latest booking date"""
    df_bookings = pd.read_sql("SELECT * FROM bookings", db.bind)
    df_agents = pd.read_sql("SELECT * FROM agents", db.bind)
    df_destinations = pd.read_sql("SELECT * FROM destinations", db.bind)
    
    if df_bookings.empty:
        return None, None
        
    df_bookings['b_date'] = pd.to_datetime(df_bookings['booking_date'])
    latest_date = df_bookings['b_date'].max()
    
    # Calculate start date of interval
    if interval == "Daily":
        start_date = latest_date
    elif interval == "Weekly":
        start_date = latest_date - timedelta(days=6)
    else:  # Monthly
        start_date = latest_date - timedelta(days=29)
        
    # Filter bookings for the period
    period_df = df_bookings[(df_bookings['b_date'] >= start_date) & (df_bookings['b_date'] <= latest_date)].copy()
    
    if period_df.empty:
        return period_df, {
            "interval": interval, "total_bookings": 0, "total_revenue": 0.0,
            "total_profit": 0.0, "cancellation_rate": 0.0, "pending_payments": 0.0,
            "top_agent": "N/A", "top_destination": "N/A", "quality_score": 100.0, "issue_count": 0
        }
        
    # Standard metrics
    active_df = period_df[period_df['booking_status'] != 'Cancelled']
    total_bookings = len(period_df)
    total_revenue = active_df['amount'].sum()
    total_profit = active_df['profit'].sum()
    
    cancels = len(period_df[period_df['booking_status'] == 'Cancelled'])
    cancel_rate = (cancels / total_bookings) * 100 if total_bookings > 0 else 0
    pending_payments = period_df[period_df['payment_status'].isin(['Pending', 'Unpaid'])]['amount'].sum()
    
    # Top Agent
    if not active_df.empty:
        top_agent_id = active_df.groupby('agent_id')['amount'].sum().idxmax()
        top_agent = df_agents[df_agents['id'] == top_agent_id]['name'].values[0]
    else:
        top_agent = "N/A"
        
    # Top Destination
    if not active_df.empty:
        top_dest_id = active_df.groupby('destination_id')['id'].count().idxmax()
        top_destination = df_destinations[df_destinations['id'] == top_dest_id]['name'].values[0]
    else:
        top_destination = "N/A"
        
    # Health checks for this period
    health = detect_data_health(period_df, df_agents)
    
    summary = {
        "interval": interval,
        "start_date": start_date.strftime("%Y-%m-%d"),
        "end_date": latest_date.strftime("%Y-%m-%d"),
        "total_bookings": total_bookings,
        "total_revenue": round(float(total_revenue), 2),
        "total_profit": round(float(total_profit), 2),
        "cancellation_rate": round(float(cancel_rate), 1),
        "pending_payments": round(float(pending_payments), 2),
        "top_agent": top_agent,
        "top_destination": top_destination,
        "quality_score": health["quality_score"],
        "issue_count": health["total_anomalies"]
    }
    
    return period_df, summary


def generate_csv_report(df: pd.DataFrame, db: Session) -> str:
    """Generates standard CSV content for download"""
    if df.empty:
        return "No bookings found in this period."
        
    # Enrich with Agent and Destination names
    df_agents = pd.read_sql("SELECT id, name FROM agents", db.bind)
    df_dests = pd.read_sql("SELECT id, name FROM destinations", db.bind)
    
    agents_dict = df_agents.set_index('id')['name'].to_dict()
    dests_dict = df_dests.set_index('id')['name'].to_dict()
    
    df['Agent Name'] = df['agent_id'].map(agents_dict)
    df['Destination'] = df['destination_id'].map(dests_dict)
    
    # Select and rename columns
    columns_mapping = {
        'id': 'Booking ID',
        'Agent Name': 'Agent Name',
        'customer_name': 'Customer Name',
        'Destination': 'Destination',
        'booking_type': 'Booking Type',
        'booking_date': 'Booking Date',
        'travel_date': 'Travel Date',
        'amount': 'Booking Amount',
        'cost': 'Cost',
        'profit': 'Profit',
        'payment_status': 'Payment Status',
        'booking_status': 'Booking Status'
    }
    
    # Reindex and select
    export_df = df.reindex(columns=list(columns_mapping.keys()))
    export_df = export_df.rename(columns=columns_mapping)
    
    output = io.StringIO()
    export_df.to_csv(output, index=False)
    return output.getvalue()


def generate_pdf_report(df: pd.DataFrame, summary: dict, db: Session) -> bytes:
    """Generates a premium executive business report in PDF format using ReportLab"""
    buffer = io.BytesIO()
    
    # Page setup
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=54,
        bottomMargin=54
    )
    
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=colors.HexColor("#1E3A8A"), # Deep Navy
        spaceAfter=6
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#64748B"), # Slate Gray
        spaceAfter=15
    )
    
    h2_style = ParagraphStyle(
        'SectionHeader',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor("#0F172A"),
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#334155")
    )
    
    kpi_title_style = ParagraphStyle(
        'KpiTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=11,
        textColor=colors.HexColor("#475569"),
        alignment=1 # Center
    )
    
    kpi_value_style = ParagraphStyle(
        'KpiValue',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=16,
        textColor=colors.HexColor("#1E3A8A"),
        alignment=1 # Center
    )

    story = []
    
    # Title & Metadata Banner
    story.append(Spacer(1, 15))
    story.append(Paragraph(f"{summary['interval']} TravelOps Analytics Summary", title_style))
    story.append(Paragraph(
        f"Reporting Period: <b>{summary['start_date']}</b> to <b>{summary['end_date']}</b> | Generated on {datetime.now().strftime('%Y-%m-%d %H:%M')}", 
        subtitle_style
    ))
    
    # ----------------------------------------------------
    # Section 1: KPI Dashboard Grid
    # ----------------------------------------------------
    story.append(Paragraph("Executive Performance Metrics", h2_style))
    
    # Format KPIs
    rev_formatted = f"${summary['total_revenue']:,.2f}"
    prof_formatted = f"${summary['total_profit']:,.2f}"
    pend_formatted = f"${summary['pending_payments']:,.2f}"
    
    # KPI Grid data (3 rows x 2 columns setup inside a nice reportlab table)
    kpis_data = [
        [
            Paragraph("<font color='#475569'><b>TOTAL BOOKINGS</b></font>", kpi_title_style),
            Paragraph("<font color='#475569'><b>TOTAL REVENUE</b></font>", kpi_title_style),
            Paragraph("<font color='#475569'><b>TOTAL NET PROFIT</b></font>", kpi_title_style)
        ],
        [
            Paragraph(f"<b>{summary['total_bookings']}</b>", kpi_value_style),
            Paragraph(f"<b>{rev_formatted}</b>", kpi_value_style),
            Paragraph(f"<b>{prof_formatted}</b>", kpi_value_style)
        ],
        [
            Paragraph("<font color='#475569'><b>CANCELLATION RATE</b></font>", kpi_title_style),
            Paragraph("<font color='#475569'><b>PENDING PAYMENTS</b></font>", kpi_title_style),
            Paragraph("<font color='#475569'><b>DATA HEALTH SCORE</b></font>", kpi_title_style)
        ],
        [
            Paragraph(f"<b>{summary['cancellation_rate']}%</b>", kpi_value_style),
            Paragraph(f"<b>{pend_formatted}</b>", kpi_value_style),
            Paragraph(f"<b>{summary['quality_score']}%</b>", kpi_value_style)
        ]
    ]
    
    kpi_table = Table(kpis_data, colWidths=[2.5*inch, 2.5*inch, 2.5*inch])
    kpi_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F8FAFC")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#E2E8F0")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(kpi_table)
    story.append(Spacer(1, 15))
    
    # ----------------------------------------------------
    # Section 2: Business Insights Summary
    # ----------------------------------------------------
    story.append(Paragraph("Strategic Insights", h2_style))
    
    insights_text = (
        f"During this reporting period, TravelOps generated <b>{rev_formatted}</b> in gross bookings with a net profit of <b>{prof_formatted}</b>, "
        f"representing an estimated profit margin of <b>{((summary['total_profit']/summary['total_revenue'])*100) if summary['total_revenue'] > 0 else 0:.1f}%</b>. "
        f"Our highest revenue-generating channel was led by agent <b>{summary['top_agent']}</b>, while the peak destination in terms of volume of trips was <b>{summary['top_destination']}</b>.<br/><br/>"
        f"<b>Operational Quality Control Note:</b> The data health check flagged <b>{summary['issue_count']}</b> record integrity anomalies, yielding an overall Data Quality Index of <b>{summary['quality_score']}%</b>. "
        f"It is highly recommended that BAs cross-verify booking amounts and travel schedules with local vendors to resolve discrepancies."
    )
    story.append(Paragraph(insights_text, body_style))
    story.append(Spacer(1, 15))
    
    # ----------------------------------------------------
    # Section 3: Recent Bookings Ledger
    # ----------------------------------------------------
    story.append(Paragraph(f"Recent Booking Logs (Top 10 records)", h2_style))
    
    # Enrich with agent names
    df_agents = pd.read_sql("SELECT id, name FROM agents", db.bind)
    agents_dict = df_agents.set_index('id')['name'].to_dict()
    df['Agent Name'] = df['agent_id'].map(agents_dict)
    
    recent_bookings = df.sort_values(by='booking_date', ascending=False).head(10)
    
    # Table headers
    headers = [
        Paragraph("<b>ID</b>", body_style),
        Paragraph("<b>Customer</b>", body_style),
        Paragraph("<b>Agent</b>", body_style),
        Paragraph("<b>Date</b>", body_style),
        Paragraph("<b>Amount</b>", body_style),
        Paragraph("<b>Status</b>", body_style),
        Paragraph("<b>Payment</b>", body_style)
    ]
    
    table_data = [headers]
    
    for _, r in recent_bookings.iterrows():
        status_color = "#16A34A" if r['booking_status'] == "Confirmed" else ("#DC2626" if r['booking_status'] == "Cancelled" else "#D97706")
        pay_color = "#16A34A" if r['payment_status'] == "Paid" else ("#DC2626" if r['payment_status'] == "Unpaid" else "#D97706")
        
        c_name = r['customer_name'] if r['customer_name'] else "MISSING"
        
        row_cells = [
            Paragraph(str(r['id']), body_style),
            Paragraph(c_name[:18], body_style),
            Paragraph(str(r['Agent Name'])[:18] if pd.notna(r['Agent Name']) else "N/A", body_style),
            Paragraph(str(r['booking_date']), body_style),
            Paragraph(f"${r['amount']:,.2f}" if pd.notna(r['amount']) else "INVALID", body_style),
            Paragraph(f"<font color='{status_color}'><b>{r['booking_status']}</b></font>", body_style),
            Paragraph(f"<font color='{pay_color}'><b>{r['payment_status'] if r['payment_status'] else 'N/A'}</b></font>", body_style)
        ]
        table_data.append(row_cells)
        
    bookings_table = Table(table_data, colWidths=[0.5*inch, 1.4*inch, 1.4*inch, 0.9*inch, 0.8*inch, 0.8*inch, 1.2*inch])
    bookings_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#F1F5F9")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    
    story.append(bookings_table)
    
    # Build Document using the custom dynamic canvas
    doc.build(story, canvasmaker=NumberedCanvas)
    
    pdf_bytes = buffer.getvalue()
    buffer.close()
    
    return pdf_bytes
