import { useTokenUsage } from "../hooks/useTokenUsage";
import { 
  Coins, 
  CreditCard, 
  Layers, 
  History,
  ArrowUpRight,
} from "lucide-react";

export default function TokenUsage() {
  const { data: usage } = useTokenUsage();

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Coins className="text-amber-500" /> Token & Abrechnung
        </h2>
        <p className="text-slate-500 text-sm">Überwachen Sie den LLM-Verbrauch und die geschätzten Betriebskosten.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Estimated Cost Card */}
        <div className="lg:col-span-2 bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-slate-400 text-sm font-medium mb-1">Geschätzte Gesamtausgaben (MTD)</p>
            <h3 className="text-5xl font-bold mb-6">${usage?.total_cost || "0.00"}</h3>
            <div className="flex gap-4">
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Tokens In</p>
                <p className="font-bold">{usage?.prompt_tokens?.toLocaleString()}</p>
              </div>
              <div className="bg-white/10 px-4 py-2 rounded-xl">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Tokens Out</p>
                <p className="font-bold">{usage?.completion_tokens?.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 p-8 opacity-20">
            <CreditCard size={120} />
          </div>
        </div>

        {/* Breakdown Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Layers size={18} className="text-blue-500" /> Modellverteilung
          </h4>
          <div className="space-y-4">
            {usage?.model_breakdown?.map((m, i) => (
              <div key={i}>
                <div className="flex justify-between text-xs mb-1 font-bold">
                  <span className="text-slate-600">{m.model_name}</span>
                  <span className="text-slate-900">{m.percentage}%</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full">
                  <div className="bg-blue-500 h-full rounded-full" style={{ width: `${m.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Usage Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <History size={18} className="text-slate-400" /> Letzter Verbrauchsverlauf
          </h3>
        </div>
        <table className="w-full text-left">
          <thead className="bg-slate-50/50">
            <tr>
              <th className="p-4 text-xs font-bold text-slate-400 uppercase">Zeitstempel</th>
              <th className="p-4 text-xs font-bold text-slate-400 uppercase">Agent</th>
              <th className="p-4 text-xs font-bold text-slate-400 uppercase">Tokens</th>
              <th className="p-4 text-xs font-bold text-slate-400 uppercase text-right">Geschätzte Kosten</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {usage?.recent_logs?.map((log, i) => (
              <tr key={i} className="text-sm">
                <td className="p-4 text-slate-500">{new Date(log.time).toLocaleString()}</td>
                <td className="p-4 font-bold text-slate-700">{log.bot_name}</td>
                <td className="p-4">
                  <span className="flex items-center gap-1 text-slate-600">
                    {log.total_tokens} <ArrowUpRight size={12} className="text-slate-300" />
                  </span>
                </td>
                <td className="p-4 text-right font-mono text-xs text-emerald-600 font-bold">
                  ${log.cost.toFixed(5)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}