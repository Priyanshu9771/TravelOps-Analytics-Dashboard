import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import KPICards from '../components/KPICards';
import { Briefcase, ArrowRight, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';

const Overview = () => {
  const { overviewData, loading, errors, setActiveTab } = useDashboard();

  if (loading.overview) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-3">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
        <p className="text-sm font-medium text-slate-400">Loading TravelOps Overview analytics...</p>
      </div>
    );
  }

  if (errors.overview) {
    return (
      <div className="glass-panel p-8 rounded-xl border-rose-500/20 text-center space-y-4 max-w-lg mx-auto mt-20">
        <ShieldAlert className="text-rose-500 mx-auto" size={48} />
        <h3 className="text-lg font-bold text-white">Analytics Compilation Failed</h3>
        <p className="text-xs text-slate-400">{errors.overview}</p>
        <p className="text-xs text-slate-500">Verify your FastAPI server is running on localhost:8000 and the database is active.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome & Info Banner */}
      <div className="glass-panel p-6 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/30">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-teal-400 text-xs font-bold tracking-widest uppercase">
            <Sparkles size={12} className="animate-pulse" />
            <span>Business Intelligence Center</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">TravelOps Operations Ledger</h2>
          <p className="text-xs text-slate-400 max-w-xl">
            Real-time tracking of travel bookings, cancellations, revenue streams, agent metrics, and pipeline integrity diagnostics. Suitable for B2B strategic decision support.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center space-x-2 bg-slate-800/80 px-4 py-2 rounded-lg border border-slate-700 text-xs font-semibold text-teal-400">
          <span>Active Session</span>
          <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping"></span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      {overviewData && <KPICards kpis={overviewData.kpis} />}

      {/* Corporate Summary & Impact Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-white border-b border-slate-800 pb-2">Business Operations & Impact</h3>
          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <p>
              This TravelOps Dashboard provides a comprehensive framework to dissect performance metrics across our global travel network. By unifying transactions, scheduling, and payment ledgers, we enable B2B coordinators to immediately isolate bottom-performing segments and address critical payment outstanding.
            </p>
            <p>
              <b>Key Analyst Insights:</b>
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
              <li>Track MoM bookings growth rate to gauge destination package demand shifts.</li>
              <li>Filter the bookings ledger by Agent to isolate individual performance ratios and margins.</li>
              <li>Inspect the "Data Health Check" dashboard to clean negative-profit discrepancies and duplicate entries.</li>
            </ul>
          </div>
          <div className="pt-2">
            <button 
              onClick={() => setActiveTab("bookings")}
              className="flex items-center space-x-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-slate-900 rounded-lg text-xs font-semibold transition"
            >
              <span>Explore Bookings Ledger</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Quick Diagnostics Box */}
        <div className="glass-panel p-6 rounded-xl flex flex-col justify-between border border-slate-800/80 bg-gradient-to-b from-slate-900 to-slate-950/60">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <ShieldAlert className="text-teal-400" size={18} />
              <span>Pipeline Diagnostic</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Our backend uses automated Pandas filters to flag database records containing missing information, double bookings, or negative profit bounds.
            </p>
          </div>
          
          <div className="bg-slate-900/60 p-4 rounded-lg border border-slate-800 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">System Integrity</span>
              <span className="text-teal-400 font-bold">Monitored</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5">
              <div className="bg-teal-500 h-1.5 rounded-full" style={{ width: '85%' }}></div>
            </div>
          </div>

          <button 
            onClick={() => setActiveTab("health")}
            className="w-full flex items-center justify-center space-x-2 py-2.5 border border-slate-700 hover:border-slate-500 hover:bg-slate-800 text-xs font-semibold rounded-lg text-slate-300 transition"
          >
            <span>Run Health Check</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Overview;
