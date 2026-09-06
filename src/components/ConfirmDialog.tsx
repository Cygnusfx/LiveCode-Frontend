import React from "react";
import { AlertTriangle, LoaderCircle } from "lucide-react";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps): React.JSX.Element {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-card border border-line p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${danger ? "bg-red-50 text-red-600" : "bg-stone-100 text-stone-600"}`}
          >
            <AlertTriangle size={17} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-text">{title}</h3>
            <p className="mt-1 text-sm text-stone-400">{message}</p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-xl px-4 py-2 text-sm font-medium text-stone-400 hover:bg-card-hover"
          >
            Cancel
          </button>
          {loading ? (
            <div
              className={`rounded-xl w-34 py-2 flex items-center justify-center text-sm font-medium text-white ${danger ? `bg-secondary ${loading ? "hover:bg-none" : "hover:bg-hover-secondary"} ` : `bg-stone-900 ${loading ? "hover:bg-none" : "hover:bg-stone-700"}`}`}
            >
              <LoaderCircle className="w-5 h-5 animate-spin text-white" />
            </div>
          ) : (
            <button
              onClick={onConfirm}
              className={`rounded-xl w-34 py-2 text-sm font-medium text-white ${danger ? "bg-secondary hover:bg-hover-secondary" : "bg-stone-900 hover:bg-stone-700"}`}
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
