import React from 'react';
import { 
  Briefcase, 
  DollarSign, 
  TrendingUp, 
  XCircle, 
  Clock, 
  Users 
} from 'lucide-react';

const KPICards = ({ kpis }) => {
  if (!kpis) return null;

  // List of config cards matching API properties
  const cardConfigs = [
    {
      id: "bookings",
      title: "Total Bookings",
      metric: kpis.bookings,
      icon: Briefcase,
      color: "from-blue-500/10 to-indigo-500/5",
      iconColor: "text-blue-400",
      isReverse: false // standard: up is good
    },
    {
      id: "revenue",
      title: "Total Revenue",
      metric: kpis.revenue,
      icon: DollarSign,
      color: "from-teal-500/10 to-emerald-500/5",
      iconColor: "text-teal-400",
      isReverse: false // standard: up is good
    },
    {
      id: "profit",
      title: "Net Profit",
      metric: kpis.profit,
      icon: TrendingUp,
      color: "from-emerald-500/10 to-teal-500/5",
      iconColor: "text-emerald-400",
      isReverse: false // standard: up is good
    },
    {
      id: "cancellation",
      title: "Cancellation Rate",
      metric: kpis.cancellation,
      icon: XCircle,
      color: "from-rose-500/10 to-orange-500/5",
      iconColor: "text-rose-400",
      isReverse: true // inverse: down is good
    },
    {
      id: "payments",
      title: "Pending Payments",
      metric: kpis.payments,
      icon: Clock,
      color: "from-amber-500/10 to-yellow-500/5",
      iconColor: "text-amber-400",
      isReverse: true // inverse: down is good
    },
    {
      id: "agents",
      title: "Active Agents",
      metric: kpis.agents,
      icon: Users,
      color: "from-purple-500/10 to-fuchsia-500/5",
      iconColor: "text-purple-400",
      isReverse: false // standard: up is good
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cardConfigs.map((card) => {
        const IconComponent = card.icon;
        const change = card.metric.changePercentage;
        const trend = card.metric.trend;
        
        // Define if trend is positive for business context
        let isPositive = false;
        if (card.isReverse) {
          isPositive = change <= 0; // Negative change or 0 is good for cancellations/pending payments
        } else {
          isPositive = change >= 0; // Positive change is good for revenues/bookings/agents
        }

        const isZero = change === 0;

        return (
          <div 
            key={card.id} 
            className={`glass-panel p-6 rounded-xl hover-scale flex items-center justify-between bg-gradient-to-br ${card.color}`}
          >
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{card.title}</span>
              <h3 className="text-3xl font-extrabold text-white tracking-tight">{card.metric.formattedValue}</h3>
              
              {/* MoM trend pill */}
              <div className="flex items-center space-x-1">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  isZero 
                    ? "bg-slate-800 text-slate-400" 
                    : isPositive 
                      ? "bg-emerald-500/15 text-emerald-400" 
                      : "bg-rose-500/15 text-rose-400"
                }`}>
                  {isZero ? "" : change > 0 ? "+" : ""}{change}%
                </span>
                <span className="text-[10px] text-slate-500 font-medium">vs last month</span>
              </div>
            </div>
            
            <div className={`p-4 bg-slate-800/40 rounded-xl border border-slate-700/30 ${card.iconColor}`}>
              <IconComponent size={24} className="stroke-[1.8]" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KPICards;
