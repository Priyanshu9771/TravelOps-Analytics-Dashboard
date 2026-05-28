import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  LayoutDashboard, 
  Users, 
  Ticket, 
  BarChart3, 
  ShieldAlert, 
  FileSpreadsheet,
  RefreshCw,
  TrendingUp
} from 'lucide-react';

const Sidebar = () => {
  const { activeTab, setActiveTab, refreshTab, loading } = useDashboard();

  const navItems = [
    { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
    { id: "bookings", label: "Booking Analytics", icon: Ticket },
    { id: "performance", label: "Agent Performance", icon: Users },
    { id: "revenue", label: "Revenue Analytics", icon: BarChart3 },
    { id: "health", label: "Data Health Check", icon: ShieldAlert },
    { id: "reports", label: "Report Generator", icon: FileSpreadsheet },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between h-screen sticky top-0">
      <div>
        {/* Brand Logo Header */}
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <div className="bg-teal-500 p-2 rounded-lg text-slate-900">
            <TrendingUp size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white leading-none">TravelOps</h1>
            <span className="text-xs font-semibold text-teal-500 tracking-wider uppercase">BI Analytics</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? "bg-teal-500 text-slate-900 font-semibold shadow-lg shadow-teal-500/20" 
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <Icon size={18} className={isActive ? "stroke-[2.5]" : ""} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Refresh Utility */}
      <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/40">
        <button
          onClick={refreshTab}
          disabled={Object.values(loading).some(Boolean)}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2 border border-slate-700 hover:border-slate-500 hover:bg-slate-800 rounded-lg text-xs font-medium text-slate-300 transition"
        >
          <RefreshCw size={14} className={Object.values(loading).some(Boolean) ? "animate-spin" : ""} />
          <span>Refresh Analytics</span>
        </button>
        <div className="flex items-center space-x-3 px-2">
          <div className="w-8 h-8 rounded-full bg-teal-600/30 text-teal-400 font-bold flex items-center justify-center text-xs border border-teal-500/20">
            BA
          </div>
          <div className="leading-tight">
            <p className="text-xs font-semibold text-white">Business Analyst</p>
            <p className="text-[10px] text-slate-500">Local Session</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
