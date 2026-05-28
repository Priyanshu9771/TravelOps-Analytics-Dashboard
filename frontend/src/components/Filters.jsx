import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import { FilterX, Search } from 'lucide-react';

const Filters = () => {
  const { 
    filters, 
    setFilters, 
    resetFilters, 
    metaAgents, 
    metaDestinations 
  } = useDashboard();

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="glass-panel p-6 rounded-xl space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2 text-teal-400">
          <Search size={18} />
          <h4 className="font-semibold text-sm text-white">Advanced Filter Engine</h4>
        </div>
        <button
          onClick={resetFilters}
          className="flex items-center space-x-1 px-3 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-semibold text-slate-300 transition"
        >
          <FilterX size={12} />
          <span>Clear Filters</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* Date: Start Date */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Start Date</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange("startDate", e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition"
          />
        </div>

        {/* Date: End Date */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">End Date</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange("endDate", e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition"
          />
        </div>

        {/* Filter: Agent Selector */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Travel Agent</label>
          <select
            value={filters.agentId}
            onChange={(e) => handleFilterChange("agentId", e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition"
          >
            <option value="">All Agents</option>
            {metaAgents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.name} ({agent.city})
              </option>
            ))}
          </select>
        </div>

        {/* Filter: Destination Selector */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Destination</label>
          <select
            value={filters.destinationId}
            onChange={(e) => handleFilterChange("destinationId", e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition"
          >
            <option value="">All Destinations</option>
            {metaDestinations.map((dest) => (
              <option key={dest.id} value={dest.id}>
                {dest.name}, {dest.country}
              </option>
            ))}
          </select>
        </div>

        {/* Filter: Booking Type */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Booking Type</label>
          <select
            value={filters.bookingType}
            onChange={(e) => handleFilterChange("bookingType", e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition"
          >
            <option value="All">All Types</option>
            <option value="Flight">Flight</option>
            <option value="Hotel">Hotel</option>
            <option value="Package">Package</option>
          </select>
        </div>

        {/* Filter: Payment Status */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Payment Status</label>
          <select
            value={filters.paymentStatus}
            onChange={(e) => handleFilterChange("paymentStatus", e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition"
          >
            <option value="All">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Refunded">Refunded</option>
            <option value="Pending">Pending</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Missing">Missing/Null</option>
          </select>
        </div>

        {/* Filter: Booking Status */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Booking Status</label>
          <select
            value={filters.bookingStatus}
            onChange={(e) => handleFilterChange("bookingStatus", e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition"
          >
            <option value="All">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default Filters;
