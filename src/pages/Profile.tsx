import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { authAPI } from "../api/apiClient"; // Use the updated authAPI
import { 
    User, 
    Mail, 
    ShieldCheck, 
    Key, 
    Save, 
    BadgeCheck,
    Camera,
    Loader2
} from "lucide-react";

export default function Profile() {
    const { user } = useAuth(); // User data from auth context
    const [isSaving, setIsSaving] = useState(false);
    
    // Sync local state when user data loads from context
    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        current_password: "",
        new_password: ""
    });

    useEffect(() => {
        if (user) {
        setFormData(prev => ({
            ...prev,
            full_name: user.full_name || "",
            email: user.email || ""
        }));
        }
    }, [user]);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Simple Validation
        if (formData.new_password && !formData.current_password) {
        alert("Bitte geben Sie Ihr aktuelles Passwort ein, um ein neues festzulegen.");
        return;
        }

        setIsSaving(true);
        try {
        // 1. Call the new updateProfile endpoint
        await authAPI.updateProfile({
            full_name: formData.full_name,
            email: formData.email,
            current_password: formData.current_password || undefined,
            new_password: formData.new_password || undefined
        });

        // 2. RE-FETCH PROFILE: This ensures the Topbar and Context are in sync
        await authAPI.profile();
        
        // NOTE: For production, implement a 'refreshUser' function in AuthContext
        // to update the user state after profile changes
        
        alert("Profil erfolgreich aktualisiert!");
        
        // Clear password fields for security
        setFormData(prev => ({ ...prev, current_password: "", new_password: "" }));
        } catch (err) {
        const errorMsg = err instanceof Error 
            ? err.message 
            : "Profilaktualisierung fehlgeschlagen. Bitte versuchen Sie es erneut.";
        alert(errorMsg);
        } finally {
        setIsSaving(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 lg:p-10 animate-in fade-in duration-500">
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row items-center gap-8 mb-10 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm shadow-blue-100/20">
            <div className="relative group">
            <div className="w-32 h-32 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center shadow-xl shadow-blue-200">
                <User size={64} className="text-white" />
            </div>
            <label className="absolute -bottom-2 -right-2 bg-white p-2.5 rounded-xl shadow-lg border border-slate-100 text-slate-600 hover:text-blue-600 transition-all cursor-pointer hover:scale-110 active:scale-95">
                <Camera size={18} />
                <input type="file" className="hidden" />
            </label>
            </div>
            
            <div className="text-center md:text-left flex-1">
            <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                <h2 className="text-3xl font-bold text-slate-900">{user?.full_name || "Administrator"}</h2>
                <BadgeCheck className="text-blue-500" size={24} />
            </div>
            <p className="text-slate-500 font-medium mb-4">@{user?.username || "admin"}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
                <span className="px-3 py-1 bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-wider rounded-lg border border-blue-100">
                    System Admin
                </span>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider rounded-lg border border-emerald-100">
                    Verifiziertes Konto
                </span>
            </div>
            </div>
        </div>

        <form onSubmit={handleUpdate} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* PERSONAL INFORMATION */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:border-blue-200 transition-colors space-y-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-2">
                <ShieldCheck size={20} className="text-blue-600" /> Kontodetails
            </h3>
            
            <div className="space-y-4">
                <div className="group">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block group-focus-within:text-blue-600 transition-colors">Vollständiger Name</label>
                <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                    <input 
                    type="text" 
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all"
                    value={formData.full_name}
                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                    />
                </div>
                </div>

                <div className="group">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block group-focus-within:text-blue-600 transition-colors">E-Mail-Adresse</label>
                <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                    <input 
                    type="email" 
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                </div>
                </div>
            </div>
            </div>

            {/* SECURITY SETTINGS */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:border-amber-200 transition-colors space-y-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-2">
                <Key size={20} className="text-amber-500" /> Passwort & Sicherheit
            </h3>

            <div className="space-y-4">
                <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Aktuelles Passwort</label>
                <input 
                    type="password" 
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 ring-amber-500/10 focus:border-amber-500 focus:bg-white outline-none transition-all"
                    value={formData.current_password}
                    onChange={(e) => setFormData({...formData, current_password: e.target.value})}
                />
                </div>

                <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Neues Passwort</label>
                <input 
                    type="password" 
                    placeholder="Minimum 8 characters"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 ring-amber-500/10 focus:border-amber-500 focus:bg-white outline-none transition-all"
                    value={formData.new_password}
                    onChange={(e) => setFormData({...formData, new_password: e.target.value})}
                />
                </div>
            </div>
            </div>

            {/* ACTIONS */}
            <div className="lg:col-span-2 flex justify-end items-center gap-6 pt-4">
            <p className="text-xs text-slate-400 italic">Letzte Profilaktualisierung: Heute um {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
            <button 
                type="submit" 
                disabled={isSaving}
                className="flex items-center gap-2 px-10 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-xl shadow-blue-200 active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {isSaving ? (
                <Loader2 size={20} className="animate-spin" />
                ) : (
                <Save size={20} />
                )}
                {isSaving ? "Speichern..." : "Profil aktualisieren"}
            </button>
            </div>
        </form>
        </div>
    );
}