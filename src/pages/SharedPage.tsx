import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "../lib/apiClient";
import DashboardLayout from "../components/layout/DashboardLayout";
import DocumentRow from "../components/DocumentRow";
import DocumentListHeader from "../components/DocumentListHeader";
import DocumentListSkeleton from "../components/DocumentListSkeleton";
import Pagination from "../components/Pagination";
import DocumentMenu from "../components/DocumentMenu";
import ConfirmDialog from "../components/ConfirmDialog";
import InviteDialog from "../components/InviteDialog";
import type { DocumentSummary } from "../types";
import { useCreateDocument } from "../hook/useCreateDocument";

export default function SharedPage(): React.JSX.Element {
  const navigate = useNavigate();
  const { createDocument } = useCreateDocument();
  const [documents, setDocuments] = useState<DocumentSummary[] | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  const [menuState, setMenuState] = useState<{
    doc: DocumentSummary;
    position: { top: number; left: number };
  } | null>(null);
  const [shareDialogDoc, setShareDialogDoc] = useState<DocumentSummary | null>(
    null,
  );
  const [confirmLeaveDoc, setConfirmLeaveDoc] =
    useState<DocumentSummary | null>(null);

  useEffect(() => {
    apiClient
      .get<DocumentSummary[]>("/api/documents/shared")
      .then(setDocuments);
  }, []);

  const openMenu = (doc: DocumentSummary, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setMenuState({
      doc,
      position: { top: rect.bottom + 4, left: rect.right - 160 },
    });
  };

  // const requestDelete = (doc: DocumentSummary) => {
  //   setMenuState(null);
  //   setConfirmDeleteDoc(doc);
  // };

  // const confirmDelete = async () => {
  //   if (!confirmDeleteDoc) return;
  //   const doc = confirmDeleteDoc;
  //   setConfirmDeleteDoc(null);
  //   await apiClient.delete(`/api/documents/${doc.id}`);
  //   setDocuments((prev) => prev?.filter((d) => d.id !== doc.id) ?? null);
  // };

  const requestLeave = (doc: DocumentSummary) => {
    setMenuState(null);
    setConfirmLeaveDoc(doc);
  };

  const confirmLeave = async () => {
    if (!confirmLeaveDoc) return;
    const doc = confirmLeaveDoc;
    setConfirmLeaveDoc(null);
    const { data } = await import("../lib/supabaseClient").then((m) =>
      m.supabase.auth.getUser(),
    );
    await apiClient.delete(`/api/documents/${doc.id}/members/${data.user?.id}`);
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

  const filtered = (documents ?? []).filter((d) =>
    d.title.toLowerCase().includes(search.toLowerCase()),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <DashboardLayout onCreateDocument={createDocument}>
      <h1 className="text-2xl font-semibold tracking-tight text-text">
        Shared with me
      </h1>

      <div className="mt-8 mb-3 flex items-center justify-between gap-4">
        <h2 className="text-sm font-medium text-stone-400">
          Documents others shared with you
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

      {documents === null && <DocumentListSkeleton />}

      {documents !== null && documents.length === 0 && (
        <p className="rounded-xl border border-dashed border-stone-200 px-6 py-14 text-center text-sm text-stone-500">
          No one has shared a document with you yet.
        </p>
      )}

      {documents !== null && documents.length > 0 && (
        <>
          <DocumentListHeader />
          {/* <div className="divide-y divide-stone-100">
            {pageItems.map((doc) => (
              <DocumentRow
                key={doc.id}
                doc={doc}
                onOpen={() => navigate(`/editor/${doc.roomId}`)}
                onMenuClick={(e) => openMenu(doc, e)}
              />
            ))}
          </div> */}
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
          onDelete={() => {}}
          onLeave={() => requestLeave(menuState.doc)}
        />
      )}

      {/* {confirmDeleteDoc && (
        <ConfirmDialog
          title="Delete document?"
          message={`"${confirmDeleteDoc.title}" will be permanently deleted. This can't be undone.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setConfirmDeleteDoc(null)}
        />
      )} */}

      {confirmLeaveDoc && (
        <ConfirmDialog
          title="Leave document?"
          message={`You'll lose access to "${confirmLeaveDoc.title}".`}
          confirmLabel="Leave"
          onConfirm={confirmLeave}
          onCancel={() => setConfirmLeaveDoc(null)}
        />
      )}

      {shareDialogDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-lg rounded-xl bg-card border border-line p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text">
                {shareDialogDoc.role === "EDITOR"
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
