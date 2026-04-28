import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth"; // Assuming your hook provides user data and logout
import { 
  Zap, 
  LogOut, 
  User, 
  ChevronDown, 
  ShieldCheck 
} from "lucide-react";

export default function Topbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth(); // 'user' should come from your /auth/profile call
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-30 shadow-sm shadow-slate-200/50">
      {/* BRANDING */}
      <div className="flex items-center gap-2">
        <div className="bg-blue-600 p-1.5 rounded-lg shadow-lg shadow-blue-200">
          <Zap size={20} className="text-white fill-current" />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900">
          AI<span className="text-blue-600">Chat</span>
        </span>
      </div>

      {/* USER ACTIONS */}
      <div className="flex items-center gap-6">
        {/* Status Indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">System Live</span>
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex items-center gap-3 p-1 pr-3 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-200 group"
          >
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md group-hover:scale-95 transition-transform">
              <User size={20} />
            </div>
            
            <div className="text-left hidden sm:block">
              <p className="text-sm font-bold text-slate-800 leading-none mb-1">
                {user?.full_name || user?.username || "Admin Nutzer"}
              </p>
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-tight">
                {user?.username || "administrator"}
              </p>
            </div>
            
            <ChevronDown size={16} className={`text-slate-400 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* DROPDOWN MENU */}
          {isMenuOpen && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setIsMenuOpen(false)} 
              />
              <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl z-20 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-3 border-b border-slate-50 mb-1">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Konto</p>
                  <p className="text-sm text-slate-600 truncate">{user?.email || "admin@aichat.io"}</p>
                </div>

                <Link 
                  to="/admin/profile" 
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                >
                  <ShieldCheck size={18} />
                  Profil Einstellungen
                </Link>

                {/* <button 
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                >
                  <Settings size={18} />
                  App Settings
                </button> */}

                <div className="h-px bg-slate-100 my-1" />

                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors font-semibold"
                >
                  <LogOut size={18} />
                  Abmelden
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}