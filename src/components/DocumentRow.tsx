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
  OWNER: "text-text",
  EDITOR: "text-indigo-400",
  VIEWER: "text-stone-400",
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
  const isMobile = window.innerWidth < 370;

  // let role = doc.role;
  return (
    <button
      onClick={onOpen}
      className="group grid w-full grid-cols-[1fr] items-center gap-2  border-b border-line sm:px-3 py-3 text-left transition-colors hover:bg-islight sm:grid-cols-[1fr_280px_90px_72px_32px]"
    >
      <div className="flex min-w-0 justify-between items-center gap-3">
        <div className="flex shrink-0 items-center gap-3">
          <FileText size={17} className="shrink-0 text-stone-400" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-text">
              {doc.title}
            </p>
            <div className="mt-0.5 truncate flex flex-row gap-1 text-xs text-stone-500 sm:hidden">
              <p>
                {isMobile
                  ? `${doc.ownerEmail.slice(0, 15)}...`
                  : doc.ownerEmail}
              </p>{" "}
              · <p>{formatDate(doc.updatedAt)}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:hidden">
          <div
            className={`block sm:hidden text-center py-1 w-12 text-white text-[10px] shrink-0 rounded-full ${roleDot[doc.role]}`}
            aria-hidden="true"
          >
            {doc.role.charAt(0).toUpperCase() + doc.role.slice(1).toLowerCase()}
          </div>
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onMenuClick(e);
            }}
            className="block shrink-0 justify-self-end rounded-md p-1.5 text-stone-400 sm:hidden"
            aria-label="Document options"
          >
            <MoreVertical size={16} />
          </span>
        </div>
      </div>

      <span
        className={`hidden truncate text-xs ${user?.email === doc.ownerEmail ? `text-text font-medium` : `text-stone-400`} sm:block`}
      >
        {user?.email === doc.ownerEmail ? `You` : doc?.ownerEmail}
      </span>
      <span
        className={`hidden sm:block py-1 max-w-12 text-[12px] shrink-0 ${roleDot[doc.role]}`}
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
        className="hidden shrink-0 justify-self-end rounded-md p-1.5 text-stone-400 opacity-0 transition-opacity hover:bg-card-hover hover:text-text group-hover:opacity-100 sm:flex"
        aria-label="Document options"
      >
        <MoreVertical size={16} />
      </span>
    </button>
  );
}
