import React from "react";
import editCard from "../assets/images/EditCard.png";
import { LoaderCircle } from "lucide-react";

interface UpdateDialogProps {
  title: string | null;
  // message: string | null;
  inputValue: string;
  saving?: boolean;
  field: string;
  // confirmMessage: string | null;
  onSave: (value: string) => void;
  onCancel: () => void;
}

export default function UpdateDialog({
  title,
  // message,
  inputValue,
  saving,
  field,
  // confirmMessage,
  onSave,
  onCancel,
}: UpdateDialogProps): React.JSX.Element {
  const [fieldValue, setFieldValue] = React.useState(inputValue);
  const regex = /^[A-Za-z0-9_]{1,20}$/;
  const isValid = field === "username" ? regex.test(fieldValue) : true;
  //   const isValid = regex.test(fieldValue);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center flex-col bg-black/40">
      <div className="w-full max-w-sm sm:max-w-md h-100 rounded-2xl bg-card border border-line shadow-xl overflow-hidden">
        <div className="relative bg-yellow-50 h-[40%] w-full ">
          <img
            src={editCard}
            alt="Profile"
            className="absolute h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col p-6 sm:p-8">
          <div className=" mb-2">
            <h2 className="text-lg font-bold mb-2 text-white">{title}</h2>
          </div>
          <input
            value={fieldValue}
            onChange={(e) => setFieldValue(e.target.value)}
            className="w-full rounded-lg border bg-islight border-line px-3 py-2 text-sm outline-none text-white focus:border-stone-400"
          />
          <p className="mt-2 text-sm text-stone-400">
            {field === "username"
              ? "Up to 20 characters (letters, numbers or _)"
              : ""}
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              onClick={onCancel}
              className="rounded-lg px-4 py-2 text-sm font-medium text-stone-400 hover:bg-card-hover"
            >
              Cancel
            </button>
            <button
              disabled={
                fieldValue === inputValue || isValid === false || saving
              }
              onClick={() => onSave(fieldValue)}
              className={`rounded-lg px-4 py-1 text-sm font-medium text-white bg-islight-2 border border-line ${
                fieldValue !== inputValue && isValid !== false && !saving
                  ? "hover:bg-card-hover"
                  : ""
              }`}
            >
              {saving ? (
                <LoaderCircle className="w-5 h-5 animate-spin text-white" />
              ) : field === "username" ? (
                "Save"
              ) : (
                "Confirm"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
