import { useState } from "react";
import {
  useChatbots,
  useChatbotDocuments,
  useCreateChatbot,
  useUpdateChatbot,
  useDeleteChatbot,
  useVectorizeChatbot,
  useUploadChatbotPdfs,
  useUploadMarkdown,
  useDeleteChatbotDocument,
} from "../hooks/useChatbots";
import { useModels } from "../hooks/useModels";
import type { ChatBot } from "../types/api";
import {
  Bot,
  Database,
  BrainCircuit,
  Trash2,
  RefreshCw,
  Plus,
  CheckCircle2,
  AlertCircle,
  FileText,
  Settings,
} from "lucide-react";
import AgentFormModal from "../components/AgentFormModal";
import AgentDocumentsModal from "../components/AgentDocumentsModal";

const DEFAULT_FORM = {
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
};

export default function Chatbots() {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [activeBotId, setActiveBotId] = useState<number | null>(null);
  const [form, setForm] = useState(DEFAULT_FORM);

  // Hooks
  const { data: chatbots, isLoading: botsLoading } = useChatbots();
  const { data: models } = useModels();
  const { data: documents } = useChatbotDocuments(activeBotId);

  const createMutation = useCreateChatbot();
  const updateMutation = useUpdateChatbot();
  const deleteMutation = useDeleteChatbot();
  const vectorizeMutation = useVectorizeChatbot();
  const uploadMutation = useUploadChatbotPdfs();
  const uploadMarkdownMutation = useUploadMarkdown();
  const deleteDocMutation = useDeleteChatbotDocument();

  const handleSave = async () => {
    try {
      if (selectedId) {
        await updateMutation.mutateAsync({ id: selectedId, data: form });
      } else {
        await createMutation.mutateAsync(form);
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
    setForm(DEFAULT_FORM);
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

  const handleUploadMarkdown = (filename: string, content: string) => {
    if (!activeBotId) return;
    uploadMarkdownMutation.mutate(
      { id: activeBotId, filename, content },
      { onError: () => alert("Fehler beim Speichern des Markdown-Dokuments.") },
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
          <p className="text-slate-500 text-sm">
            Konfigurieren Sie Ihre RAG-Pipelines und Assistentenverhalten.
          </p>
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
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">Wird geladen...</td>
                </tr>
              ) : !chatbots || chatbots.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    Noch keine Chatbots. Erstellen Sie einen, um loszulegen.
                  </td>
                </tr>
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
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter italic">
                          {bot.retriever_type} retriever
                        </span>
                        <span className="text-xs text-slate-400">
                          Chunk: {bot.chunk_size} / {bot.chunk_overlap}
                        </span>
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
                          onClick={() =>
                            vectorizeMutation.mutate(bot.id, {
                              onError: (error) => {
                                console.error("Fehlervektorisierung:", error);
                                alert("Die Vektorisierung ist fehlgeschlagen. Bitte versuchen Sie es erneut.");
                              },
                            })
                          }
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
                        <div
                          className={`p-1.5 rounded-md ${bot.short_term_memory ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-400"}`}
                          title="Short Term"
                        >
                          <BrainCircuit size={14} />
                        </div>
                        <div
                          className={`p-1.5 rounded-md ${bot.long_term_memory ? "bg-purple-50 text-purple-600" : "bg-slate-100 text-slate-400"}`}
                          title="Long Term"
                        >
                          <Database size={14} />
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right space-x-1">
                      <button
                        onClick={() => { setActiveBotId(bot.id); setDocModalOpen(true); }}
                        className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Manage Files"
                      >
                        <FileText size={18} />
                      </button>
                      <button
                        onClick={() => handleEditClick(bot)}
                        className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Settings"
                      >
                        <Settings size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteBot(bot.id)}
                        disabled={deleteMutation.isPending}
                        className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                      >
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

      {/* MODALS */}
      <AgentFormModal
        open={open}
        onClose={() => { setOpen(false); resetForm(); }}
        form={form}
        setForm={setForm}
        selectedId={selectedId}
        models={models}
        onSave={handleSave}
        isSaving={createMutation.isPending || updateMutation.isPending}
      />

      <AgentDocumentsModal
        open={docModalOpen}
        onClose={() => setDocModalOpen(false)}
        documents={documents}
        onUpload={handleUploadPdfs}
        onUploadMarkdown={handleUploadMarkdown}
        onDeleteDoc={handleDeleteDoc}
        isUploading={uploadMutation.isPending}
      />
    </div>
  );
}