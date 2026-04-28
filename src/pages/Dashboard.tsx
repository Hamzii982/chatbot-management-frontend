import { useStatistics } from "../hooks/useStatistics";
import { Database, Zap, MessageSquare } from "lucide-react";

export default function Dashboard() {
  // 1. Fetch the dynamic data
  const { data: stats, isLoading, isError } = useStatistics();

  // 2. Define the configuration for your dashboard cards
  const summaryCards = [
    {
      label: "Gesamtmodelle",
      value: stats?.total_models || 0,
      icon: <Database className="text-blue-600" size={20} />,
    },
    {
      label: "Aktive Chatbots",
      value: stats?.active_bots || 0,
      icon: <Zap className="text-amber-600" size={20} />,
    },
    {
      label: "Anfragen heute",
      value: stats?.total_messages?.toLocaleString() || "0",
      icon: <MessageSquare className="text-emerald-600" size={20} />,
    },
  ];

  // Optional: Handle loading state
  if (isLoading) return <div className="p-6">Laden...</div>;
  if (isError) return <div className="p-6 text-red-500">Fehler beim Laden der Daten.</div>;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {summaryCards.map((card, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow flex items-start justify-between">
            <div>
              <p className="text-gray-500 text-sm">{card.label}</p>
              <h2 className="text-2xl font-bold mt-1">{card.value}</h2>
            </div>
            <div className="p-2 bg-gray-50 rounded-lg">
              {card.icon}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}