import Modal from "../components/Modal";
import { Bot, Database } from "lucide-react";

interface Model {
  id: number;
  name: string;
}

interface AgentFormState {
  name: string;
  system_prompt: string;
  model_id: number;
  retriever_type: string;
  chunk_size: number;
  chunk_overlap: number;
  reranker_type: string;
  short_term_memory: boolean;
  long_term_memory: boolean;
  is_vectorized: boolean;
  is_active: boolean;
}

interface AgentFormModalProps {
  open: boolean;
  onClose: () => void;
  form: AgentFormState;
  setForm: (form: AgentFormState) => void;
  selectedId: number | null;
  models?: Model[];
  onSave: () => void;
  isSaving: boolean;
}

export default function AgentFormModal({
  open,
  onClose,
  form,
  setForm,
  selectedId,
  models,
  onSave,
  isSaving,
}: AgentFormModalProps) {
  return (
    <Modal open={open} onClose={onClose}>
      <div className="p-1">
        <h3 className="text-xl font-bold text-slate-900 mb-6">
          {selectedId ? "Update Agent" : "Create New Agent"}
        </h3>

        <div className="space-y-6">
          {/* Identity & Intelligence Section */}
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
                  {models?.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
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
                placeholder="Chunk Größe"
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
                <input
                  type="checkbox"
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  checked={form.short_term_memory}
                  onChange={(e) => setForm({ ...form, short_term_memory: e.target.checked })}
                />
                <span className="text-xs font-bold text-slate-600">Kurzzeitgedächtnis</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  checked={form.long_term_memory}
                  onChange={(e) => setForm({ ...form, long_term_memory: e.target.checked })}
                />
                <span className="text-xs font-bold text-slate-600">Langzeitgedächtnis</span>
              </label>
            </div>
            <label className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Aktiv</span>
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
            </label>
          </div>

          <button
            onClick={onSave}
            disabled={isSaving}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-2xl shadow-lg shadow-blue-100 transition-all active:scale-95 disabled:opacity-50"
          >
            {selectedId ? "Agent Konfiguration speichern" : "Neuen Agent bereitstellen"}
          </button>
        </div>
      </div>
    </Modal>
  );
}