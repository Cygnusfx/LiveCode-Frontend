import React, { useEffect, useRef } from "react";
import { Pencil, Share2, Trash2, LogOut } from "lucide-react";
import type { DocumentRole } from "../types";

interface DocumentMenuProps {
  role: DocumentRole;
  position: { top: number; left: number };
  onClose: () => void;
  onRename: () => void;
  onShare: () => void;
  onDelete: () => void;
  onLeave: () => void; // ← new
}

export default function DocumentMenu({
  role,
  position,
  onClose,
  onRename,
  onShare,
  onDelete,
  onLeave,
}: DocumentMenuProps): React.JSX.Element {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  const canManage = role === "OWNER" || role === "EDITOR";
  const isOwner = role === "OWNER";

  return (
    <div
      ref={ref}
      style={{ top: position.top, left: position.left }}
      className="fixed z-50 w-40 rounded-lg border border-line bg-card py-1 px-1 shadow-lg"
    >
      {canManage && (
        <>
          <button
            onClick={onRename}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-text hover:bg-card-hover rounded-lg"
          >
            <Pencil size={15} />
            Rename
          </button>
          <button
            onClick={onShare}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-text hover:bg-card-hover rounded-lg"
          >
            <Share2 size={15} />
            Share
          </button>
        </>
      )}

      {!canManage && (
        <button
          onClick={onShare}
          className="flex w-full items-center gap-2 px-3 py-2 text-sm text-text hover:bg-card-hover rounded-lg"
        >
          <Share2 size={15} />
          Members
        </button>
      )}

      {isOwner && (
        <button
          onClick={onDelete}
          className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-card-hover rounded-lg"
        >
          <Trash2 size={15} />
          Delete
        </button>
      )}

      {!isOwner && (
        <button
          onClick={onLeave}
          className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-card-hover rounded-lg"
        >
          <LogOut size={15} />
          Leave
        </button>
      )}
    </div>
  );
}
