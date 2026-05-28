import os
from fastapi import FastAPI, Depends, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional

from .database import engine, Base, get_db
from .seed import seed_database
from .models import Agent, Booking
from . import schemas, crud, reports

app = FastAPI(
    title="TravelOps Analytics Dashboard API",
    description="Business Intelligence and Analytics API for B2B Travel Company Operations",
    version="1.0.0"
)

# Configure CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local setup, allow all. In production, narrow to specific domain.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event to auto-generate tables and seed the database if empty
@app.on_event("startup")
def startup_event():
    print("Checking database schemas...")
    Base.metadata.create_all(bind=engine)
    
    # Auto-seed if database is empty
    db = next(get_db())
    try:
        agent_count = db.query(Agent).count()
        booking_count = db.query(Booking).count()
        if agent_count == 0 or booking_count == 0:
            print("Database is empty. Initiating automatic seeding process...")
            seed_database(db)
        else:
            print(f"Database already seeded with {agent_count} agents and {booking_count} bookings.")
    except Exception as e:
        print(f"Failed to auto-seed database: {e}")
    finally:
        db.close()


@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "TravelOps Analytics Dashboard",
        "documentation": "/docs"
    }


# 1. Dashboard Overview APIs
@app.get("/api/overview", response_model=schemas.DashboardOverview)
def get_dashboard_overview(db: Session = Depends(get_db)):
    try:
        return crud.get_analytics_overview(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch overview: {str(e)}")


# 2. Agent Performance APIs
@app.get("/api/agents/performance", response_model=schemas.AgentPerformanceDashboard)
def get_agent_performance(db: Session = Depends(get_db)):
    try:
        return crud.get_agent_performance_dashboard(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch agent performance: {str(e)}")


# 3. Booking Analytics APIs with multi-filters
@app.get("/api/bookings", response_model=List[schemas.BookingResponse])
def get_bookings(
    start_date: Optional[str] = Query(None, description="Format: YYYY-MM-DD"),
    end_date: Optional[str] = Query(None, description="Format: YYYY-MM-DD"),
    agent_id: Optional[int] = Query(None),
    destination_id: Optional[int] = Query(None),
    booking_type: Optional[str] = Query(None, description="Flight, Hotel, Package"),
    payment_status: Optional[str] = Query(None, description="Paid, Refunded, Unpaid, Pending, Missing"),
    booking_status: Optional[str] = Query(None, description="Confirmed, Cancelled, Pending"),
    db: Session = Depends(get_db)
):
    try:
        return crud.get_bookings(
            db, start_date, end_date, agent_id, destination_id, booking_type, payment_status, booking_status
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch bookings: {str(e)}")


# 4. Revenue Analytics APIs
@app.get("/api/revenue/analytics", response_model=schemas.RevenueAnalyticsDashboard)
def get_revenue_analytics(db: Session = Depends(get_db)):
    try:
        return crud.get_revenue_analytics_dashboard(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch revenue analytics: {str(e)}")


# 5. Data Cleaning / Health Diagnostics APIs
@app.get("/api/data-health", response_model=schemas.DataHealthCheck)
def get_data_health(db: Session = Depends(get_db)):
    try:
        return crud.get_data_health_check(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch data health diagnostic: {str(e)}")


# 6. Report Generator Preview API
@app.get("/api/reports/preview", response_model=schemas.ReportSummary)
def get_report_preview(
    interval: str = Query("Monthly", description="Daily, Weekly, Monthly"),
    db: Session = Depends(get_db)
):
    if interval not in ["Daily", "Weekly", "Monthly"]:
        raise HTTPException(status_code=400, detail="Invalid interval. Choose Daily, Weekly, or Monthly.")
    
    _, summary = reports.get_reporting_data(db, interval)
    if not summary:
        raise HTTPException(status_code=404, detail="No booking data available to generate report preview.")
    return summary


# 7. Report Export (CSV/PDF) Download API
@app.get("/api/reports/export")
def export_report(
    interval: str = Query("Monthly", description="Daily, Weekly, Monthly"),
    format: str = Query("pdf", description="pdf or csv"),
    db: Session = Depends(get_db)
):
    if interval not in ["Daily", "Weekly", "Monthly"]:
        raise HTTPException(status_code=400, detail="Invalid interval.")
    if format not in ["pdf", "csv"]:
        raise HTTPException(status_code=400, detail="Invalid export format. Must be pdf or csv.")
        
    df_period, summary = reports.get_reporting_data(db, interval)
    if df_period is None or df_period.empty:
        raise HTTPException(status_code=404, detail="No data available for export in the requested interval.")
        
    if format == "csv":
        csv_data = reports.generate_csv_report(df_period, db)
        filename = f"travelops_report_{interval.lower()}_{datetime.now().strftime('%Y%m%d')}.csv"
        return Response(
            content=csv_data,
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    else:  # pdf
        pdf_bytes = reports.generate_pdf_report(df_period, summary, db)
        filename = f"travelops_report_{interval.lower()}_{datetime.now().strftime('%Y%m%d')}.pdf"
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )


# Helper utility routes
@app.get("/api/meta/agents", response_model=List[schemas.AgentResponse])
def get_metadata_agents(db: Session = Depends(get_db)):
    return crud.get_agents(db)

@app.get("/api/meta/destinations", response_model=List[schemas.DestinationResponse])
def get_metadata_destinations(db: Session = Depends(get_db)):
    return crud.get_destinations(db)

@app.post("/api/database/reseed")
def reseed_database_route(db: Session = Depends(get_db)):
    try:
        seed_database(db)
        return {"status": "success", "message": "Database successfully re-seeded!"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Reseed failed: {str(e)}")
