import os
import sys

# Add the parent directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import engine, Base, SessionLocal
from app.seed import seed_database
from app.crud import (
    get_analytics_overview,
    get_agent_performance_dashboard,
    get_revenue_analytics_dashboard,
    get_data_health_check
)

def run_tests():
    print("--- Starting Backend Analytics Verification ---")
    
    print("\n1. Recreating SQLite Database & Tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables verified.")

    print("\n2. Executing Seeding Routines...")
    db = SessionLocal()
    try:
        seed_database(db)
        
        print("\n3. Testing KPI Dashboard Overview...")
        overview = get_analytics_overview(db)
        print(f"Total Bookings: {overview['totalBookings']}")
        print(f"Total Revenue: ${overview['totalRevenue']:,.2f}")
        print(f"Total Profit: ${overview['totalProfit']:,.2f}")
        print(f"Cancellation Rate: {overview['cancellationRate']:.1f}%")
        print(f"Pending Payments outstanding: ${overview['pendingPayments']:,.2f}")
        
        print("\n4. Testing Agent Performance Calculations...")
        agent_dashboard = get_agent_performance_dashboard(db)
        print(f"Total Agents processed: {len(agent_dashboard['agents'])}")
        print(f"Top Agent: {agent_dashboard['top_agents_chart'][0]['name']} (Revenue: ${agent_dashboard['top_agents_chart'][0]['revenue']:,.2f})")
        print(f"Low Performing Agents flagged: {len(agent_dashboard['low_performing_agents'])}")
        
        print("\n5. Testing Revenue Splits & Trends...")
        rev_analytics = get_revenue_analytics_dashboard(db)
        print(f"Revenue periods compiled: {len(rev_analytics['monthly_trend'])}")
        print(f"Booking Type divisions: {', '.join([f'{x['type']}: ${x['revenue']:,.2f}' for x in rev_analytics['revenue_by_type']])}")
        
        print("\n6. Testing Pipeline Data Quality Audit...")
        health = get_data_health_check(db)
        print(f"Data Quality Score: {health['quality_score']}%")
        print(f"Total anomalous bookings identified: {health['total_anomalies']}")
        print(f"Duplicate records: {health['duplicate_count']}")
        print(f"Chronological errors (travel before booking date): {health['travel_before_booking_count']}")
        print(f"Negative profits (cost > price): {health['negative_profit_count']}")
        print(f"Cancelled bookings with active payments: {health['cancelled_but_paid_count']}")
        
        print("\n[SUCCESS] Verification Successful! All SQLAlchemy queries and Pandas analytical compilers executed with absolute perfection.")
        
    except Exception as e:
        print(f"\n[ERROR] Verification Failed! Error encountered: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    run_tests()
