import React, { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import Filters from '../components/Filters';
import { ShieldAlert, ChevronLeft, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';

const BookingAnalytics = () => {
  const { bookingsData, loading, errors, refreshTab } = useDashboard();
  
  // Client-side pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [bookingsData]);

  if (errors.bookings) {
    return (
      <div className="glass-panel p-8 rounded-xl border-rose-500/20 text-center space-y-4 max-w-lg mx-auto mt-20">
        <ShieldAlert className="text-rose-500 mx-auto" size={48} />
        <h3 className="text-lg font-bold text-white">Data Fetching Failed</h3>
        <p className="text-xs text-slate-400">{errors.bookings}</p>
      </div>
    );
  }

  // Paginated data split
  const totalItems = bookingsData?.length || 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedBookings = bookingsData?.slice(startIndex, startIndex + itemsPerPage) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Booking Analytics Ledger</h2>
          <p className="text-xs text-slate-400">Search and audit granular B2B travel reservations, schedule details, costs, and cash flow statuses.</p>
        </div>
        <button
          onClick={refreshTab}
          disabled={loading.bookings}
          className="flex items-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-semibold text-slate-300 transition"
        >
          <RefreshCw size={12} className={loading.bookings ? "animate-spin" : ""} />
          <span>Apply Filters</span>
        </button>
      </div>

      {/* Advanced Filters */}
      <Filters />

      {/* Ledger Table */}
      <div className="glass-panel p-6 rounded-xl space-y-4">
        <div className="flex justify-between items-center text-xs text-slate-400">
          <p>
            Showing <span className="font-bold text-white">{totalItems > 0 ? startIndex + 1 : 0}</span> to{" "}
            <span className="font-bold text-white">{Math.min(startIndex + itemsPerPage, totalItems)}</span> of{" "}
            <span className="font-bold text-white">{totalItems}</span> reservations
          </p>
          {loading.bookings && (
            <div className="flex items-center space-x-2 text-teal-400">
              <div className="animate-spin rounded-full h-3 w-3 border-t-2 border-b-2 border-teal-500"></div>
              <span>Querying backend...</span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-900/40">
                <th className="py-3 px-3">Booking ID</th>
                <th className="py-3 px-2">Customer Name</th>
                <th className="py-3 px-2">Travel Agent</th>
                <th className="py-3 px-2">Destination</th>
                <th className="py-3 px-2 text-center">Type</th>
                <th className="py-3 px-2 text-center">Booking Date</th>
                <th className="py-3 px-2 text-center">Travel Date</th>
                <th className="py-3 px-2 text-right">Amount</th>
                <th className="py-3 px-2 text-right text-slate-400">Cost</th>
                <th className="py-3 px-2 text-right text-teal-400">Profit</th>
                <th className="py-3 px-3 text-center">Payment</th>
                <th className="py-3 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {paginatedBookings.map((b) => {
                const profitColor = b.profit < 0 ? "text-rose-400" : "text-teal-400";
                
                // Anomaly flagging markers inside the table row itself
                const hasAnomalies = (
                  !b.customer_name || 
                  !b.payment_status || 
                  (b.amount || 0) <= 0 || 
                  (b.profit || 0) < 0 || 
                  (b.booking_status === "Cancelled" && b.payment_status === "Paid") ||
                  (b.travel_date && b.booking_date && b.travel_date < b.booking_date)
                );

                return (
                  <tr key={b.id} className={`hover:bg-slate-800/30 transition ${hasAnomalies ? "bg-rose-500/[0.02]" : ""}`}>
                    <td className="py-3.5 px-3 font-semibold text-slate-400 flex items-center space-x-1.5">
                      <span>#{b.id}</span>
                      {hasAnomalies && (
                        <span title="Data Anomaly Flagged" className="text-rose-400">
                          <AlertCircle size={12} className="stroke-[2.5]" />
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-2 font-semibold text-white">
                      {b.customer_name ? b.customer_name : <span className="text-rose-400 font-bold bg-rose-500/10 px-1 py-0.5 rounded">MISSING</span>}
                    </td>
                    <td className="py-3.5 px-2 text-slate-300">
                      {b.agent ? b.agent.name : <span className="text-slate-500">None</span>}
                    </td>
                    <td className="py-3.5 px-2 text-slate-300">
                      {b.destination ? b.destination.name : <span className="text-slate-500">None</span>}
                    </td>
                    <td className="py-3.5 px-2 text-center text-slate-300">
                      <span className={`px-2 py-0.5 rounded text-[10px] ${
                        b.booking_type === "Flight" 
                          ? "bg-sky-500/10 text-sky-400" 
                          : b.booking_type === "Hotel"
                            ? "bg-purple-500/10 text-purple-400"
                            : "bg-teal-500/10 text-teal-400"
                      }`}>
                        {b.booking_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-2 text-center text-slate-400">{b.booking_date}</td>
                    <td className="py-3.5 px-2 text-center text-slate-400">
                      {b.travel_date ? (
                        <span className={b.travel_date < b.booking_date ? "text-rose-400 font-bold bg-rose-500/10 px-1 py-0.5 rounded" : ""}>
                          {b.travel_date}
                        </span>
                      ) : "TBD"}
                    </td>
                    <td className="py-3.5 px-2 text-right font-medium text-slate-100">
                      {b.amount !== null && b.amount !== undefined ? (
                        <span className={b.amount <= 0 ? "text-rose-400 font-bold bg-rose-500/10 px-1 py-0.5 rounded" : ""}>
                          ${b.amount.toFixed(2)}
                        </span>
                      ) : <span className="text-rose-400 font-bold bg-rose-500/10 px-1 py-0.5 rounded">INVALID</span>}
                    </td>
                    <td className="py-3.5 px-2 text-right text-slate-400">${b.cost?.toFixed(2) || "0.00"}</td>
                    <td className={`py-3.5 px-2 text-right font-semibold ${profitColor}`}>
                      ${b.profit?.toFixed(2) || "0.00"}
                    </td>
                    
                    {/* Payment Status Pill */}
                    <td className="py-3.5 px-3 text-center">
                      {b.payment_status ? (
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          b.payment_status === "Paid" 
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" 
                            : b.payment_status === "Pending"
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/20"
                              : b.payment_status === "Unpaid"
                                ? "bg-rose-500/15 text-rose-400 border border-rose-500/20"
                                : "bg-purple-500/15 text-purple-400 border border-purple-500/20"
                        }`}>
                          {b.payment_status}
                        </span>
                      ) : <span className="px-2 py-0.5 bg-rose-500/15 text-rose-400 font-bold rounded text-[10px] border border-rose-500/30">MISSING</span>}
                    </td>

                    {/* Booking Status Pill */}
                    <td className="py-3.5 px-3 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                        b.booking_status === "Confirmed" 
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" 
                          : b.booking_status === "Pending"
                            ? "bg-amber-500/15 text-amber-400 border border-amber-500/20"
                            : "bg-rose-500/15 text-rose-400 border border-rose-500/20"
                      }`}>
                        {b.booking_status}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {paginatedBookings.length === 0 && (
                <tr>
                  <td colSpan={12} className="py-8 text-center text-slate-500 text-xs">
                    No reservations found matching the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Toolbar */}
        <div className="flex justify-between items-center border-t border-slate-800 pt-4 mt-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1 || loading.bookings}
            className="flex items-center space-x-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-slate-400 hover:text-white disabled:opacity-50 hover:bg-slate-800 transition"
          >
            <ChevronLeft size={14} />
            <span>Previous</span>
          </button>
          
          <span className="text-xs text-slate-400">
            Page <span className="font-semibold text-white">{currentPage}</span> of <span className="font-semibold text-white">{totalPages}</span>
          </span>

          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages || loading.bookings}
            className="flex items-center space-x-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-slate-400 hover:text-white disabled:opacity-50 hover:bg-slate-800 transition"
          >
            <span>Next</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingAnalytics;
