import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def load_data_frames(db):
    """Utility to load SQLAlchemy query statements directly into Pandas DataFrames"""
    from .models import Agent, Booking, Destination, Package, Payment
    
    # Read tables into DataFrames
    df_bookings = pd.read_sql("SELECT * FROM bookings", db.bind)
    df_agents = pd.read_sql("SELECT * FROM agents", db.bind)
    df_destinations = pd.read_sql("SELECT * FROM destinations", db.bind)
    df_packages = pd.read_sql("SELECT * FROM packages", db.bind)
    df_payments = pd.read_sql("SELECT * FROM payments", db.bind)
    
    return df_bookings, df_agents, df_destinations, df_packages, df_payments


def calculate_dashboard_overview(df_bookings, df_agents):
    """Calculates top level KPIs and month-over-month growth trends using Pandas"""
    if df_bookings.empty:
        return {
            "totalBookings": 0, "totalRevenue": 0, "totalProfit": 0,
            "cancellationRate": 0, "pendingPayments": 0, "activeAgents": 0, "kpis": {}
        }
    
    # Normalize dates
    df_bookings['b_date'] = pd.to_datetime(df_bookings['booking_date'])
    
    # 1. High level statistics (excluding Cancelled for financial metrics)
    active_bookings = df_bookings[df_bookings['booking_status'] != 'Cancelled']
    
    total_bookings = len(df_bookings)
    total_revenue = float(active_bookings['amount'].sum())
    total_profit = float(active_bookings['profit'].sum())
    
    cancellation_count = len(df_bookings[df_bookings['booking_status'] == 'Cancelled'])
    cancellation_rate = float((cancellation_count / total_bookings) * 100) if total_bookings > 0 else 0
    
    pending_payments = float(df_bookings[df_bookings['payment_status'].isin(['Pending', 'Unpaid'])]['amount'].sum())
    active_agents = int(active_bookings['agent_id'].nunique())
    
    # 2. Month-over-month (MoM) calculations for KPIs
    # Determine the most recent month in the data
    latest_date = df_bookings['b_date'].max()
    if pd.isna(latest_date):
        latest_date = datetime.now()
        
    current_month_start = latest_date.replace(day=1)
    prev_month_end = current_month_start - timedelta(days=1)
    prev_month_start = prev_month_end.replace(day=1)
    
    # Filter bookings for current and previous month
    curr_month_df = df_bookings[(df_bookings['b_date'] >= pd.Timestamp(current_month_start)) & 
                                (df_bookings['b_date'] <= pd.Timestamp(latest_date))]
    prev_month_df = df_bookings[(df_bookings['b_date'] >= pd.Timestamp(prev_month_start)) & 
                                (df_bookings['b_date'] <= pd.Timestamp(prev_month_end))]
    
    # Helper to compute MoM change
    def get_change(curr_val, prev_val):
        if prev_val == 0:
            return 0.0
        return float(((curr_val - prev_val) / prev_val) * 100)
    
    # Cur month stats
    curr_active = curr_month_df[curr_month_df['booking_status'] != 'Cancelled']
    prev_active = prev_month_df[prev_month_df['booking_status'] != 'Cancelled']
    
    # MoM calculations
    bookings_change = get_change(len(curr_month_df), len(prev_month_df))
    revenue_change = get_change(curr_active['amount'].sum(), prev_active['amount'].sum())
    profit_change = get_change(curr_active['profit'].sum(), prev_active['profit'].sum())
    
    # Cancellation rate change
    curr_cancel_rate = (len(curr_month_df[curr_month_df['booking_status'] == 'Cancelled']) / len(curr_month_df)) * 100 if not curr_month_df.empty else 0
    prev_cancel_rate = (len(prev_month_df[prev_month_df['booking_status'] == 'Cancelled']) / len(prev_month_df)) * 100 if not prev_month_df.empty else 0
    cancel_change = curr_cancel_rate - prev_cancel_rate
    
    pending_curr = curr_month_df[curr_month_df['payment_status'].isin(['Pending', 'Unpaid'])]['amount'].sum()
    pending_prev = prev_month_df[prev_month_df['payment_status'].isin(['Pending', 'Unpaid'])]['amount'].sum()
    pending_change = get_change(pending_curr, pending_prev)
    
    agents_curr = curr_active['agent_id'].nunique()
    agents_prev = prev_active['agent_id'].nunique()
    agents_change = get_change(agents_curr, agents_prev)
    
    kpis = {
        "bookings": {"value": total_bookings, "formattedValue": f"{total_bookings:,}", "changePercentage": round(bookings_change, 1), "trend": "up" if bookings_change >= 0 else "down"},
        "revenue": {"value": total_revenue, "formattedValue": f"${total_revenue:,.2f}", "changePercentage": round(revenue_change, 1), "trend": "up" if revenue_change >= 0 else "down"},
        "profit": {"value": total_profit, "formattedValue": f"${total_profit:,.2f}", "changePercentage": round(profit_change, 1), "trend": "up" if profit_change >= 0 else "down"},
        "cancellation": {"value": cancellation_rate, "formattedValue": f"{cancellation_rate:.1f}%", "changePercentage": round(cancel_change, 1), "trend": "down" if cancel_change <= 0 else "up"},
        "payments": {"value": pending_payments, "formattedValue": f"${pending_payments:,.2f}", "changePercentage": round(pending_change, 1), "trend": "down" if pending_change <= 0 else "up"},
        "agents": {"value": active_agents, "formattedValue": str(active_agents), "changePercentage": round(agents_change, 1), "trend": "up" if agents_change >= 0 else "down"}
    }
    
    return {
        "totalBookings": total_bookings,
        "totalRevenue": round(total_revenue, 2),
        "totalProfit": round(total_profit, 2),
        "cancellationRate": round(cancellation_rate, 2),
        "pendingPayments": round(pending_payments, 2),
        "activeAgents": active_agents,
        "kpis": kpis
    }


def calculate_agent_performance(df_bookings, df_agents):
    """Calculates booking counts, revenues, and dynamic agent performance scores"""
    if df_agents.empty:
        return {"agents": [], "top_agents_chart": [], "agent_bookings_chart": [], "low_performing_agents": []}
    
    # 1. Group bookings by agent using Pandas
    # Treat Cancelled and Confirmations appropriately
    df_active = df_bookings[df_bookings['booking_status'] != 'Cancelled']
    
    agent_stats = df_bookings.groupby('agent_id').agg(
        total_bookings=('id', 'count'),
        cancellation_count=('booking_status', lambda x: (x == 'Cancelled').sum())
    ).reset_index()
    
    agent_revenue = df_active.groupby('agent_id').agg(
        revenue_generated=('amount', 'sum'),
        profit_generated=('profit', 'sum')
    ).reset_index()
    
    # Merge agents and booking stats
    df_perf = pd.merge(df_agents, agent_stats, left_on='id', right_on='agent_id', how='left')
    df_perf = pd.merge(df_perf, agent_revenue, on='agent_id', how='left')
    
    # Fill NAs
    df_perf['total_bookings'] = df_perf['total_bookings'].fillna(0).astype(int)
    df_perf['cancellation_count'] = df_perf['cancellation_count'].fillna(0).astype(int)
    df_perf['revenue_generated'] = df_perf['revenue_generated'].fillna(0.0).round(2)
    df_perf['profit_generated'] = df_perf['profit_generated'].fillna(0.0).round(2)
    
    # 2. Performance Scoring Formula
    # Performance Score = (Bookings * 0.4) + (Profit * 0.4) - (Cancellations * 0.2)
    # We will normalize inputs so scores fall logically between 0 and 100.
    max_bookings = df_perf['total_bookings'].max() if df_perf['total_bookings'].max() > 0 else 1
    max_profit = df_perf['profit_generated'].max() if df_perf['profit_generated'].max() > 0 else 1
    max_cancels = df_perf['cancellation_count'].max() if df_perf['cancellation_count'].max() > 0 else 1
    
    norm_bookings = df_perf['total_bookings'] / max_bookings
    norm_profit = df_perf['profit_generated'] / max_profit
    norm_cancels = df_perf['cancellation_count'] / max_cancels
    
    score = (norm_bookings * 40) + (norm_profit * 40) - (norm_cancels * 20)
    # Scale shifting to put it in [0, 100] range
    score = score.apply(lambda x: max(0.0, min(100.0, x)))
    df_perf['performance_score'] = score.fillna(0.0).round(1)
    
    # 3. Create items for return
    perf_list = []
    for _, row in df_perf.iterrows():
        perf_list.append({
            "agent_id": int(row['id']),
            "agent_name": row['name'],
            "city": row['city'],
            "total_bookings": int(row['total_bookings']),
            "revenue_generated": float(row['revenue_generated']),
            "profit_generated": float(row['profit_generated']),
            "cancellation_count": int(row['cancellation_count']),
            "performance_score": float(row['performance_score'])
        })
        
    # Sort agents by revenue for dashboard table
    perf_list.sort(key=lambda x: x['revenue_generated'], reverse=True)
    
    # 4. Top 5 Agents by Revenue
    top_agents_df = df_perf.sort_values(by='revenue_generated', ascending=False).head(5)
    top_agents_chart = [{"name": r['name'], "revenue": float(r['revenue_generated'])} for _, r in top_agents_df.iterrows()]
    
    # 5. Agent Booking Counts
    bookings_chart = [{"name": r['name'], "bookings": int(r['total_bookings'])} for _, r in df_perf.iterrows()]
    
    # 6. Low Performing Agents (Threshold Performance Score < 10)
    low_performing = df_perf[df_perf['performance_score'] < 15.0]
    low_performing_list = []
    for _, row in low_performing.iterrows():
        low_performing_list.append({
            "agent_id": int(row['id']),
            "name": row['name'],
            "score": float(row['performance_score']),
            "revenue": float(row['revenue_generated']),
            "cancellation_count": int(row['cancellation_count'])
        })
    low_performing_list.sort(key=lambda x: x['score'])
    
    return {
        "agents": perf_list,
        "top_agents_chart": top_agents_chart,
        "agent_bookings_chart": bookings_chart,
        "low_performing_agents": low_performing_list
    }


def calculate_revenue_analytics(df_bookings, df_destinations, df_packages):
    """Calculates complex revenue splits, monthly trends, and profit margins"""
    if df_bookings.empty:
        return {"monthly_trend": [], "revenue_by_type": [], "revenue_by_destination": [], "profit_margin_by_package": []}
        
    active_bookings = df_bookings[df_bookings['booking_status'] != 'Cancelled'].copy()
    
    # 1. Monthly Revenue & Profit Trend
    active_bookings['month_dt'] = pd.to_datetime(active_bookings['booking_date'])
    # Group by year-month
    monthly = active_bookings.groupby(active_bookings['month_dt'].dt.to_period('M')).agg(
        revenue=('amount', 'sum'),
        profit=('profit', 'sum')
    ).reset_index()
    
    monthly['month'] = monthly['month_dt'].dt.strftime('%b %Y')
    monthly_list = []
    for _, row in monthly.iterrows():
        monthly_list.append({
            "month": row['month'],
            "revenue": round(float(row['revenue']), 2),
            "profit": round(float(row['profit']), 2)
        })
        
    # Sort monthly list in chronological order
    # Pandas period sorting guarantees chronological order
    monthly_list.sort(key=lambda x: datetime.strptime(x['month'], '%b %Y'))

    # 2. Revenue by Booking Type
    type_rev = active_bookings.groupby('booking_type')['amount'].sum().reset_index()
    type_list = [{"type": row['booking_type'], "revenue": round(float(row['amount']), 2)} for _, row in type_rev.iterrows()]
    
    # 3. Revenue by Destination
    dest_rev = pd.merge(active_bookings, df_destinations, left_on='destination_id', right_on='id', how='left')
    dest_grouped = dest_rev.groupby('name')['amount'].sum().reset_index()
    dest_grouped = dest_grouped.sort_values(by='amount', ascending=False)
    dest_list = [{"destination": row['name'], "revenue": round(float(row['amount']), 2)} for _, row in dest_grouped.iterrows()]
    
    # 4. Profit Margin by Package
    # Filter bookings with packages
    pkg_bookings = active_bookings[active_bookings['package_id'].notna()]
    package_list = []
    
    if not pkg_bookings.empty:
        pkg_rev = pd.merge(pkg_bookings, df_packages, left_on='package_id', right_on='id', how='left')
        pkg_grouped = pkg_rev.groupby('name').agg(
            revenue=('amount', 'sum'),
            profit=('profit', 'sum')
        ).reset_index()
        
        pkg_grouped['margin'] = (pkg_grouped['profit'] / pkg_grouped['revenue']) * 100
        pkg_grouped = pkg_grouped.fillna(0.0)
        
        for _, row in pkg_grouped.iterrows():
            package_list.append({
                "package_name": str(row['name']),
                "margin": round(float(row['margin']), 1)
            })
        package_list.sort(key=lambda x: x['margin'], reverse=True)
    
    return {
        "monthly_trend": monthly_list,
        "revenue_by_type": type_list,
        "revenue_by_destination": dest_list,
        "profit_margin_by_package": package_list
    }


def detect_data_health(df_bookings, df_agents):
    """Performs rigorous Data Quality diagnostics using Pandas filters and flags"""
    if df_bookings.empty:
        return {"quality_score": 100.0, "total_bookings": 0, "total_anomalies": 0, "anomalous_bookings": [], "duplicate_count": 0}
        
    df = df_bookings.copy()
    
    # Add agent name mapping
    agent_dict = df_agents.set_index('id')['name'].to_dict()
    df['agent_name'] = df['agent_id'].map(agent_dict)
    
    # 1. Initialize anomaly array list for each row
    anomaly_flags = {i: [] for i in df.index}
    
    # Anomaly 1: Duplicate Bookings
    # Define duplicates: identical customer, destination, travel date, and agent (excluding blank customer names)
    non_empty_cust = df[df['customer_name'].notna() & (df['customer_name'].str.strip() != '')]
    dup_mask = non_empty_cust.duplicated(subset=['customer_name', 'destination_id', 'travel_date', 'agent_id'], keep=False)
    for idx in non_empty_cust[dup_mask].index:
        anomaly_flags[idx].append("Duplicate Booking")
        
    # Anomaly 2: Missing Customer Name
    missing_cust_mask = df['customer_name'].isna() | (df['customer_name'].astype(str).str.strip() == '')
    for idx in df[missing_cust_mask].index:
        anomaly_flags[idx].append("Missing Customer Name")
        
    # Anomaly 3: Missing Payment Status
    missing_pay_mask = df['payment_status'].isna() | (df['payment_status'].astype(str).str.strip() == '')
    for idx in df[missing_pay_mask].index:
        anomaly_flags[idx].append("Missing Payment Status")
        
    # Anomaly 4: Invalid Amount
    invalid_amt_mask = df['amount'].isna() | (df['amount'] <= 0)
    for idx in df[invalid_amt_mask].index:
        anomaly_flags[idx].append("Invalid Amount (<= 0)")
        
    # Anomaly 5: Negative Profit
    neg_profit_mask = df['profit'] < 0
    for idx in df[neg_profit_mask].index:
        anomaly_flags[idx].append("Negative Profit (Cost > Price)")
        
    # Anomaly 6: Cancelled Bookings with Completed Payment
    cancelled_paid_mask = (df['booking_status'] == 'Cancelled') & (df['payment_status'] == 'Paid')
    for idx in df[cancelled_paid_mask].index:
        anomaly_flags[idx].append("Cancelled Booking with Paid Status")
        
    # Anomaly 7: Travel Date Before Booking Date
    travel_before_mask = pd.to_datetime(df['travel_date'], errors='coerce') < pd.to_datetime(df['booking_date'], errors='coerce')
    for idx in df[travel_before_mask].index:
        anomaly_flags[idx].append("Travel Date Before Booking Date")
        
    # 2. Compile metrics
    total_bookings = len(df)
    anomalous_rows = 0
    anomalous_bookings_list = []
    
    counts = {
        "duplicate": 0, "missing_customer": 0, "missing_payment": 0,
        "invalid_amount": 0, "negative_profit": 0, "cancelled_paid": 0, "travel_before": 0
    }
    
    for idx, row in df.iterrows():
        flags = anomaly_flags[idx]
        if flags:
            anomalous_rows += 1
            # Add to count details
            for f in flags:
                if "Duplicate" in f: counts["duplicate"] += 1
                elif "Customer" in f: counts["missing_customer"] += 1
                elif "Payment" in f: counts["missing_payment"] += 1
                elif "Amount" in f: counts["invalid_amount"] += 1
                elif "Profit" in f: counts["negative_profit"] += 1
                elif "Cancelled" in f: counts["cancelled_paid"] += 1
                elif "Travel Date" in f: counts["travel_before"] += 1
                
            anomalous_bookings_list.append({
                "id": int(row['id']),
                "customer_name": row['customer_name'] if pd.notna(row['customer_name']) and row['customer_name'] else "N/A",
                "booking_date": row['booking_date'] if pd.notna(row['booking_date']) else None,
                "travel_date": row['travel_date'] if pd.notna(row['travel_date']) else None,
                "amount": float(row['amount']) if pd.notna(row['amount']) else None,
                "cost": float(row['cost']) if pd.notna(row['cost']) else None,
                "profit": float(row['profit']) if pd.notna(row['profit']) else None,
                "booking_status": row['booking_status'],
                "payment_status": row['payment_status'] if pd.notna(row['payment_status']) and row['payment_status'] else None,
                "anomalies": flags,
                "agent_name": row['agent_name'] if pd.notna(row['agent_name']) else "N/A"
            })
            
    # Data Quality Score = Percentage of clean bookings
    quality_score = ((total_bookings - anomalous_rows) / total_bookings) * 100 if total_bookings > 0 else 100.0
    
    # Deduplicate counts count for duplicated booking pairs (each row counts as 1 flag, so divide by 2 for duplicates is not needed, we count flagged rows)
    return {
        "quality_score": round(quality_score, 1),
        "total_bookings": total_bookings,
        "total_anomalies": anomalous_rows,
        "duplicate_count": counts["duplicate"],
        "missing_customer_count": counts["missing_customer"],
        "missing_payment_status_count": counts["missing_payment"],
        "invalid_amount_count": counts["invalid_amount"],
        "negative_profit_count": counts["negative_profit"],
        "cancelled_but_paid_count": counts["cancelled_paid"],
        "travel_before_booking_count": counts["travel_before"],
        "anomalous_bookings": anomalous_bookings_list
    }
