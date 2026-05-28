import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Trash2, 
  UserX, 
  HelpCircle, 
  DollarSign,
  TrendingDown,
  Calendar,
  Layers
} from 'lucide-react';

const DataHealthCheck = () => {
  const { healthData, loading, errors } = useDashboard();

  if (loading.health) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-3">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
        <p className="text-sm font-medium text-slate-400">Performing Data Pipeline audit...</p>
      </div>
    );
  }

  if (errors.health) {
    return (
      <div className="glass-panel p-8 rounded-xl border-rose-500/20 text-center space-y-4 max-w-lg mx-auto mt-20">
        <ShieldAlert className="text-rose-500 mx-auto" size={48} />
        <h3 className="text-lg font-bold text-white">Audit Execution Failed</h3>
        <p className="text-xs text-slate-400">{errors.health}</p>
      </div>
    );
  }

  // Determine health style based on score
  const score = healthData?.quality_score || 0;
  const isHealthy = score >= 90;
  const healthColor = isHealthy ? "text-emerald-400" : score >= 75 ? "text-amber-400" : "text-rose-400";
  const healthBg = isHealthy ? "bg-emerald-500/10 border-emerald-500/20" : score >= 75 ? "bg-amber-500/10 border-amber-500/20" : "bg-rose-500/10 border-rose-500/20";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Data Health & Quality Diagnostics</h2>
        <p className="text-xs text-slate-400">Conduct integrity audits to locate duplicate reservations, unassigned customer fields, invalid booking prices, negative margins, and scheduling mismatches.</p>
      </div>

      {healthData && (
        <div className="space-y-6">
          {/* Top Panel: circular quality score and summary */}
          <div className={`glass-panel p-6 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-6 ${healthBg}`}>
            <div className="flex items-center space-x-5">
              {/* Circular Gauge */}
              <div className="relative w-28 h-28 flex items-center justify-center bg-slate-950/60 rounded-full border-4 border-slate-800">
                <div className="text-center">
                  <span className={`text-2xl font-black ${healthColor}`}>{score}%</span>
                  <p className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">Quality</p>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white">Pipeline Diagnostic Audit Results</h3>
                <p className="text-xs text-slate-300 max-w-xl">
                  B2B data synchronization checked. We scanned <span className="font-bold text-white">{healthData.total_bookings}</span> total bookings and identified <span className="font-bold text-white">{healthData.total_anomalies}</span> record discrepancies.
                </p>
                <div className="flex items-center space-x-2 text-[10px] font-semibold">
                  {isHealthy ? (
                    <span className="text-emerald-400 flex items-center space-x-1">
                      <CheckCircle2 size={12} />
                      <span>Data Pipeline Healthy (Acceptable BA margins)</span>
                    </span>
                  ) : (
                    <span className="text-amber-400 flex items-center space-x-1">
                      <AlertTriangle size={12} />
                      <span>Action Recommended: Clean anomalies prior to exporting reports</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-800/80 text-center w-full md:w-auto md:min-w-[180px] space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Anomalies</span>
              <h2 className="text-3xl font-extrabold text-white">{healthData.total_anomalies}</h2>
              <p className="text-[9px] text-slate-400">Across 7 anomaly filters</p>
            </div>
          </div>

          {/* Anomaly breakdown grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            
            {/* Duplicates */}
            <div className="glass-panel p-4 rounded-xl flex items-center space-x-3 bg-slate-900/40">
              <div className="p-2.5 bg-slate-800 rounded-lg text-slate-400">
                <Layers size={16} />
              </div>
              <div className="leading-tight">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Duplicate Bookings</p>
                <h4 className="text-xl font-bold text-white mt-0.5">{healthData.duplicate_count}</h4>
              </div>
            </div>

            {/* Missing customer */}
            <div className="glass-panel p-4 rounded-xl flex items-center space-x-3 bg-slate-900/40">
              <div className="p-2.5 bg-slate-800 rounded-lg text-slate-400">
                <UserX size={16} />
              </div>
              <div className="leading-tight">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Missing Customers</p>
                <h4 className="text-xl font-bold text-white mt-0.5">{healthData.missing_customer_count}</h4>
              </div>
            </div>

            {/* Missing payment status */}
            <div className="glass-panel p-4 rounded-xl flex items-center space-x-3 bg-slate-900/40">
              <div className="p-2.5 bg-slate-800 rounded-lg text-slate-400">
                <HelpCircle size={16} />
              </div>
              <div className="leading-tight">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Missing Pay Status</p>
                <h4 className="text-xl font-bold text-white mt-0.5">{healthData.missing_payment_status_count}</h4>
              </div>
            </div>

            {/* Invalid amount */}
            <div className="glass-panel p-4 rounded-xl flex items-center space-x-3 bg-slate-900/40">
              <div className="p-2.5 bg-slate-800 rounded-lg text-slate-400">
                <DollarSign size={16} />
              </div>
              <div className="leading-tight">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Invalid Amounts</p>
                <h4 className="text-xl font-bold text-white mt-0.5">{healthData.invalid_amount_count}</h4>
              </div>
            </div>

            {/* Negative profit */}
            <div className="glass-panel p-4 rounded-xl flex items-center space-x-3 bg-slate-900/40">
              <div className="p-2.5 bg-slate-800 rounded-lg text-slate-400">
                <TrendingDown size={16} />
              </div>
              <div className="leading-tight">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Negative Profits</p>
                <h4 className="text-xl font-bold text-white mt-0.5">{healthData.negative_profit_count}</h4>
              </div>
            </div>

            {/* Cancelled booking with completed payment */}
            <div className="glass-panel p-4 rounded-xl flex items-center space-x-3 bg-slate-900/40">
              <div className="p-2.5 bg-slate-800 rounded-lg text-slate-400">
                <Trash2 size={16} />
              </div>
              <div className="leading-tight">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cancelled & Paid</p>
                <h4 className="text-xl font-bold text-white mt-0.5">{healthData.cancelled_but_paid_count}</h4>
              </div>
            </div>

            {/* Travel date before booking date */}
            <div className="glass-panel p-4 rounded-xl flex items-center space-x-3 bg-slate-900/40">
              <div className="p-2.5 bg-slate-800 rounded-lg text-slate-400">
                <Calendar size={16} />
              </div>
              <div className="leading-tight">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Travel Before Book</p>
                <h4 className="text-xl font-bold text-white mt-0.5">{healthData.travel_before_booking_count}</h4>
              </div>
            </div>
          </div>

          {/* Anomaly Ledger Table */}
          <div className="glass-panel p-6 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Anomalous Bookings Log</h3>
              <span className="px-2 py-0.5 bg-rose-500/25 text-rose-400 border border-rose-500/20 text-[10px] font-bold rounded">
                Action Required
              </span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-900/40">
                    <th className="py-3 px-4">Booking ID</th>
                    <th className="py-3 px-2">Customer Name</th>
                    <th className="py-3 px-2">Travel Agent</th>
                    <th className="py-3 px-2 text-center">Booking Date</th>
                    <th className="py-3 px-2 text-center">Travel Date</th>
                    <th className="py-3 px-2 text-right">Amount</th>
                    <th className="py-3 px-2 text-right">Profit</th>
                    <th className="py-3 px-2 text-center">Payment</th>
                    <th className="py-3 px-4">Diagnosed Issues</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {healthData.anomalous_bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-slate-850/50 bg-rose-500/[0.01] transition">
                      <td className="py-3.5 px-4 font-semibold text-rose-400">#{booking.id}</td>
                      <td className="py-3.5 px-2 font-bold text-white">{booking.customer_name}</td>
                      <td className="py-3.5 px-2 text-slate-300">{booking.agent_name}</td>
                      <td className="py-3.5 px-2 text-center text-slate-400">{booking.booking_date}</td>
                      <td className="py-3.5 px-2 text-center text-slate-400">{booking.travel_date ? booking.travel_date : "TBD"}</td>
                      <td className="py-3.5 px-2 text-right font-medium text-slate-100">
                        {booking.amount !== null && booking.amount !== undefined ? `$${booking.amount.toFixed(2)}` : "N/A"}
                      </td>
                      <td className={`py-3.5 px-2 text-right font-semibold ${booking.profit < 0 ? "text-rose-400" : "text-slate-300"}`}>
                        {booking.profit !== null && booking.profit !== undefined ? `$${booking.profit.toFixed(2)}` : "N/A"}
                      </td>
                      <td className="py-3.5 px-2 text-center text-slate-300">{booking.payment_status}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {booking.anomalies.map((anomaly, idx) => (
                            <span 
                              key={idx} 
                              className="px-2 py-0.5 bg-rose-500/15 border border-rose-500/20 text-rose-400 rounded text-[9px] font-bold"
                            >
                              {anomaly}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {healthData.anomalous_bookings.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-500 text-xs">
                        Excellent! No data quality issues detected in the pipeline database.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataHealthCheck;
