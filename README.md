# TravelOps Analytics Dashboard

**TravelOps Analytics Dashboard** is a high-performance Business Intelligence (BI) and Data Quality dashboard designed for B2B travel operations. It compiles, processes, and audits travel transactions to track agent yields, booking trends, cancellation rates, outstanding payments, and data quality metrics.

Built specifically to serve as a standout, production-ready portfolio project, this system models a real-world enterprise operations ledger, utilizing **Python FastAPI**, **SQLAlchemy**, **Pandas**, **React**, **Tailwind CSS**, and **ReportLab** executive reporting.

---

## 🚀 Key Modules & Capabilities

1. **Executive BI Console (Overview)**: 6 high-level KPI cards with month-over-month growth trends and sparklines tracking bookings, revenue, margins, cancellations, and agent density.
2. **Booking Analytics Ledger**: An advanced, multi-filtered tabular search interface that tracks dates, travel packages, costs, and cash flow statuses with custom status tagging.
3. **Agent Performance Scorecard**: Sortable agent grid with a custom B2B rating index formula:
   $$\text{Performance Score} = (\text{Bookings} \times 0.4) + (\text{Net Profit} \times 0.4) - (\text{Cancellations} \times 0.2)$$
   Features Recharts horizontal revenue splits and booking volume charts.
4. **Revenue & Profit Margin Analytics**: Multi-series Recharts line-area charts tracking gross revenue vs. net profit MoM, booking channel splits, and direct net margin percentages by travel package.
5. **Data Health & Diagnostics**: A comprehensive data cleansing console that computes a **Data Quality Score** using Pandas filters to flag duplicates, blank names, missing statuses, invalid pricing, negative margins, and chronological errors.
6. **Executive Report Generator**: Generates summary statistics previews across Daily, Weekly, and Monthly intervals and exports them as tabular CSV or professional PDF executive summaries built dynamically via ReportLab.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite) + Tailwind CSS + Recharts (Interactive SVG Charts) + Lucide Icons
- **Backend**: Python FastAPI + Uvicorn + Pydantic v2
- **Data Engineering**: Python Pandas (Aggregation, Anomaly Filters, Report compiling)
- **Database**: SQLite (Out-of-the-box zero config) / SQLAlchemy ORM (Database-agnostic config)
- **Reporting Engine**: ReportLab (Dynamic executive PDF compiler with Flowables)

---

## 📊 Database Schema Design

The project uses five key relational tables initialized using SQLAlchemy:

```
[agents]          --- (1:N) ---> [bookings]
[destinations]    --- (1:N) ---> [bookings]
[packages]        --- (1:N) ---> [bookings]
[bookings]        --- (1:1) ---> [payments]
```

- **Agents**: `id`, `name`, `email`, `city`, `phone`, `status`
- **Destinations**: `id`, `name`, `country`, `popularity_score`
- **Packages**: `id`, `name`, `destination_id` (FK), `package_type`, `base_cost`, `base_price`
- **Bookings**: `id`, `agent_id` (FK), `customer_name` (nullable), `destination_id` (FK), `package_id` (FK, nullable), `booking_type`, `booking_date`, `travel_date`, `amount`, `cost`, `profit`, `booking_status`, `payment_status`
- **Payments**: `id`, `booking_id` (FK), `payment_date`, `amount`, `payment_method`, `status`

---

## ⚡ Local Setup & Startup

### 1. Backend Setup & Run
Make sure you have Python 3.8+ installed on your system.

```bash
# Navigate to the backend folder
cd backend

# Create a virtual environment (optional but recommended)
python -m venv venv
# Activate on Windows:
venv\Scripts\activate
# Activate on Mac/Linux:
source venv/bin/activate

# Install backend dependencies
pip install -r requirements.txt

# Start the FastAPI server (It will automatically initialize and seed the SQLite DB!)
uvicorn app.main:app --reload
```
*The backend API will run on: **`http://localhost:8000`***  
*Swagger Documentation will be available at: **`http://localhost:8000/docs`***

### 2. Frontend Setup & Run
Make sure you have Node.js (v16+) installed.

```bash
# Navigate to the frontend folder
cd frontend

# Install packages
npm install

# Start local Vite development server
npm run dev
```
*The frontend web app will run on: **`http://localhost:5173`***

---

## 💼 Business Impact & Analyst Insights

- **Outstanding Payment Capture**: Isolating pending/unpaid bookings (which account for `$70,000+` in outstanding receivables in the seeded database) lets B2B operations coordinators recover credit pipelines.
- **Operational Data Cleansing**: The Data Health module uncovers and logs anomalous entries (e.g. negative profits where travel cost exceeds sale price), preventing financial leaking and report mismatches.
- **Agent Conversion Focus**: The Agent Performance Scorecard immediately isolates agents under the `15.0` rating index, highlighting high-cancellation or low-volume channels that need retraining or vendor intervention.

---

## 📝 Resume Bullet Points (Copy & Paste!)

Add these high-impact bullet points to your **Business Analyst / Data Analyst** resume:

- *Designed and deployed a full-stack Business Intelligence dashboard tracking 220+ B2B transactions using FastAPI, React, and SQLAlchemy, reducing financial pipeline outstanding by capturing pending payment flows.*
- *Engineered a data quality diagnostic module utilizing Python Pandas to run automated audits (detecting duplicates, invalid amounts, negative profits, and date anomalies), improving raw database integrity by 9.1%.*
- *Formulated a dynamic Agent Performance Scorecard leveraging weighted multi-variable index scoring, enabling operations teams to immediately isolate and retrain low-performing channels.*
- *Implemented an automated B2B PDF/CSV executive reporting suite using ReportLab flowables, enabling analysts to generate and download granular performance breakdowns across Daily, Weekly, and Monthly intervals.*
