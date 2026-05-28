import React from 'react';
import { DashboardProvider, useDashboard } from './context/DashboardContext';
import Sidebar from './components/Sidebar';
import Overview from './pages/Overview';
import BookingAnalytics from './pages/BookingAnalytics';
import AgentPerformance from './pages/AgentPerformance';
import RevenueAnalytics from './pages/RevenueAnalytics';
import DataHealthCheck from './pages/DataHealthCheck';
import ReportGenerator from './pages/ReportGenerator';
import { Calendar, ChevronRight } from 'lucide-react';

const DashboardContent = () => {
  const { activeTab } = useDashboard();

  // Render pages dynamically based on the activeTab state
  const renderPage = () => {
    switch (activeTab) {
      case "overview":
        return <Overview />;
      case "bookings":
        return <BookingAnalytics />;
      case "performance":
        return <AgentPerformance />;
      case "revenue":
        return <RevenueAnalytics />;
      case "health":
        return <DataHealthCheck />;
      case "reports":
        return <ReportGenerator />;
      default:
        return <Overview />;
    }
  };

  // Convert tab ID to clean breadcrumb name
  const getTabLabel = () => {
    switch (activeTab) {
      case "overview": return "Dashboard Overview";
      case "bookings": return "Booking Analytics";
      case "performance": return "Agent Performance";
      case "revenue": return "Revenue Analytics";
      case "health": return "Data Health Check";
      case "reports": return "Report Generator";
      default: return "Dashboard Overview";
    }
  };

  return (
    <div className="flex bg-slate-950 min-h-screen text-slate-100 font-sans">
      {/* Sidebar Component */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        {/* Dynamic Top Bar */}
        <header className="bg-slate-900/60 border-b border-slate-800/80 px-8 py-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md">
          {/* Breadcrumbs */}
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400">
            <span>Console</span>
            <ChevronRight size={12} className="text-slate-600" />
            <span className="text-teal-400 font-bold">{getTabLabel()}</span>
          </div>

          {/* Local Session metadata */}
          <div className="flex items-center space-x-3 text-slate-400 text-xs font-medium bg-slate-950/40 border border-slate-800/80 px-3 py-1.5 rounded-lg">
            <Calendar size={14} className="text-teal-500" />
            <span>2026-05-28</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-300 font-bold">TravelOps Analytics Hub</span>
          </div>
        </header>

        {/* Dynamic Inner Page */}
        <main className="p-8 max-w-7xl w-full mx-auto space-y-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <DashboardProvider>
      <DashboardContent />
    </DashboardProvider>
  );
}

export default App;
