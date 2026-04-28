import { useState } from "react";
import { useChatbots, useChatbotDocuments, useCreateChatbot, useUpdateChatbot, useDeleteChatbot, useVectorizeChatbot, useUploadChatbotPdfs, useDeleteChatbotDocument } from "../hooks/useChatbots";
import { useModels } from "../hooks/useModels";
import type { ChatBot } from "../types/api";
import Modal from "../components/Modal";
import { 
  Bot, 
  FileText, 
  Settings, 
  Database, 
  BrainCircuit, 
  Trash2, 
  UploadCloud, 
  RefreshCw,
  Plus,
  CheckCircle2,
  AlertCircle,
  FileBox
} from "lucide-react";

export default function Chatbots() {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [activeBotId, setActiveBotId] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "",
    system_prompt: "",
    model_id: 1,
    retriever_type: "mock",
    chunk_size: 500,
    chunk_overlap: 50,
    reranker_type: "simple",
    short_term_memory: true,
    long_term_memory: false,
    is_vectorized: false,
    is_active: true,
  });

  // Hooks
  const { data: chatbots, isLoading: botsLoading } = useChatbots();
  const { data: models } = useModels();
  const { data: documents } = useChatbotDocuments(activeBotId);
  
  const createMutation = useCreateChatbot();
  const updateMutation = useUpdateChatbot();
  const deleteMutation = useDeleteChatbot();
  const vectorizeMutation = useVectorizeChatbot();
  const uploadMutation = useUploadChatbotPdfs();
  const deleteDocMutation = useDeleteChatbotDocument();

  const handleSave = async () => {
    try {
      const payload = { ...form };

      if (selectedId) {
        await updateMutation.mutateAsync({ id: selectedId, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Fehler beim Speichern des Chatbots:", error);
      alert("Chatbot konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.");
    }
  };

  const handleDeleteBot = (id: number) => {
    if (window.confirm("Sind Sie sicher, dass Sie diesen Agenten löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.")) {
      deleteMutation.mutate(id, {
        onError: (error) => {
          console.error("Fehler beim Löschen des Chatbots:", error);
          alert("Chatbot konnte nicht gelöscht werden. Bitte versuchen Sie es erneut.");
        },
      });
    }
  };

  const handleDeleteDoc = (id: number) => {
    if (window.confirm("Sind Sie sicher, dass Sie dieses Dokument aus der Wissensbasis entfernen möchten?")) {
      deleteDocMutation.mutate(id, {
        onError: (error) => {
          console.error("Fehler beim Löschen des Dokuments:", error);
          alert("Dokument konnte nicht gelöscht werden. Bitte versuchen Sie es erneut.");
        },
      });
    }
  };

  const handleEditClick = (bot: ChatBot) => {
    setForm({
      name: bot.name,
      system_prompt: bot.system_prompt,
      model_id: bot.model_id,
      retriever_type: bot.retriever_type,
      chunk_size: bot.chunk_size,
      chunk_overlap: bot.chunk_overlap,
      reranker_type: bot.reranker_type,
      short_term_memory: bot.short_term_memory,
      long_term_memory: bot.long_term_memory,
      is_vectorized: bot.is_vectorized,
      is_active: bot.is_active,
    });
    setSelectedId(bot.id);
    setOpen(true);
  };

  const resetForm = () => {
    setForm({
      name: "",
      system_prompt: "",
      model_id: 1,
      retriever_type: "mock",
      chunk_size: 500,
      chunk_overlap: 50,
      reranker_type: "simple",
      short_term_memory: true,
      long_term_memory: false,
      is_vectorized: false,
      is_active: true,
    });
    setSelectedId(null);
  };

  const handleUploadPdfs = (files: FileList) => {
    if (!activeBotId) return;
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));
    uploadMutation.mutate(
      { id: activeBotId, files: formData },
      {
        onError: (error) => {
          console.error("Fehler beim Hochladen der PDFs:", error);
          alert("Fehler beim Hochladen der PDFs. Bitte versuchen Sie es erneut.");
        },
      }
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-8">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Bot className="text-blue-600" /> Chatbot-Agenten
          </h2>
          <p className="text-slate-500 text-sm">Konfigurieren Sie Ihre RAG-Pipelines und Assistentenverhalten.</p>
        </div>
        <button
          onClick={() => { setSelectedId(null); setOpen(true); }}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-sm"
        >
          <Plus size={18} />
          Add Agent
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="p-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Agent Information</th>
                <th className="p-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Pipeline (RAG)</th>
                <th className="p-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Wissensdatenbank</th>
                <th className="p-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Erinnerung</th>
                <th className="p-4 font-semibold text-slate-600 text-xs uppercase tracking-wider text-right">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {botsLoading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Wird geladen...</td></tr>
              ) : !chatbots || chatbots.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Noch keine Chatbots. Erstellen Sie einen, um loszulegen.</td></tr>
              ) : (
                chatbots.map((bot) => (
                  <tr key={bot.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900">{bot.name}</span>
                      <span className="text-xs text-blue-600 font-medium">
                        {models?.find((m) => m.id === bot.model_id)?.name || "Default Model"}
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter italic">{bot.retriever_type} retriever</span>
                      <span className="text-xs text-slate-400">Chunk: {bot.chunk_size} / {bot.chunk_overlap}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        {bot.is_vectorized ? (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                            <CheckCircle2 size={10} /> INDEXIERT
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                            <AlertCircle size={10} /> VERALTET
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => vectorizeMutation.mutate(bot.id, {
                          onError: (error) => {
                            console.error("Fehlervektorisierung:", error);
                            alert("Die Vektorisierung ist fehlgeschlagen. Bitte versuchen Sie es erneut.");
                          },
                        })}
                        disabled={vectorizeMutation.isPending}
                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-all disabled:opacity-50"
                      >
                        <RefreshCw size={12} className={vectorizeMutation.isPending ? "animate-spin" : ""} />
                        {vectorizeMutation.isPending ? "Wird synchronisiert..." : "Vektor synchronisieren"}
                      </button>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <div className={`p-1.5 rounded-md ${bot.short_term_memory ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'}`} title="Short Term">
                        <BrainCircuit size={14} />
                      </div>
                      <div className={`p-1.5 rounded-md ${bot.long_term_memory ? 'bg-purple-50 text-purple-600' : 'bg-slate-100 text-slate-400'}`} title="Long Term">
                        <Database size={14} />
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-right space-x-1">
                    <button onClick={() => { setActiveBotId(bot.id); setDocModalOpen(true); }} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors" title="Manage Files">
                      <FileText size={18} />
                    </button>
                    <button onClick={() => handleEditClick(bot)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors" title="Settings">
                      <Settings size={18} />
                    </button>
                    <button onClick={() => handleDeleteBot(bot.id)} disabled={deleteMutation.isPending} className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AGENT CONFIG MODAL */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <div className="p-1">
          <h3 className="text-xl font-bold text-slate-900 mb-6">{selectedId ? "Update Agent" : "Create New Agent"}</h3>
          
          <div className="space-y-6">
            {/* General Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest border-b pb-1">
                <Bot size={14} /> Identität & Intelligenz
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <input
                    className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 ring-blue-500 outline-none transition-all"
                    placeholder="Agent Name (z. B. Kundendienstassistent)"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="col-span-2">
                  <textarea
                    className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 ring-blue-500 outline-none transition-all text-sm min-h-[100px]"
                    placeholder="System Prompt (Verhalten definieren...)"
                    value={form.system_prompt}
                    onChange={(e) => setForm({ ...form, system_prompt: e.target.value })}
                  />
                </div>
                <div className="col-span-2">
                  <select
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 ring-blue-500 outline-none"
                    value={form.model_id}
                    onChange={(e) => setForm({ ...form, model_id: Number(e.target.value) })}
                  >
                    <option value={0}>Modell auswählen...</option>
                    {models?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* RAG Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest border-b pb-1">
                <Database size={14} /> Wissensabruf (RAG)
              </div>
              <div className="grid grid-cols-2 gap-4">
                <select
                  className="border border-slate-200 rounded-xl p-2.5 text-sm bg-slate-50"
                  value={form.retriever_type}
                  onChange={(e) => setForm({ ...form, retriever_type: e.target.value })}
                >
                  <option value="mock">Mock Retriever</option>
                  <option value="vector">Nur Vektor</option>
                  <option value="hybrid">Hybridsuche</option>
                </select>
                <select
                  className="border border-slate-200 rounded-xl p-2.5 text-sm bg-slate-50"
                  value={form.reranker_type}
                  onChange={(e) => setForm({ ...form, reranker_type: e.target.value })}
                >
                  <option value="simple">Einfache Neubewertung</option>
                  <option value="cross">Hohe Genauigkeit (Cross-Encoder)</option>
                </select>
                <input
                  type="number"
                  className="border border-slate-200 rounded-xl p-2.5 text-sm"
                  placeholder="Chunk Große"
                  value={form.chunk_size}
                  onChange={(e) => setForm({ ...form, chunk_size: Number(e.target.value) })}
                />
                <input
                  type="number"
                  className="border border-slate-200 rounded-xl p-2.5 text-sm"
                  placeholder="Überlappen"
                  value={form.chunk_overlap}
                  onChange={(e) => setForm({ ...form, chunk_overlap: Number(e.target.value) })}
                />
              </div>
            </div>

            {/* Memory & Status */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" checked={form.short_term_memory} onChange={(e) => setForm({...form, short_term_memory: e.target.checked})} />
                    <span className="text-xs font-bold text-slate-600">Kurzzeitgedächtnis</span>
                  </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" checked={form.long_term_memory} onChange={(e) => setForm({...form, long_term_memory: e.target.checked})} />
                  <span className="text-xs font-bold text-slate-600">Langzeitgedächtnis</span>
                </label>
              </div>
              <label className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Aktiv</span>
                <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({...form, is_active: e.target.checked})} />
              </label>
            </div>

            <button
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-2xl shadow-lg shadow-blue-100 transition-all active:scale-95 disabled:opacity-50"
            >
              {selectedId ? "Agent Konfiguration speichern" : "Neuen Agent bereitstellen"}
            </button>
          </div>
        </div>
      </Modal>

      {/* DOCUMENT MODAL */}
      <Modal open={docModalOpen} onClose={() => setDocModalOpen(false)}>
        <div className="p-1">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900">Agent Dokumente</h3>
            <label className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-all shadow-md shadow-blue-100 disabled:opacity-50" style={{ opacity: uploadMutation.isPending ? 0.5 : 1, pointerEvents: uploadMutation.isPending ? 'none' : 'auto' }}>
              <UploadCloud size={18} /> {uploadMutation.isPending ? 'Hochladen...' : 'PDF hochladen'}
              <input type="file" multiple className="hidden" accept="application/pdf" onChange={(e) => e.target.files && handleUploadPdfs(e.target.files)} />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[400px] overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-slate-200">
            {!documents || documents.length === 0 ? (
              <div className="col-span-full py-20 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-3xl text-slate-400 italic">
                <FileBox size={40} strokeWidth={1} className="mb-2" />
                <p>Es wurden keine Dokumente mit diesem Agenten synchronisiert.</p>
              </div>
            ) : (
              documents.map((doc) => (
                <div key={doc.id} className="group relative bg-slate-50 border border-slate-100 rounded-2xl p-4 hover:bg-white hover:border-blue-200 hover:shadow-lg transition-all">
                  <button onClick={() => handleDeleteDoc(doc.id)} className="absolute -top-2 -right-2 bg-white text-red-500 border border-red-100 rounded-full p-1.5 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <Trash2 size={14} />
                  </button>
                  <div className="w-10 h-12 bg-white rounded-lg border border-slate-200 flex items-center justify-center mb-3 group-hover:bg-blue-50 group-hover:border-blue-100">
                    <FileText size={20} className="text-slate-400 group-hover:text-blue-500" />
                  </div>
                  <p className="text-[11px] font-bold text-slate-700 truncate mb-1">{doc.filename}</p>
                  <p className="text-[9px] text-slate-400 font-medium uppercase tracking-wider">Kürzlich hinzugefügt</p>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}