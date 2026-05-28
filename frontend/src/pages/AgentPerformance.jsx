import React, { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { ShieldAlert, Award, UserCheck, AlertTriangle } from 'lucide-react';

const AgentPerformance = () => {
  const { performanceData, loading, errors } = useDashboard();
  const [searchTerm, setSearchTerm] = useState("");

  if (loading.performance) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-3">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
        <p className="text-sm font-medium text-slate-400">Loading Agent Performance analytics...</p>
      </div>
    );
  }

  if (errors.performance) {
    return (
      <div className="glass-panel p-8 rounded-xl border-rose-500/20 text-center space-y-4 max-w-lg mx-auto mt-20">
        <ShieldAlert className="text-rose-500 mx-auto" size={48} />
        <h3 className="text-lg font-bold text-white">Data Fetching Failed</h3>
        <p className="text-xs text-slate-400">{errors.performance}</p>
      </div>
    );
  }

  // Filter agents locally by search term
  const filteredAgents = performanceData?.agents.filter(agent => 
    agent.agent_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.city.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      {/* Search & Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Agent Performance Analytics</h2>
          <p className="text-xs text-slate-400">Evaluate agent-specific booking yields, generated profits, and dynamic B2B rating indexes.</p>
        </div>
        <div>
          <input
            type="text"
            placeholder="Search agent name or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-xs text-white focus:outline-none focus:border-teal-500 w-64 transition"
          />
        </div>
      </div>

      {/* Charts Section */}
      {performanceData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top 5 Agents Chart */}
          <div className="glass-panel p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2 border-b border-slate-850 pb-2">
              <Award className="text-teal-400" size={16} />
              <span>Top 5 Agents by Revenue</span>
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={performanceData.top_agents_chart}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis 
                    type="number" 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    tickFormatter={(val) => `$${val/1000}k`}
                  />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    width={90}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                    itemStyle={{ color: '#14b8a6', fontSize: '11px' }}
                    formatter={(value) => [`$${value.toLocaleString()}`, "Revenue"]}
                  />
                  <Bar dataKey="revenue" fill="#14b8a6" radius={[0, 4, 4, 0]} maxBarSize={30}>
                    {performanceData.top_agents_chart.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#14b8a6' : '#0d9488'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Booking Counts per Agent Chart */}
          <div className="glass-panel p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2 border-b border-slate-850 pb-2">
              <UserCheck className="text-teal-400" size={16} />
              <span>Agent-Wise Booking Count</span>
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={performanceData.agent_bookings_chart.slice(0, 8)} // Render top 8 agents for clean view
                  margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickFormatter={(val) => val.split(' ')[0]} />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                    itemStyle={{ color: '#38bdf8', fontSize: '11px' }}
                  />
                  <Bar dataKey="bookings" fill="#38bdf8" radius={[4, 4, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Grid: Agent Performance Scorecard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Scorecard Table */}
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-white">Agent Operations Ledger</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-900/40">
                  <th className="py-3 px-4">Agent Name</th>
                  <th className="py-3 px-2">City</th>
                  <th className="py-3 px-2 text-center">Bookings</th>
                  <th className="py-3 px-2 text-right">Revenue</th>
                  <th className="py-3 px-2 text-right">Profit</th>
                  <th className="py-3 px-2 text-center text-rose-400">Cancels</th>
                  <th className="py-3 px-4 text-center">Perf Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {filteredAgents.map((agent) => (
                  <tr key={agent.agent_id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4 font-semibold text-white">{agent.agent_name}</td>
                    <td className="py-3.5 px-2 text-slate-300">{agent.city}</td>
                    <td className="py-3.5 px-2 text-center text-slate-300">{agent.total_bookings}</td>
                    <td className="py-3.5 px-2 text-right font-medium text-slate-100">${agent.revenue_generated.toLocaleString()}</td>
                    <td className="py-3.5 px-2 text-right font-semibold text-teal-400">${agent.profit_generated.toLocaleString()}</td>
                    <td className="py-3.5 px-2 text-center text-rose-400">{agent.cancellation_count}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                        agent.performance_score >= 50 
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" 
                          : agent.performance_score >= 15
                            ? "bg-amber-500/15 text-amber-400 border border-amber-500/20"
                            : "bg-rose-500/15 text-rose-400 border border-rose-500/20"
                      }`}>
                        {agent.performance_score} / 100
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Performing Agents Warning Box */}
        <div className="glass-panel p-6 rounded-xl flex flex-col justify-between border-rose-500/10">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2 text-rose-400">
              <AlertTriangle size={18} />
              <span>Low Performing Agents</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              The following travel agents are flagged as below the <b>15.0 rating index</b> due to low booking conversion ratios or elevated cancellations. Critical attention required.
            </p>
            
            <div className="space-y-3">
              {performanceData?.low_performing_agents.map((agent) => (
                <div 
                  key={agent.agent_id} 
                  className="bg-slate-950/40 p-3 rounded-lg border border-slate-800 flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-white">{agent.name}</p>
                    <div className="flex space-x-2 text-[10px] text-slate-500">
                      <span>Rev: ${agent.revenue.toLocaleString()}</span>
                      <span>•</span>
                      <span className="text-rose-400">Cancels: {agent.cancellation_count}</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-rose-500/20 text-rose-400 font-bold rounded text-[10px] border border-rose-500/30">
                    {agent.score}
                  </span>
                </div>
              ))}
              {performanceData?.low_performing_agents.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-4">No low performing agents flagged.</p>
              )}
            </div>
          </div>
          
          <div className="pt-4 border-t border-slate-800 mt-4 text-[10px] text-slate-500 flex justify-between">
            <span>Formula: Dynamic Weighted Index</span>
            <span>Trigger Limit: &lt; 15</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentPerformance;
