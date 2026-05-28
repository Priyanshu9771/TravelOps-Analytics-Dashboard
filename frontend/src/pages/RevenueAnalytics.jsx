import React from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  AreaChart, 
  Area, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { ShieldAlert, TrendingUp, Compass, Landmark, Percent } from 'lucide-react';

const COLORS = ['#38bdf8', '#a855f7', '#14b8a6', '#f59e0b', '#ec4899', '#3b82f6'];

const RevenueAnalytics = () => {
  const { revenueData, loading, errors } = useDashboard();

  if (loading.revenue) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-3">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
        <p className="text-sm font-medium text-slate-400">Loading Revenue Trends & Margin splits...</p>
      </div>
    );
  }

  if (errors.revenue) {
    return (
      <div className="glass-panel p-8 rounded-xl border-rose-500/20 text-center space-y-4 max-w-lg mx-auto mt-20">
        <ShieldAlert className="text-rose-500 mx-auto" size={48} />
        <h3 className="text-lg font-bold text-white">Revenue Compilation Failed</h3>
        <p className="text-xs text-slate-400">{errors.revenue}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Revenue & Profit Margin Analytics</h2>
        <p className="text-xs text-slate-400">Analyze monthly turnover patterns, profitability ratios, booking channel splits, and high-yield packages.</p>
      </div>

      {revenueData && (
        <div className="space-y-6">
          {/* Top Row: Monthly Trend (Full Width) */}
          <div className="glass-panel p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2 border-b border-slate-850 pb-2">
              <TrendingUp className="text-teal-400" size={16} />
              <span>Monthly Gross Revenue & Net Profit Trend</span>
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={revenueData.monthly_trend}
                  margin={{ top: 20, right: 30, left: 10, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickFormatter={(val) => `$${val/1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                    itemStyle={{ fontSize: '11px' }}
                    formatter={(value) => [`$${value.toLocaleString()}`, null]}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                  <Area name="Gross Revenue" type="monotone" dataKey="revenue" stroke="#14b8a6" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                  <Area name="Net Profit" type="monotone" dataKey="profit" stroke="#38bdf8" strokeWidth={2.5} fillOpacity={0} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bottom Grid: Splits */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Donut Chart: Revenue by Type */}
            <div className="glass-panel p-6 rounded-xl space-y-4 flex flex-col justify-between">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2 border-b border-slate-850 pb-2">
                <Landmark className="text-teal-400" size={16} />
                <span>Revenue by Booking Type</span>
              </h3>
              <div className="h-60 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueData.revenue_by_type}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="revenue"
                      nameKey="type"
                    >
                      {revenueData.revenue_by_type.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff', fontSize: '11px' }}
                      formatter={(value) => [`$${value.toLocaleString()}`, "Revenue"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center flex-wrap gap-x-4 gap-y-1.5 text-[10px] text-slate-400">
                {revenueData.revenue_by_type.map((entry, index) => (
                  <div key={entry.type} className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                    <span className="font-semibold text-slate-300">{entry.type}</span>
                    <span>(${entry.revenue.toLocaleString()})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bar Chart: Revenue by Destination */}
            <div className="glass-panel p-6 rounded-xl space-y-4 lg:col-span-2">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2 border-b border-slate-850 pb-2">
                <Compass className="text-teal-400" size={16} />
                <span>Revenue Breakdown by Destination</span>
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={revenueData.revenue_by_destination.slice(0, 7)} // Render top 7 destinations for layout
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                    <XAxis type="number" stroke="#94a3b8" fontSize={9} tickFormatter={(val) => `$${val/1000}k`} />
                    <YAxis dataKey="destination" type="category" stroke="#94a3b8" fontSize={9} width={80} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                      itemStyle={{ color: '#a855f7', fontSize: '11px' }}
                      formatter={(value) => [`$${value.toLocaleString()}`, "Revenue"]}
                    />
                    <Bar dataKey="revenue" fill="#a855f7" radius={[0, 4, 4, 0]} maxBarSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Package profit margins */}
          <div className="glass-panel p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2 border-b border-slate-850 pb-2">
              <Percent className="text-teal-400" size={16} />
              <span>Profit Margin Ratios by B2B Travel Package</span>
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={revenueData.profit_margin_by_package}
                  margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="package_name" stroke="#94a3b8" fontSize={9} tickFormatter={(val) => val.length > 15 ? val.slice(0, 15) + '...' : val} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickFormatter={(val) => `${val}%`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                    itemStyle={{ color: '#14b8a6', fontSize: '11px' }}
                    formatter={(value) => [`${value}%`, "Net Profit Margin"]}
                  />
                  <Bar dataKey="margin" fill="#14b8a6" radius={[4, 4, 0, 0]} maxBarSize={30}>
                    {revenueData.profit_margin_by_package.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.margin > 25 ? '#14b8a6' : '#0d9488'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RevenueAnalytics;
