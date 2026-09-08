import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "../lib/apiClient";
import { useAuth } from "../auth/AuthProvider";
import DashboardLayout from "../components/layout/DashboardLayout";
import DocumentRow from "../components/DocumentRow";
import DocumentListSkeleton from "../components/DocumentListSkeleton";
import EmptyDocuments from "../components/EmptyDocuments";
import DocumentMenu from "../components/DocumentMenu";
import InviteDialog from "../components/InviteDialog";
import { Plus } from "lucide-react";
import type { DocumentSummary } from "../types";
import DocumentListHeader from "../components/DocumentListHeader";
import Pagination from "../components/Pagination";
import ConfirmDialog from "../components/ConfirmDialog";
import createDoc from "../assets/images/createDoc.png";
import { useCreateDocument } from "../hook/useCreateDocument";

export default function DashboardPage(): React.JSX.Element {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { createDocument, creating } = useCreateDocument();

  const [documents, setDocuments] = useState<DocumentSummary[] | null>(null);
  // const [creating, setCreating] = useState(false);
  const [menuState, setMenuState] = useState<{
    doc: DocumentSummary;
    position: { top: number; left: number };
  } | null>(null);
  const [shareDialogDoc, setShareDialogDoc] = useState<DocumentSummary | null>(
    null,
  );
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmDeleteDoc, setConfirmDeleteDoc] =
    useState<DocumentSummary | null>(null);
  const [confirmLeaveDoc, setConfirmLeaveDoc] =
    useState<DocumentSummary | null>(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  const loadDocuments = () => {
    apiClient.get<DocumentSummary[]>("/api/documents").then(setDocuments);
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  // const handleCreate = async () => {
  //   setCreating(true);
  //   try {
  //     const doc = await apiClient.post<DocumentSummary & { roomId: string }>(
  //       "/api/documents",
  //       {
  //         title: "Untitled document",
  //       },
  //     );
  //     navigate(`/editor/${doc.roomId}`);
  //   } finally {
  //     setCreating(false);
  //   }
  // };

  const openMenu = (doc: DocumentSummary, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setMenuState({
      doc,
      position: { top: rect.bottom + 4, left: rect.right - 160 },
    });
  };

  // const handleDelete = async (doc: DocumentSummary) => {
  //   setMenuState(null);
  //   if (!confirm(`Delete "${doc.title}"? This can't be undone.`)) return;
  //   await apiClient.delete(`/api/documents/${doc.id}`);
  //   setDocuments((prev) => prev?.filter((d) => d.id !== doc.id) ?? null);
  // };

  const requestDelete = (doc: DocumentSummary) => {
    setMenuState(null);
    setConfirmDeleteDoc(doc);
  };

  const confirmDelete = async () => {
    if (!confirmDeleteDoc) return;
    const doc = confirmDeleteDoc;
    setConfirmDeleteDoc(null);
    await apiClient.delete(`/api/documents/${doc.id}`);
    setDocuments((prev) => prev?.filter((d) => d.id !== doc.id) ?? null);
  };

  const requestLeave = (doc: DocumentSummary) => {
    setMenuState(null);
    setConfirmLeaveDoc(doc);
  };

  const confirmLeave = async () => {
    if (!confirmLeaveDoc) return;
    const doc = confirmLeaveDoc;
    setConfirmLeaveDoc(null);
    await apiClient.delete(`/api/documents/${doc.id}/members/${user?.id}`);
    setDocuments((prev) => prev?.filter((d) => d.id !== doc.id) ?? null);
  };

  const startRename = (doc: DocumentSummary) => {
    setMenuState(null);
    setRenamingId(doc.id);
    setRenameValue(doc.title);
  };

  const submitRename = async (doc: DocumentSummary) => {
    const title = renameValue.trim();
    setRenamingId(null);
    if (!title || title === doc.title) return;
    const updated = await apiClient.patch<DocumentSummary>(
      `/api/documents/${doc.id}`,
      { title },
    );
    setDocuments(
      (prev) =>
        prev?.map((d) =>
          d.id === doc.id ? { ...d, title: updated.title } : d,
        ) ?? null,
    );
  };

  const firstName = user?.username ?? "there";

  const filtered = (documents ?? []).filter((d) =>
    d.title.toLowerCase().includes(search.toLowerCase()),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <DashboardLayout onCreateDocument={createDocument}>
      <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-4xl">
        Hey {firstName}, welcome back!
      </h1>

      <button
        onClick={createDocument}
        disabled={creating}
        className="relative mt-6 flex w-full items-center overflow-hidden gap-3 rounded-xl bg-[#331522] px-5 py-8 text-left transition-colors hover:opacity-90 disabled:opacity-60 sm:w-auto sm:min-w-65"
      >
        <img
          src={createDoc}
          alt="Create document"
          className="absolute left-0 object-contain shrink-0 pointer-events-none"
        />
        <span className="flex h-9 w-14 shrink-0 items-center justify-center rounded-full bg-white text-black z-10">
          <Plus size={18} />
        </span>
        <span className="text-sm font-medium text-text z-10">
          {creating ? "Creating..." : "Create blank document"}
        </span>
      </button>

      <div className="mt-10 mb-3 flex items-center justify-between gap-4">
        <h2 className="text-sm font-medium text-stone-400">
          Your recent documents
        </h2>
        <input
          type="text"
          placeholder="Search documents..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-48 rounded-full border border-line px-4 py-2 text-sm outline-none text-text placeholder:text-stone-400 focus:border-stone-400 sm:w-84"
        />
      </div>

      <DocumentListHeader />

      {documents === null && <DocumentListSkeleton />}

      {documents !== null && documents.length === 0 && (
        <EmptyDocuments onCreate={createDocument} />
      )}

      {documents !== null && documents.length > 0 && filtered.length > 0 && (
        <>
          <div className="divide-y divide-stone-100">
            {pageItems.map((doc) =>
              renamingId === doc.id ? (
                <div key={doc.id} className="flex items-center gap-4 px-3 py-3">
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onBlur={() => submitRename(doc)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") submitRename(doc);
                      if (e.key === "Escape") setRenamingId(null);
                    }}
                    className="w-full rounded-md px-4 py-2 text-text text-sm outline-none focus:bg-islight-2 border border-line"
                  />
                </div>
              ) : (
                <DocumentRow
                  key={doc.id}
                  doc={doc}
                  onOpen={() => navigate(`/editor/${doc.roomId}`)}
                  onMenuClick={(e) => openMenu(doc, e)}
                />
              ),
            )}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {menuState && (
        <DocumentMenu
          role={menuState.doc.role}
          position={menuState.position}
          onClose={() => setMenuState(null)}
          onRename={() => startRename(menuState.doc)}
          onShare={() => {
            setShareDialogDoc(menuState.doc);
            setMenuState(null);
          }}
          onDelete={() => requestDelete(menuState.doc)}
          onLeave={() => requestLeave(menuState.doc)}
        />
      )}

      {confirmDeleteDoc && (
        <ConfirmDialog
          title="Delete document?"
          message={`"${confirmDeleteDoc.title}" will be permanently deleted. This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setConfirmDeleteDoc(null)}
        />
      )}

      {confirmLeaveDoc && (
        <ConfirmDialog
          title="Leave document?"
          message={`You'll lose access to "${confirmLeaveDoc.title}" and will need to be re-invited to open it again.`}
          confirmLabel="Leave"
          onConfirm={confirmLeave}
          onCancel={() => setConfirmLeaveDoc(null)}
        />
      )}

      {shareDialogDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-lg rounded-xl bg-card border border-line p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-text">
                {shareDialogDoc.role === "OWNER" ||
                shareDialogDoc.role === "EDITOR"
                  ? "Share document"
                  : "Document members"}
              </h3>
              <button
                onClick={() => setShareDialogDoc(null)}
                className="text-sm text-stone-400 hover:text-stone-600"
              >
                Close
              </button>
            </div>
            <InviteDialog
              documentId={shareDialogDoc.id}
              currentUserRole={shareDialogDoc.role}
              onLeft={() => {
                setShareDialogDoc(null);
                setDocuments(
                  (prev) =>
                    prev?.filter((d) => d.id !== shareDialogDoc.id) ?? null,
                );
              }}
            />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
