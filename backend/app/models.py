from sqlalchemy import Column, Integer, String, Float, ForeignKey, Date, DateTime
from sqlalchemy.orm import relationship
from .database import Base

class Agent(Base):
    __tablename__ = "agents"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), nullable=False, unique=True)
    city = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=True)
    status = Column(String(20), default="Active")

    bookings = relationship("Booking", back_populates="agent")


class Destination(Base):
    __tablename__ = "destinations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    country = Column(String(100), nullable=False)
    popularity_score = Column(Float, default=5.0)

    packages = relationship("Package", back_populates="destination")
    bookings = relationship("Booking", back_populates="destination")


class Package(Base):
    __tablename__ = "packages"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(150), nullable=False)
    destination_id = Column(Integer, ForeignKey("destinations.id"), nullable=False)
    package_type = Column(String(50), nullable=False)  # Flight, Hotel, Package
    base_cost = Column(Float, nullable=False)
    base_price = Column(Float, nullable=False)

    destination = relationship("Destination", back_populates="packages")
    bookings = relationship("Booking", back_populates="package")


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=True)
    customer_name = Column(String(100), nullable=True)  # Nullable for data quality health check
    destination_id = Column(Integer, ForeignKey("destinations.id"), nullable=True)
    package_id = Column(Integer, ForeignKey("packages.id"), nullable=True)
    booking_type = Column(String(50), nullable=False)  # Flight, Hotel, Package
    booking_date = Column(Date, nullable=False)
    travel_date = Column(Date, nullable=True)  # Nullable/incorrect for data health check
    amount = Column(Float, nullable=True)  # Nullable/invalid for data health check
    cost = Column(Float, nullable=True)
    profit = Column(Float, nullable=True)
    booking_status = Column(String(50), nullable=False)  # Confirmed, Cancelled, Pending
    payment_status = Column(String(50), nullable=True)  # Paid, Refunded, Unpaid, Pending

    agent = relationship("Agent", back_populates="bookings")
    destination = relationship("Destination", back_populates="bookings")
    package = relationship("Package", back_populates="bookings")
    payments = relationship("Payment", back_populates="booking")


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    booking_id = Column(Integer, ForeignKey("bookings.id"), nullable=False)
    payment_date = Column(Date, nullable=True)
    amount = Column(Float, nullable=False)
    payment_method = Column(String(50), nullable=False)  # Credit Card, Bank Transfer, PayPal
    status = Column(String(50), nullable=False)  # Paid, Refunded, Unpaid, Pending

    booking = relationship("Booking", back_populates="payments")
