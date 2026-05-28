import datetime
import random
from sqlalchemy.orm import Session
from .database import engine, Base, SessionLocal
from .models import Agent, Destination, Package, Booking, Payment

# List of realistic B2B travel agents
AGENTS_DATA = [
    {"name": "Apex Travel Solutions", "email": "info@apextravel.com", "city": "New York", "phone": "+1-212-555-0190", "status": "Active"},
    {"name": "Horizon Jet Setters", "email": "bookings@horizonjet.com", "city": "Los Angeles", "phone": "+1-310-555-0143", "status": "Active"},
    {"name": "Summit Corporate Travel", "email": "corporate@summit.com", "city": "Chicago", "phone": "+1-312-555-0112", "status": "Active"},
    {"name": "Blue Sky Agency", "email": "hello@bluesky.com", "city": "Miami", "phone": "+1-305-555-0187", "status": "Active"},
    {"name": "Pacific Voyager Ltd", "email": "support@pacificvoyager.com", "city": "San Francisco", "phone": "+1-415-555-0156", "status": "Active"},
    {"name": "Global Explorer Corp", "email": "b2b@globalexplorer.com", "city": "London", "phone": "+44-20-7946-0192", "status": "Active"},
    {"name": "EuroPassage Agency", "email": "agents@europassage.eu", "city": "Paris", "phone": "+33-1-4227-7890", "status": "Active"},
    {"name": "Orient Express Tours", "email": "tours@orientexpress.jp", "city": "Tokyo", "phone": "+81-3-5555-0122", "status": "Active"},
    {"name": "Southern Cross Travel", "email": "agent@southerncross.au", "city": "Sydney", "phone": "+61-2-5550-0177", "status": "Active"},
    {"name": "Desert Oasis Holidays", "email": "sales@desertoasis.ae", "city": "Dubai", "phone": "+971-4-555-0131", "status": "Active"},
    {"name": "Atlas Atlas Travel", "email": "b2b@atlastravel.za", "city": "Cape Town", "phone": "+27-21-555-0145", "status": "Active"},
    {"name": "Mayan Mystique Agency", "email": " Mayan@mystique.mx", "city": "Cancun", "phone": "+52-998-555-0199", "status": "Active"},
    {"name": "Siam Booking Hub", "email": "res@siambookings.th", "city": "Bangkok", "phone": "+66-2-555-0105", "status": "Active"},
    {"name": "Aloha Vacations", "email": "aloha@alohavacations.com", "city": "Honolulu", "phone": "+1-808-555-0162", "status": "Active"},
    {"name": "Canal City Travel", "email": "info@canalcity.nl", "city": "Amsterdam", "phone": "+31-20-555-0134", "status": "Active"},
    {"name": "Samba Travel Services", "email": "b2b@sambatravel.br", "city": "Rio de Janeiro", "phone": "+55-21-5550-0111", "status": "Active"},
    {"name": "Bosphorus Elite Tours", "email": "elite@bosphorus.tr", "city": "Istanbul", "phone": "+90-212-555-0182", "status": "Active"},
    {"name": "Nordic Path Agency", "email": "travel@nordicpath.se", "city": "Stockholm", "phone": "+46-8-555-0191", "status": "Active"},
    {"name": "Maple Leaf Escapes", "email": "agents@mapleleaf.ca", "city": "Toronto", "phone": "+1-416-555-0129", "status": "Active"},
    {"name": "Alpine Crest Holidays", "email": "info@alpinecrest.ch", "city": "Zurich", "phone": "+41-44-555-0150", "status": "Inactive"}
]

# 15 Top travel destinations
DESTINATIONS_DATA = [
    {"name": "Paris", "country": "France", "popularity_score": 9.8},
    {"name": "Tokyo", "country": "Japan", "popularity_score": 9.9},
    {"name": "Bali", "country": "Indonesia", "popularity_score": 9.5},
    {"name": "Rome", "country": "Italy", "popularity_score": 9.4},
    {"name": "London", "country": "United Kingdom", "popularity_score": 9.2},
    {"name": "Maldives", "country": "Maldives", "popularity_score": 9.7},
    {"name": "Sydney", "country": "Australia", "popularity_score": 8.9},
    {"name": "Dubai", "country": "United Arab Emirates", "popularity_score": 9.6},
    {"name": "Cape Town", "country": "South Africa", "popularity_score": 8.7},
    {"name": "Cancun", "country": "Mexico", "popularity_score": 9.1},
    {"name": "Bangkok", "country": "Thailand", "popularity_score": 9.3},
    {"name": "Hawaii", "country": "United States", "popularity_score": 9.5},
    {"name": "Amsterdam", "country": "Netherlands", "popularity_score": 9.0},
    {"name": "Rio de Janeiro", "country": "Brazil", "popularity_score": 8.8},
    {"name": "Istanbul", "country": "Turkey", "popularity_score": 9.1}
]

# 10 Packages
PACKAGES_DATA = [
    {"name": "Ultimate Tokyo Adventure", "package_type": "Package", "base_cost": 2100.0, "base_price": 2800.0, "destination_name": "Tokyo"},
    {"name": "Paris Romantic Escape", "package_type": "Package", "base_cost": 1800.0, "base_price": 2400.0, "destination_name": "Paris"},
    {"name": "Maldives Luxury Overwater Villa", "package_type": "Package", "base_cost": 3500.0, "base_price": 4900.0, "destination_name": "Maldives"},
    {"name": "Bali Tropical Wellness Retreat", "package_type": "Package", "base_cost": 900.0, "base_price": 1350.0, "destination_name": "Bali"},
    {"name": "Rome Historic Wonders", "package_type": "Package", "base_cost": 1200.0, "base_price": 1650.0, "destination_name": "Rome"},
    {"name": "Dubai Modern Oasis", "package_type": "Package", "base_cost": 1600.0, "base_price": 2200.0, "destination_name": "Dubai"},
    {"name": "London Explorer Ticket", "package_type": "Package", "base_cost": 1100.0, "base_price": 1450.0, "destination_name": "London"},
    {"name": "Sydney Coastal Escapade", "package_type": "Package", "base_cost": 2000.0, "base_price": 2600.0, "destination_name": "Sydney"},
    {"name": "Cancun All-Inclusive Luxury", "package_type": "Package", "base_cost": 1400.0, "base_price": 1950.0, "destination_name": "Cancun"},
    {"name": "Hawaii Beachfront Paradise", "package_type": "Package", "base_cost": 2500.0, "base_price": 3300.0, "destination_name": "Hawaii"}
]

# Random lists for booking generation
CUSTOMER_NAMES = [
    "John Smith", "Emily Davis", "Michael Johnson", "Sarah Miller", "David Brown", 
    "Jessica Taylor", "James Wilson", "Amanda Thomas", "Robert Anderson", "Olivia Jackson",
    "William White", "Sophia Harris", "Richard Martin", "Isabella Thompson", "Thomas Garcia",
    "Mia Martinez", "Charles Robinson", "Charlotte Clark", "Daniel Rodriguez", "Amelia Lewis",
    "Matthew Lee", "Evelyn Walker", "Donald Hall", "Abigail Allen", "Anthony Young"
]

BOOKING_STATUSES = ["Confirmed", "Confirmed", "Confirmed", "Confirmed", "Confirmed", "Cancelled", "Pending"]
PAYMENT_STATUSES = ["Paid", "Paid", "Paid", "Paid", "Paid", "Pending", "Unpaid", "Refunded"]
PAYMENT_METHODS = ["Credit Card", "Bank Transfer", "PayPal"]

def seed_database(db: Session):
    print("Clearing tables...")
    db.query(Payment).delete()
    db.query(Booking).delete()
    db.query(Package).delete()
    db.query(Destination).delete()
    db.query(Agent).delete()
    db.commit()

    print("Seeding Agents...")
    agents = []
    for agent_info in AGENTS_DATA:
        agent = Agent(**agent_info)
        db.add(agent)
        agents.append(agent)
    db.commit()

    print("Seeding Destinations...")
    destinations = {}
    for dest_info in DESTINATIONS_DATA:
        dest = Destination(**dest_info)
        db.add(dest)
        destinations[dest.name] = dest
    db.commit()

    print("Seeding Packages...")
    packages = []
    for pkg_info in PACKAGES_DATA:
        dest_name = pkg_info.pop("destination_name")
        pkg_info["destination_id"] = destinations[dest_name].id
        pkg = Package(**pkg_info)
        db.add(pkg)
        packages.append(pkg)
    db.commit()

    print("Generating Seed Bookings (deterministic random)...")
    # Using fixed seed for reproducibility
    random.seed(42)

    # Base dates
    start_date = datetime.date(2025, 5, 1)
    end_date = datetime.date(2026, 5, 28)
    delta_days = (end_date - start_date).days

    bookings_seeded = 0

    # 1. Generate 200 Clean/Standard Bookings
    for i in range(200):
        # Booking and travel dates
        b_offset = random.randint(0, delta_days - 30)  # Reserve last 30 days for fresh bookings
        booking_date = start_date + datetime.timedelta(days=b_offset)
        travel_offset = random.randint(7, 45)
        travel_date = booking_date + datetime.timedelta(days=travel_offset)

        # Agent, Destination, Booking type
        agent = random.choice(agents)
        dest = random.choice(list(destinations.values()))
        
        # Decide booking type
        booking_type = random.choice(["Flight", "Hotel", "Package"])
        package = None
        
        # Pricing
        if booking_type == "Package":
            # Match package if possible
            matched_packages = [p for p in packages if p.destination_id == dest.id]
            if matched_packages:
                package = random.choice(matched_packages)
                cost = package.base_cost + random.uniform(-100, 200)
                amount = package.base_price + random.uniform(-100, 300)
            else:
                cost = random.uniform(800, 2000)
                amount = cost + random.uniform(150, 600)
        elif booking_type == "Flight":
            cost = random.uniform(250, 900)
            amount = cost + random.uniform(30, 150)
        else:  # Hotel
            cost = random.uniform(150, 700)
            amount = cost + random.uniform(40, 200)

        # Standard clean values
        amount = round(amount, 2)
        cost = round(cost, 2)
        profit = round(amount - cost, 2)
        customer_name = random.choice(CUSTOMER_NAMES)
        booking_status = random.choice(BOOKING_STATUSES)
        
        # Sync booking & payment status
        if booking_status == "Cancelled":
            payment_status = random.choice(["Refunded", "Unpaid"])
        else:
            payment_status = random.choice(["Paid", "Paid", "Paid", "Pending", "Unpaid"])

        # Create booking record
        booking = Booking(
            agent_id=agent.id,
            customer_name=customer_name,
            destination_id=dest.id,
            package_id=package.id if package else None,
            booking_type=booking_type,
            booking_date=booking_date,
            travel_date=travel_date,
            amount=amount,
            cost=cost,
            profit=profit,
            booking_status=booking_status,
            payment_status=payment_status
        )
        db.add(booking)
        db.flush()  # Get booking.id

        # Seeding related Payment details
        if payment_status in ["Paid", "Refunded"]:
            pay_date = booking_date + datetime.timedelta(days=random.randint(0, 3))
            payment = Payment(
                booking_id=booking.id,
                payment_date=pay_date,
                amount=amount,
                payment_method=random.choice(PAYMENT_METHODS),
                status=payment_status
            )
            db.add(payment)
        elif payment_status == "Pending":
            payment = Payment(
                booking_id=booking.id,
                payment_date=None,
                amount=amount,
                payment_method=random.choice(PAYMENT_METHODS),
                status="Pending"
            )
            db.add(payment)

        bookings_seeded += 1

    # 2. Inject 20 Specific Anomaly Bookings for Data Quality Testing
    print("Injecting 20 data anomalies...")
    
    # 2.1. Duplicates: 3 pairs (6 bookings)
    for j in range(3):
        agent = random.choice(agents)
        dest = random.choice(list(destinations.values()))
        c_name = f"Duplicate Customer {j+1}"
        b_date = datetime.date(2026, 1, 15 + j)
        t_date = datetime.date(2026, 2, 20 + j)
        amount = 1200.00
        cost = 1000.00
        profit = 200.00
        
        # Save identical records twice
        for _ in range(2):
            booking = Booking(
                agent_id=agent.id,
                customer_name=c_name,
                destination_id=dest.id,
                booking_type="Flight",
                booking_date=b_date,
                travel_date=t_date,
                amount=amount,
                cost=cost,
                profit=profit,
                booking_status="Confirmed",
                payment_status="Paid"
            )
            db.add(booking)
            db.flush()
            
            payment = Payment(
                booking_id=booking.id,
                payment_date=b_date,
                amount=amount,
                payment_method="Credit Card",
                status="Paid"
            )
            db.add(payment)
            bookings_seeded += 1

    # 2.2. Missing Customer Name: 3 bookings
    for j in range(3):
        agent = random.choice(agents)
        dest = random.choice(list(destinations.values()))
        booking = Booking(
            agent_id=agent.id,
            customer_name="",  # Empty customer name anomaly
            destination_id=dest.id,
            booking_type="Hotel",
            booking_date=datetime.date(2026, 2, 1),
            travel_date=datetime.date(2026, 2, 10),
            amount=500.00,
            cost=400.00,
            profit=100.00,
            booking_status="Confirmed",
            payment_status="Paid"
        )
        db.add(booking)
        bookings_seeded += 1

    # 2.3. Missing Payment Status: 3 bookings
    for j in range(3):
        agent = random.choice(agents)
        dest = random.choice(list(destinations.values()))
        booking = Booking(
            agent_id=agent.id,
            customer_name=f"Anon Missing Pay {j+1}",
            destination_id=dest.id,
            booking_type="Flight",
            booking_date=datetime.date(2026, 2, 5),
            travel_date=datetime.date(2026, 2, 20),
            amount=650.00,
            cost=550.00,
            profit=100.00,
            booking_status="Confirmed",
            payment_status=None  # Missing payment status anomaly
        )
        db.add(booking)
        bookings_seeded += 1

    # 2.4. Invalid Amount: 2 bookings
    # One with zero amount, one with negative amount
    for j, invalid_amt in enumerate([0.00, -150.00]):
        agent = random.choice(agents)
        dest = random.choice(list(destinations.values()))
        booking = Booking(
            agent_id=agent.id,
            customer_name=f"Anon Invalid Amt {j+1}",
            destination_id=dest.id,
            booking_type="Flight",
            booking_date=datetime.date(2026, 3, 1),
            travel_date=datetime.date(2026, 3, 15),
            amount=invalid_amt,  # Invalid amount anomaly
            cost=100.00,
            profit=invalid_amt - 100.00,
            booking_status="Confirmed",
            payment_status="Paid"
        )
        db.add(booking)
        bookings_seeded += 1

    # 2.5. Negative Profit: 2 bookings (Cost > Amount)
    for j in range(2):
        agent = random.choice(agents)
        dest = random.choice(list(destinations.values()))
        booking = Booking(
            agent_id=agent.id,
            customer_name=f"Anon Neg Profit {j+1}",
            destination_id=dest.id,
            booking_type="Package",
            booking_date=datetime.date(2026, 3, 10),
            travel_date=datetime.date(2026, 4, 1),
            amount=1200.00,
            cost=1500.00,  # Negative profit anomaly (Profit = -300)
            profit=-300.00,
            booking_status="Confirmed",
            payment_status="Paid"
        )
        db.add(booking)
        bookings_seeded += 1

    # 2.6. Cancelled Bookings with Completed Payment: 2 bookings
    for j in range(2):
        agent = random.choice(agents)
        dest = random.choice(list(destinations.values()))
        booking = Booking(
            agent_id=agent.id,
            customer_name=f"Anon Cancelled Paid {j+1}",
            destination_id=dest.id,
            booking_type="Hotel",
            booking_date=datetime.date(2026, 4, 5),
            travel_date=datetime.date(2026, 4, 20),
            amount=800.00,
            cost=600.00,
            profit=200.00,
            booking_status="Cancelled",
            payment_status="Paid"  # Cancelled booking with completed payment anomaly
        )
        db.add(booking)
        db.flush()
        
        payment = Payment(
            booking_id=booking.id,
            payment_date=datetime.date(2026, 4, 6),
            amount=800.00,
            payment_method="Credit Card",
            status="Paid"
        )
        db.add(payment)
        bookings_seeded += 1

    # 2.7. Travel Date before Booking Date: 2 bookings
    for j in range(2):
        agent = random.choice(agents)
        dest = random.choice(list(destinations.values()))
        b_date = datetime.date(2026, 5, 10)
        t_date = datetime.date(2026, 5, 2)  # Travel date before booking date anomaly
        booking = Booking(
            agent_id=agent.id,
            customer_name=f"Anon Travel Before {j+1}",
            destination_id=dest.id,
            booking_type="Flight",
            booking_date=b_date,
            travel_date=t_date,
            amount=450.00,
            cost=350.00,
            profit=100.00,
            booking_status="Confirmed",
            payment_status="Paid"
        )
        db.add(booking)
        bookings_seeded += 1

    db.commit()
    print(f"Database successfully seeded with {bookings_seeded} total bookings!")

if __name__ == "__main__":
    # Create DB schemas
    print("Recreating database tables...")
    Base.metadata.create_all(bind=engine)
    
    # Seed
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
