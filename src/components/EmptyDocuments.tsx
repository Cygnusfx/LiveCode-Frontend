import React from "react";
import { FileText } from "lucide-react";

interface EmptyDocumentsProps {
  onCreate: () => void;
}

export default function EmptyDocuments({
  onCreate,
}: EmptyDocumentsProps): React.JSX.Element {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-stone-200 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-islight">
        <FileText size={20} className="text-stone-400" />
      </div>
      <p className="mt-4 text-sm font-medium text-stone-900">
        No documents yet
      </p>
      <p className="mt-1 max-w-xs text-sm text-stone-400">
        Create your first document to start writing — you can invite others to
        it once it exists.
      </p>
      <button
        onClick={onCreate}
        className="mt-5 rounded-xl border border-line px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-islight"
      >
        Create blank doc
      </button>
    </div>
  );
}
