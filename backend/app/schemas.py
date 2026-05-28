from pydantic import BaseModel, Field
from datetime import date, datetime
from typing import List, Optional

# Base Schemas
class AgentBase(BaseModel):
    name: str
    email: str
    city: str
    phone: Optional[str] = None
    status: str = "Active"

class AgentCreate(AgentBase):
    pass

class AgentResponse(AgentBase):
    id: int
    class Config:
        from_attributes = True


class DestinationBase(BaseModel):
    name: str
    country: str
    popularity_score: float = 5.0

class DestinationCreate(DestinationBase):
    pass

class DestinationResponse(DestinationBase):
    id: int
    class Config:
        from_attributes = True


class PackageBase(BaseModel):
    name: str
    destination_id: int
    package_type: str
    base_cost: float
    base_price: float

class PackageCreate(PackageBase):
    pass

class PackageResponse(PackageBase):
    id: int
    class Config:
        from_attributes = True


class PaymentBase(BaseModel):
    booking_id: int
    payment_date: Optional[date] = None
    amount: float
    payment_method: str
    status: str

class PaymentCreate(PaymentBase):
    pass

class PaymentResponse(PaymentBase):
    id: int
    class Config:
        from_attributes = True


class BookingBase(BaseModel):
    agent_id: Optional[int] = None
    customer_name: Optional[str] = None
    destination_id: Optional[int] = None
    package_id: Optional[int] = None
    booking_type: str
    booking_date: date
    travel_date: Optional[date] = None
    amount: Optional[float] = None
    cost: Optional[float] = None
    profit: Optional[float] = None
    booking_status: str
    payment_status: Optional[str] = None

class BookingCreate(BookingBase):
    pass

class BookingResponse(BookingBase):
    id: int
    agent: Optional[AgentResponse] = None
    destination: Optional[DestinationResponse] = None
    class Config:
        from_attributes = True


# Dashboard Schemas
class KPICard(BaseModel):
    value: float
    formattedValue: str
    changePercentage: float
    trend: str  # "up" or "down" or "neutral"

class DashboardOverview(BaseModel):
    totalBookings: int
    totalRevenue: float
    totalProfit: float
    cancellationRate: float
    pendingPayments: float
    activeAgents: int
    kpis: dict  # Dict of KPI names to KPICard objects

class AgentPerformanceItem(BaseModel):
    agent_id: int
    agent_name: str
    city: str
    total_bookings: int
    revenue_generated: float
    profit_generated: float
    cancellation_count: int
    performance_score: float

class TopAgentItem(BaseModel):
    name: str
    revenue: float

class AgentBookingCountItem(BaseModel):
    name: str
    bookings: int

class LowPerformingAgentItem(BaseModel):
    agent_id: int
    name: str
    score: float
    revenue: float
    cancellation_count: int

class AgentPerformanceDashboard(BaseModel):
    agents: List[AgentPerformanceItem]
    top_agents_chart: List[TopAgentItem]
    agent_bookings_chart: List[AgentBookingCountItem]
    low_performing_agents: List[LowPerformingAgentItem]

# Revenue Analytics Schemas
class MonthlyTrendItem(BaseModel):
    month: str
    revenue: float
    profit: float

class TypeRevenueItem(BaseModel):
    type: str
    revenue: float

class DestinationRevenueItem(BaseModel):
    destination: str
    revenue: float

class PackageMarginItem(BaseModel):
    package_name: str
    margin: float

class RevenueAnalyticsDashboard(BaseModel):
    monthly_trend: List[MonthlyTrendItem]
    revenue_by_type: List[TypeRevenueItem]
    revenue_by_destination: List[DestinationRevenueItem]
    profit_margin_by_package: List[PackageMarginItem]

# Data Health Schemas
class AnomalyBooking(BaseModel):
    id: int
    customer_name: Optional[str]
    booking_date: date
    travel_date: Optional[date]
    amount: Optional[float]
    cost: Optional[float]
    profit: Optional[float]
    booking_status: str
    payment_status: Optional[str]
    anomalies: List[str]
    agent_name: Optional[str]

class DataHealthCheck(BaseModel):
    quality_score: float
    total_bookings: int
    total_anomalies: int
    duplicate_count: int
    missing_customer_count: int
    missing_payment_status_count: int
    invalid_amount_count: int
    negative_profit_count: int
    cancelled_but_paid_count: int
    travel_before_booking_count: int
    anomalous_bookings: List[AnomalyBooking]

# Report Request/Response
class ReportSummary(BaseModel):
    interval: str  # Daily, Weekly, Monthly
    total_bookings: int
    total_revenue: float
    total_profit: float
    cancellation_rate: float
    pending_payments: float
    top_agent: str
    top_destination: str
    quality_score: float
    issue_count: int
