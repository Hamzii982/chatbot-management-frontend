import { useState } from "react";
import { useModels, useCreateModel, useUpdateModel, useDeleteModel } from "../hooks/useModels";
import { Plus, Settings2, Trash2, Edit3, Cpu, ShieldCheck } from "lucide-react";
import Modal from "../components/Modal";
import type { Model } from "../types/api";

export default function Models() {
  const [open, setOpen] = useState(false);
  const { data: models = [], isLoading } = useModels();
  const createMutation = useCreateModel();
  const updateMutation = useUpdateModel();
  const deleteMutation = useDeleteModel();

  const OPENAI_MODELS = ["gpt-4o-mini", "gpt-4o"];
  const ANTHROPIC_MODELS = ["claude-3-haiku", "claude-3-sonnet"];

  const [form, setForm] = useState({
    id: null as number | null,
    provider: "openai" as "openai" | "anthropic",
    name: "",
    model_name: "",
    api_key: "",
    temperature: 0.7,
    max_tokens: 1000,
    is_active: true,
  });

  const handleSave = async () => {
    try {
      if (form.id) {
        await updateMutation.mutateAsync({ 
          id: form.id, 
          data: { ...form, id: undefined } 
        });
      } else {
        await createMutation.mutateAsync({ ...form, id: undefined });
      }
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Fehler beim Speichern des Modells:", error);
      alert("Failed to save model. Please try again.");
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Diese Modellkonfiguration löschen?")) {
      deleteMutation.mutate(id, {
        onError: (error) => {
          console.error("Fehler beim Löschen des Modells:", error);
          alert("Modell konnte nicht gelöscht werden");
        },
      });
    }
  };

  const handleEdit = (m: Model) => {
    setForm({
      id: m.id,
      provider: m.provider,
      name: m.name,
      model_name: m.model_name,
      api_key: m.api_key,
      temperature: m.temperature,
      max_tokens: m.max_tokens,
      is_active: m.is_active,
    });
    setOpen(true);
  };

  const resetForm = () => {
    setForm({
      id: null,
      provider: "openai",
      name: "",
      model_name: "",
      api_key: "",
      temperature: 0.7,
      max_tokens: 1000,
      is_active: true,
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Modellkonfigurationen</h2>
          <p className="text-slate-500 text-sm">Verwalten Sie Ihre LLM-Anbieter und Inferenzparameter.</p>
        </div>
        <button
          onClick={() => { resetForm(); setOpen(true); }}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-sm shadow-blue-200 active:scale-95"
        >
          <Plus size={18} />
          Neue Konfiguration hinzufügen
        </button>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="p-4 font-semibold text-slate-600 text-sm">Anbieter</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Konfigurationsname</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Parameter</th>
                <th className="p-4 font-semibold text-slate-600 text-sm">Status</th>
                <th className="p-4 font-semibold text-slate-600 text-sm text-right">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Wird geladen...</td></tr>
              ) : !models || models.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Es sind noch keine Modelle konfiguriert.</td></tr>
              ) : (
                models.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${m.provider === 'openai' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                        <Cpu size={16} />
                      </div>
                      <span className="font-bold text-slate-700 capitalize">{m.provider}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-900">{m.name}</span>
                      <span className="text-xs text-slate-400 font-mono">{m.model_name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-slate-600">
                    <div className="flex gap-4">
                      <span className="flex items-center gap-1">🌡️ {m.temperature}</span>
                      <span className="flex items-center gap-1">📚 {m.max_tokens}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                      m.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${m.is_active ? 'bg-green-500' : 'bg-slate-400'}`}></span>
                      {m.is_active ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleEdit(m)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(m.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FORM MODAL */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <div className="p-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Settings2 size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {form.id ? "Konfiguration bearbeiten" : "Neue Konfiguration"}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">Anbieter</label>
              <select
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 focus:ring-2 ring-blue-500 outline-none transition-all"
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value as "openai" | "anthropic", model_name: "", api_key: "" })}
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">Modellversion</label>
              <select
                className="w-full border border-slate-200 rounded-xl p-2.5 bg-slate-50 focus:ring-2 ring-blue-500 outline-none transition-all"
                value={form.model_name}
                onChange={(e) => setForm({ ...form, model_name: e.target.value })}
              >
                <option value="">Select Model</option>
                {(form.provider === "openai" ? OPENAI_MODELS : ANTHROPIC_MODELS).map((model) => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">Konfigurationsname</label>
              <input
                type="text"
                className="w-full border border-slate-200 rounded-xl p-2.5 focus:ring-2 ring-blue-500 outline-none transition-all"
                placeholder="e.g., Production GPT-4 Mini"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1 flex items-center gap-1">
                <ShieldCheck size={12}/> API Key
              </label>
              <input
                type="password"
                className="w-full border border-slate-200 rounded-xl p-2.5 focus:ring-2 ring-blue-500 outline-none transition-all font-mono"
                placeholder="sk-..."
                value={form.api_key}
                onChange={(e) => setForm({ ...form, api_key: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">Temperatur ({form.temperature})</label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 mt-3"
                value={form.temperature}
                onChange={(e) => setForm({ ...form, temperature: Number(e.target.value) })}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase ml-1">Maximale  Tokens</label>
              <input
                type="number"
                className="w-full border border-slate-200 rounded-xl p-2.5 focus:ring-2 ring-blue-500 outline-none transition-all"
                value={form.max_tokens}
                onChange={(e) => setForm({ ...form, max_tokens: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                <div className={`block w-10 h-6 rounded-full transition-colors ${form.is_active ? 'bg-blue-600' : 'bg-slate-300'}`}></div>
                <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${form.is_active ? 'translate-x-4' : ''}`}></div>
              </div>
              <span className="text-sm font-semibold text-slate-600 uppercase">Konfiguration aktivieren</span>
            </label>

            <div className="flex gap-3">
              <button
                onClick={() => setOpen(false)}
                className="px-5 py-2 rounded-xl font-semibold text-slate-500 hover:bg-slate-100 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-blue-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-200 disabled:opacity-50"
              >
                {createMutation.isPending || updateMutation.isPending ? "Speichern..." : "Konfiguration speichern"}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}