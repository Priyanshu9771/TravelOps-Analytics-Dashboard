from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, and_
from datetime import datetime
from typing import Optional, List
from .models import Agent, Booking, Destination, Package, Payment
from .analytics import (
    load_data_frames,
    calculate_dashboard_overview,
    calculate_agent_performance,
    calculate_revenue_analytics,
    detect_data_health
)

def get_agents(db: Session) -> List[Agent]:
    return db.query(Agent).all()

def get_destinations(db: Session) -> List[Destination]:
    return db.query(Destination).all()

def get_packages(db: Session) -> List[Package]:
    return db.query(Package).all()

def get_bookings_query(
    db: Session,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    agent_id: Optional[int] = None,
    destination_id: Optional[int] = None,
    booking_type: Optional[str] = None,
    payment_status: Optional[str] = None,
    booking_status: Optional[str] = None
):
    """Generates the filtered SQLAlchemy query statement for bookings"""
    # Use joinedload to prevent N+1 queries when loading agent and destination
    query = db.query(Booking).options(
        joinedload(Booking.agent),
        joinedload(Booking.destination)
    )

    # Date filters
    if start_date:
        try:
            start_dt = datetime.strptime(start_date, "%Y-%m-%d").date()
            query = query.filter(Booking.booking_date >= start_dt)
        except ValueError:
            pass
    if end_date:
        try:
            end_dt = datetime.strptime(end_date, "%Y-%m-%d").date()
            query = query.filter(Booking.booking_date <= end_dt)
        except ValueError:
            pass

    # Standard foreign key and text filters
    if agent_id:
        query = query.filter(Booking.agent_id == agent_id)
    if destination_id:
        query = query.filter(Booking.destination_id == destination_id)
    if booking_type and booking_type != "All":
        query = query.filter(Booking.booking_type == booking_type)
    if payment_status and payment_status != "All":
        # Handle 'Missing' or Null specifically
        if payment_status == "Missing":
            query = query.filter(or_(Booking.payment_status == None, Booking.payment_status == ""))
        else:
            query = query.filter(Booking.payment_status == payment_status)
    if booking_status and booking_status != "All":
        query = query.filter(Booking.booking_status == booking_status)

    return query


def get_bookings(
    db: Session,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    agent_id: Optional[int] = None,
    destination_id: Optional[int] = None,
    booking_type: Optional[str] = None,
    payment_status: Optional[str] = None,
    booking_status: Optional[str] = None
) -> List[Booking]:
    query = get_bookings_query(
        db, start_date, end_date, agent_id, destination_id, booking_type, payment_status, booking_status
    )
    return query.order_by(Booking.booking_date.desc()).all()


# Core Analytics Engine Feeder Functions
def get_analytics_overview(db: Session):
    df_bookings, df_agents, _, _, _ = load_data_frames(db)
    return calculate_dashboard_overview(df_bookings, df_agents)

def get_agent_performance_dashboard(db: Session):
    df_bookings, df_agents, _, _, _ = load_data_frames(db)
    return calculate_agent_performance(df_bookings, df_agents)

def get_revenue_analytics_dashboard(db: Session):
    df_bookings, _, df_destinations, df_packages, _ = load_data_frames(db)
    return calculate_revenue_analytics(df_bookings, df_destinations, df_packages)

def get_data_health_check(db: Session):
    df_bookings, df_agents, _, _, _ = load_data_frames(db)
    return detect_data_health(df_bookings, df_agents)
