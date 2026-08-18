import React from "react";
import { MoreVertical, FileText } from "lucide-react";
import type { DocumentSummary } from "../types";
import { useAuth } from "../auth/AuthProvider";

interface DocumentRowProps {
  doc: DocumentSummary;
  onOpen: () => void;
  onMenuClick: (e: React.MouseEvent) => void;
}

const roleDot: Record<DocumentSummary["role"], string> = {
  OWNER: "bg-green-600",
  EDITOR: "bg-indigo-500",
  VIEWER: "bg-stone-400",
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export default function DocumentRow({
  doc,
  onOpen,
  onMenuClick,
}: DocumentRowProps): React.JSX.Element {
  const { user } = useAuth();

  let role = doc.role;
  return (
    <button
      onClick={onOpen}
      className="group grid w-full grid-cols-[1fr] items-center gap-2 rounded-lg border border-transparent px-3 py-3 text-left transition-colors hover:border-stone-200 hover:bg-stone-50 sm:grid-cols-[1fr_180px_90px_72px_32px]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <FileText size={17} className="shrink-0 text-stone-400" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-stone-900">
            {doc.title}
          </p>
          <p className="mt-0.5 truncate text-xs text-stone-500 sm:hidden">
            {doc.ownerEmail} · {formatDate(doc.updatedAt)}
          </p>
        </div>
      </div>

      <span
        className={`hidden truncate text-xs ${user?.email === doc.ownerEmail ? `text-black font-medium` : `text-stone-500`} sm:block`}
      >
        {user?.email === doc.ownerEmail ? `You` : doc?.ownerEmail}
      </span>
      <span
        className={`text-center py-1 max-w-12 text-white text-[10px] shrink-0 rounded-full ${roleDot[doc.role]}`}
        aria-hidden="true"
      >
        {doc.role.charAt(0).toUpperCase() + doc.role.slice(1).toLowerCase()}
      </span>
      <span className="hidden text-center text-xs text-stone-500 sm:block">
        {formatDate(doc.updatedAt)}
      </span>

      <span
        role="button"
        tabIndex={0}
        onClick={(e) => {
          e.stopPropagation();
          onMenuClick(e);
        }}
        className="hidden shrink-0 justify-self-end rounded-md p-1.5 text-stone-400 opacity-0 transition-opacity hover:bg-stone-200 hover:text-stone-700 group-hover:opacity-100 sm:flex"
        aria-label="Document options"
      >
        <MoreVertical size={16} />
      </span>
    </button>
  );
}
