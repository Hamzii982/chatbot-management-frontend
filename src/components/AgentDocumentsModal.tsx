import { useState } from "react";
import Modal from "../components/Modal";
import { FileText, FileBox, Trash2, UploadCloud, FileCode2 } from "lucide-react";

interface Document {
  id: number;
  filename: string;
  content_type?: string | null;
}

interface AgentDocumentsModalProps {
  open: boolean;
  onClose: () => void;
  documents?: Document[];
  onUpload: (files: FileList) => void;
  onUploadMarkdown: (filename: string, content: string) => void;
  onDeleteDoc: (id: number) => void;
  isUploading: boolean;
}

type Tab = "pdf" | "markdown";
 
const isPdf = (doc: Document) =>
  doc.content_type === "application/pdf" || doc.filename.endsWith(".pdf");
 
const isMarkdown = (doc: Document) =>
  doc.content_type === "text/markdown" || doc.filename.endsWith(".md");

export default function AgentDocumentsModal({
  open,
  onClose,
  documents,
  onUpload,
  onUploadMarkdown,
  onDeleteDoc,
  isUploading,
}: AgentDocumentsModalProps) {
    const [activeTab, setActiveTab] = useState<Tab>("pdf");
    const [mdFilename, setMdFilename] = useState("");
    const [mdContent, setMdContent] = useState("");
    const [mdError, setMdError] = useState("");
    
    const pdfDocs = documents?.filter(isPdf) ?? [];
    const mdDocs = documents?.filter(isMarkdown) ?? [];
    
    const handleMarkdownSubmit = () => {
        if (!mdFilename.trim()) {
        setMdError("Bitte geben Sie einen Dateinamen ein.");
        return;
        }
        if (!mdContent.trim()) {
        setMdError("Der Inhalt darf nicht leer sein.");
        return;
        }
        const filename = mdFilename.trim().endsWith(".md")
        ? mdFilename.trim()
        : `${mdFilename.trim()}.md`;
        onUploadMarkdown(filename, mdContent);
        setMdFilename("");
        setMdContent("");
        setMdError("");
    };
    return (
        <Modal open={open} onClose={onClose}>
        <div className="p-1">
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
            <h3 className="text-xl font-bold text-slate-900">Agent Dokumente</h3>
            </div>
    
            {/* Tabs */}
            <div className="flex gap-1 mb-5 bg-slate-100 p-1 rounded-xl w-fit">
            <button
                onClick={() => setActiveTab("pdf")}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "pdf"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
            >
                <FileText size={14} /> PDF
                {pdfDocs.length > 0 && (
                <span className="ml-1 bg-blue-100 text-blue-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {pdfDocs.length}
                </span>
                )}
            </button>
            <button
                onClick={() => setActiveTab("markdown")}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "markdown"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
            >
                <FileCode2 size={14} /> Markdown
                {mdDocs.length > 0 && (
                <span className="ml-1 bg-purple-100 text-purple-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {mdDocs.length}
                </span>
                )}
            </button>
            </div>
    
            {/* PDF Tab */}
            {activeTab === "pdf" && (
            <>
                <div className="flex justify-end mb-4">
                <label
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-all shadow-md shadow-blue-100"
                    style={{
                    opacity: isUploading ? 0.5 : 1,
                    pointerEvents: isUploading ? "none" : "auto",
                    }}
                >
                    <UploadCloud size={16} />
                    {isUploading ? "Hochladen..." : "PDF hochladen"}
                    <input
                    type="file"
                    multiple
                    className="hidden"
                    accept="application/pdf"
                    onChange={(e) => e.target.files && onUpload(e.target.files)}
                    />
                </label>
                </div>
    
                <DocumentGrid
                docs={pdfDocs}
                onDelete={onDeleteDoc}
                emptyIcon={<FileBox size={40} strokeWidth={1} className="mb-2" />}
                emptyText="Keine PDF-Dokumente vorhanden."
                iconAccentClass="group-hover:text-blue-500"
                cardAccentClass="hover:border-blue-200 group-hover:bg-blue-50 group-hover:border-blue-100"
                />
            </>
            )}
    
            {/* Markdown Tab */}
            {activeTab === "markdown" && (
            <div className="space-y-4">
                {mdDocs.length > 0 && (
                <DocumentGrid
                    docs={mdDocs}
                    onDelete={onDeleteDoc}
                    emptyIcon={<FileCode2 size={40} strokeWidth={1} className="mb-2" />}
                    emptyText="Keine Markdown-Dokumente vorhanden."
                    iconAccentClass="group-hover:text-purple-500"
                    cardAccentClass="hover:border-purple-200 group-hover:bg-purple-50 group-hover:border-purple-100"
                />
                )}
    
                {/* Inline editor */}
                <div className="border border-slate-200 rounded-2xl p-4 space-y-3 bg-slate-50">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    Neues Markdown-Dokument
                </p>
    
                <input
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm focus:ring-2 ring-purple-400 outline-none transition-all bg-white"
                    placeholder="Dateiname (z. B. handbuch.md)"
                    value={mdFilename}
                    onChange={(e) => { setMdFilename(e.target.value); setMdError(""); }}
                />
    
                <textarea
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm font-mono focus:ring-2 ring-purple-400 outline-none transition-all min-h-[180px] bg-white resize-y"
                    placeholder={"# Titel\n\nInhalt hier eingeben..."}
                    value={mdContent}
                    onChange={(e) => { setMdContent(e.target.value); setMdError(""); }}
                />
    
                {mdError && (
                    <p className="text-xs text-red-500 font-medium">{mdError}</p>
                )}
    
                <button
                    onClick={handleMarkdownSubmit}
                    disabled={isUploading}
                    className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-all shadow-sm shadow-purple-100 disabled:opacity-50"
                >
                    <UploadCloud size={16} />
                    {isUploading ? "Speichern..." : "Markdown speichern"}
                </button>
                </div>
            </div>
            )}
        </div>
        </Modal>
    );
}

// ─── Shared document grid ────────────────────────────────────────────────────
 
interface DocumentGridProps {
  docs: { id: number; filename: string }[];
  onDelete: (id: number) => void;
  emptyIcon: React.ReactNode;
  emptyText: string;
  iconAccentClass: string;
  cardAccentClass: string;
}
 
function DocumentGrid({
  docs,
  onDelete,
  emptyIcon,
  emptyText,
  iconAccentClass,
  cardAccentClass,
}: DocumentGridProps) {
  if (docs.length === 0) {
    return (
      <div className="py-16 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-3xl text-slate-400 italic">
        {emptyIcon}
        <p className="text-sm">{emptyText}</p>
      </div>
    );
  }
 
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[320px] overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-slate-200">
      {docs.map((doc) => (
        <div
          key={doc.id}
          className={`group relative bg-slate-50 border border-slate-100 rounded-2xl p-4 hover:bg-white hover:shadow-lg transition-all ${cardAccentClass}`}
        >
          <button
            onClick={() => onDelete(doc.id)}
            className="absolute -top-2 -right-2 bg-white text-red-500 border border-red-100 rounded-full p-1.5 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
          >
            <Trash2 size={14} />
          </button>
          <div className="w-10 h-12 bg-white rounded-lg border border-slate-200 flex items-center justify-center mb-3 transition-all">
            <FileText size={20} className={`text-slate-400 transition-colors ${iconAccentClass}`} />
          </div>
          <p className="text-[11px] font-bold text-slate-700 truncate mb-1">{doc.filename}</p>
          <p className="text-[9px] text-slate-400 font-medium uppercase tracking-wider">
            Kürzlich hinzugefügt
          </p>
        </div>
      ))}
    </div>
  );
}