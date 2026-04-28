import { useQuery } from "@tanstack/react-query";
import { chatbotsAPI } from "../../api/apiClient";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { 
  Bot, 
  LayoutDashboard, 
  LogOut, 
  LogIn, 
  MessageSquare, 
  Zap,
  ChevronRight
} from "lucide-react";
import type { ChatBot } from "../../types/api";

export default function Home() {
  const { data, isLoading } = useQuery({
    queryKey: ["chatbots-activated"],
    queryFn: chatbotsAPI.getActivated,
  });

  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* HEADER */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Zap size={20} className="text-white fill-current" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              AI<span className="text-blue-600">Chat</span>
            </span>
          </div>

          <nav className="flex items-center gap-4">
            {!isAuthenticated ? (
              <button
                onClick={() => navigate("/login")}
                className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-full transition-all"
              >
                <LogIn size={18} />
                Anmelden
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate("/admin/dashboard")}
                  className="hidden md:flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-full transition-all shadow-sm"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-full transition-all"
                >
                  <LogOut size={18} />
                  <span className="hidden sm:inline">Abmelden</span>
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* HERO SECTION */}
        <section className="mb-16 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
            Willkommen zurück{isAuthenticated ? ", Benutzer" : ""}.
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl">
            Wählen Sie einen intelligenten Assistenten aus, der auf Ihren privaten Daten basiert. 
            Starten Sie eine Unterhaltung, um sofort Einblicke zu erhalten.
          </p>
        </section>

        {/* CHATBOT GRID */}
        <div className="space-y-8">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <Bot size={16} />
              Verfügbare Assistenten
            </h2>
            <span className="text-xs font-medium bg-slate-200 text-slate-700 px-2 py-1 rounded-full">
              {data?.length || 0} Aktiv
            </span>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-48 bg-slate-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data?.map((bot: ChatBot) => (
                <Link
                  key={bot.id}
                  to={`/chat/${bot.id}`}
                  state={{ name: bot.name }}
                  className="group relative bg-white border border-slate-200 p-8 rounded-3xl transition-all duration-300 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                      <MessageSquare size={24} />
                    </div>
                    <ChevronRight className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {bot.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
                      <p className="text-sm font-medium text-slate-500">
                        {bot.model_id || "GPT-4 Architecture"}
                      </p>
                    </div>
                  </div>

                  {/* Decorative element */}
                  <div className="absolute bottom-0 left-0 h-1 w-0 bg-blue-600 group-hover:w-full transition-all duration-300 rounded-b-3xl" />
                </Link>
              ))}
            </div>
          )}

          {!isLoading && data?.length === 0 && (
            <div className="text-center py-20 bg-white border-2 border-dashed border-slate-200 rounded-3xl">
              <Bot size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500 font-medium">Es wurden keine aktiven Chatbots gefunden.</p>
              <p className="text-sm text-slate-400">Besuchen Sie das Admin-Panel, um einen Eintrag zu erstellen.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}