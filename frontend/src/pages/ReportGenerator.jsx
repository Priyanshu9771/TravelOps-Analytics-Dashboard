import React, { useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  FileSpreadsheet, 
  FileText, 
  Compass, 
  Briefcase, 
  DollarSign, 
  TrendingUp, 
  ShieldAlert, 
  Users, 
  CalendarCheck,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

const ReportGenerator = () => {
  const { 
    reportPreview, 
    reportInterval, 
    setReportInterval, 
    loading, 
    errors, 
    downloadReportFile 
  } = useDashboard();

  // Load preview initially when tab is selected
  useEffect(() => {
    // DashboardContext triggers load reactively
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Executive Report Generator</h2>
        <p className="text-xs text-slate-400">Compile aggregated performance audits over daily, weekly, or monthly periods and export them for B2B board reviews.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Selector controls */}
        <div className="glass-panel p-6 rounded-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-850 pb-2">Select Report Interval</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Choose an interval below. Our Python Pandas engine will instantly query the database and assemble a live preview summary.
            </p>
            
            <div className="space-y-3.5 pt-2">
              {["Daily", "Weekly", "Monthly"].map((interval) => {
                const isActive = reportInterval === interval;
                return (
                  <button
                    key={interval}
                    onClick={() => setReportInterval(interval)}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-bold border transition-all text-left flex justify-between items-center ${
                      isActive 
                        ? "bg-teal-500 text-slate-900 border-teal-500 font-semibold shadow-lg shadow-teal-500/20" 
                        : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40"
                    }`}
                  >
                    <span>{interval} Analytical Summary</span>
                    <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-slate-900' : 'bg-slate-500'}`}></span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3.5 pt-6 border-t border-slate-800">
            <h3 className="text-sm font-bold text-white">Download Actions</h3>
            
            <button
              onClick={() => downloadReportFile(reportInterval, "pdf")}
              disabled={loading.report || !reportPreview}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-teal-500 hover:bg-teal-600 text-slate-900 disabled:opacity-50 font-bold rounded-xl text-xs shadow-lg shadow-teal-500/10 transition"
            >
              <FileText size={15} />
              <span>Download Executive PDF</span>
            </button>

            <button
              onClick={() => downloadReportFile(reportInterval, "csv")}
              disabled={loading.report || !reportPreview}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 border border-slate-700 hover:border-slate-500 hover:bg-slate-800 text-slate-300 disabled:opacity-50 font-bold rounded-xl text-xs transition"
            >
              <FileSpreadsheet size={15} />
              <span>Export Tabular CSV</span>
            </button>
          </div>
        </div>

        {/* Right Column: Live preview dashboard */}
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <CalendarCheck className="text-teal-400" size={16} />
              <span>Live Executive Preview Summary ({reportInterval})</span>
            </h3>
            {loading.report && (
              <span className="text-[10px] text-teal-400 font-semibold animate-pulse">Compiling preview...</span>
            )}
          </div>

          {errors.report && (
            <div className="p-4 bg-rose-500/15 border border-rose-500/20 text-rose-400 rounded-lg text-xs text-center">
              {errors.report}
            </div>
          )}

          {reportPreview && !errors.report && (
            <div className="space-y-6">
              
              {/* Date Metadata info */}
              <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                <div>
                  <p className="text-slate-500">Report Scope</p>
                  <p className="font-bold text-white mt-0.5">
                    {reportPreview.start_date} <span className="text-slate-500 font-normal">to</span> {reportPreview.end_date}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-slate-500">B2B Scope</p>
                  <p className="font-bold text-teal-400 mt-0.5">TravelOps Internal BI</p>
                </div>
              </div>

              {/* Preview KPI grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Bookings */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center space-x-3">
                  <div className="p-2.5 bg-slate-800 rounded-lg text-blue-400"><Briefcase size={16} /></div>
                  <div className="leading-tight">
                    <p className="text-[9px] text-slate-500 font-bold uppercase">Bookings</p>
                    <h4 className="text-lg font-bold text-white mt-0.5">{reportPreview.total_bookings}</h4>
                  </div>
                </div>

                {/* Revenue */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center space-x-3">
                  <div className="p-2.5 bg-slate-800 rounded-lg text-teal-400"><DollarSign size={16} /></div>
                  <div className="leading-tight">
                    <p className="text-[9px] text-slate-500 font-bold uppercase">Revenue</p>
                    <h4 className="text-lg font-bold text-white mt-0.5">${reportPreview.total_revenue.toLocaleString()}</h4>
                  </div>
                </div>

                {/* Profit */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center space-x-3">
                  <div className="p-2.5 bg-slate-800 rounded-lg text-emerald-400"><TrendingUp size={16} /></div>
                  <div className="leading-tight">
                    <p className="text-[9px] text-slate-500 font-bold uppercase">Net Profit</p>
                    <h4 className="text-lg font-bold text-white mt-0.5">${reportPreview.total_profit.toLocaleString()}</h4>
                  </div>
                </div>

                {/* Cancellations */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center space-x-3">
                  <div className="p-2.5 bg-slate-800 rounded-lg text-rose-400"><ShieldAlert size={16} /></div>
                  <div className="leading-tight">
                    <p className="text-[9px] text-slate-500 font-bold uppercase">Cancels</p>
                    <h4 className="text-lg font-bold text-white mt-0.5">{reportPreview.cancellation_rate}%</h4>
                  </div>
                </div>

                {/* Outstanding */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center space-x-3">
                  <div className="p-2.5 bg-slate-800 rounded-lg text-amber-400"><DollarSign size={16} /></div>
                  <div className="leading-tight">
                    <p className="text-[9px] text-slate-500 font-bold uppercase">Pending</p>
                    <h4 className="text-lg font-bold text-white mt-0.5">${reportPreview.pending_payments.toLocaleString()}</h4>
                  </div>
                </div>

                {/* Data Quality */}
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex items-center space-x-3">
                  <div className={`p-2.5 bg-slate-800 rounded-lg ${reportPreview.quality_score >= 90 ? 'text-emerald-400' : 'text-amber-400'}`}><CheckCircle size={16} /></div>
                  <div className="leading-tight">
                    <p className="text-[9px] text-slate-500 font-bold uppercase">Data Health</p>
                    <h4 className="text-lg font-bold text-white mt-0.5">{reportPreview.quality_score}%</h4>
                  </div>
                </div>
              </div>

              {/* B2B summary splits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Channel top performers */}
                <div className="bg-slate-950/20 p-5 rounded-xl border border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold text-white border-b border-slate-850 pb-1.5 flex items-center space-x-1.5">
                    <Users size={14} className="text-teal-400" />
                    <span>Top Channel Performer</span>
                  </h4>
                  <div className="leading-tight space-y-1">
                    <p className="text-xs font-bold text-white">{reportPreview.top_agent}</p>
                    <p className="text-[10px] text-slate-500">Highest gross sales booking agent</p>
                  </div>
                </div>

                {/* Popular Destinations */}
                <div className="bg-slate-950/20 p-5 rounded-xl border border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold text-white border-b border-slate-850 pb-1.5 flex items-center space-x-1.5">
                    <Compass size={14} className="text-teal-400" />
                    <span>Hot Destination Demand</span>
                  </h4>
                  <div className="leading-tight space-y-1">
                    <p className="text-xs font-bold text-white">{reportPreview.top_destination}</p>
                    <p className="text-[10px] text-slate-500">Peak package trip volume destination</p>
                  </div>
                </div>
              </div>

              {/* Data quality notes */}
              <div className="p-4 bg-slate-900/40 rounded-xl border border-slate-800 flex items-start space-x-3 text-xs text-slate-400">
                <HelpCircle size={16} className="text-teal-400 stroke-[2] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-white">Business Analyst Audit Note</p>
                  <p className="leading-relaxed">
                    This preview is generated based on raw records. Injected anomalies (e.g. cancelled but paid bookings or empty names) have been included in the quality health indexes. Resolution is advised prior to client dispatch.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!reportPreview && !loading.report && !errors.report && (
            <p className="text-xs text-slate-500 text-center py-12">Select an interval to compile the analytical report preview.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportGenerator;
