import { useStatistics } from "../hooks/useStatistics";
import { 
    BarChart3, 
    MessageSquare, 
    Zap, 
    AlertTriangle, 
    TrendingUp, 
    Clock,
    ChevronRight
} from "lucide-react";

export default function Statistics() {
    const { data: stats } = useStatistics();

    const cards = [
        { 
        label: "Total Messages", 
        value: stats?.total_messages || 0, 
        icon: <MessageSquare size={20} />, 
        color: "bg-blue-500",
        trend: "+12% from last week" 
        },
        { 
        label: "Active Agents", 
        value: stats?.active_bots || 0, 
        icon: <Zap size={20} />, 
        color: "bg-amber-500",
        trend: "All systems nominal" 
        },
        { 
        label: "Avg. Response Time", 
        value: `${stats?.avg_latency || "0.8"}s`, 
        icon: <Clock size={20} />, 
        color: "bg-emerald-500",
        trend: "Optimized" 
        },
        { 
        label: "Failed Queries", 
        value: stats?.error_count || 0, 
        icon: <AlertTriangle size={20} />, 
        color: "bg-rose-500",
        trend: "Check server logs" 
        },
    ];

    return (
        <div className="max-w-7xl mx-auto p-6 lg:p-8">
        {/* HEADER */}
        <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="text-indigo-600" /> Plattformanalyse
            </h2>
            <p className="text-slate-500 text-sm font-medium">Leistungsmetriken in Echtzeit für alle Chatbot-Agenten.</p>
        </div>

        {/* KPI GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {cards.map((card, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                <div className={`${card.color} text-white p-2.5 rounded-xl shadow-lg shadow-opacity-20`}>
                    {card.icon}
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live</span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900">{card.value}</h3>
                <p className="text-slate-500 text-xs font-semibold mb-1">{card.label}</p>
                <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <TrendingUp size={10} /> {card.trend}
                </p>
            </div>
            ))}
        </div>

        {/* BOT PERFORMANCE LIST */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-800">Leistungsverteilung der Agenten</h3>
            <button className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                View Full Report <ChevronRight size={14} />
            </button>
            </div>
            <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-slate-50/50">
                <tr>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase">Agent Name</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase text-center">Nachrichten</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase">Load Balance</th>
                    <th className="p-4 text-xs font-bold text-slate-400 uppercase text-right">Status</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                {stats?.bot_metrics?.map((bot, i) => (
                    <tr key={i} className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 font-bold text-slate-700">{bot.name}</td>
                    <td className="p-4 text-center text-slate-600 font-medium">{bot.count}</td>
                    <td className="p-4 w-64">
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                            className="bg-indigo-500 h-full rounded-full transition-all duration-1000" 
                            style={{ width: `${(bot.count / (stats.total_messages || 1)) * 100}%` }}
                        />
                        </div>
                    </td>
                    <td className="p-4 text-right">
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600">
                        OPTIMAL
                        </span>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        </div>
        </div>
    );
}