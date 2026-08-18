import React from "react";
import { NavLink } from "react-router-dom";
import { FileText, Plus, Users, X } from "lucide-react";
import { useAuth } from "../../auth/AuthProvider";
import ProfileMenu from "./ProfileMenu";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onCreateDocument: () => void;
}

const navLinkBase =
  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors";

export default function Sidebar({
  open,
  onClose,
  onCreateDocument,
}: SidebarProps): React.JSX.Element {

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-stone-200 bg-stone-50 transition-transform duration-200 md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <span className="text-base font-semibold tracking-tight text-stone-900">
            LiveCode
          </span>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-stone-500 hover:bg-stone-200 md:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-3">
          <button
            onClick={onCreateDocument}
            className="flex w-full items-center gap-2 rounded-lg bg-stone-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-700"
          >
            <Plus size={16} />
            New document
          </button>
        </div>

        <nav className="mt-6 flex flex-1 flex-col gap-1 px-3">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${navLinkBase} ${
                isActive
                  ? "bg-stone-200 text-stone-900"
                  : "text-stone-600 hover:bg-stone-100"
              }`
            }
          >
            <FileText size={17} />
            My documents
          </NavLink>
          <NavLink
            to="/shared"
            className={({ isActive }) =>
              `${navLinkBase} ${
                isActive
                  ? "bg-stone-200 text-stone-900"
                  : "text-stone-600 hover:bg-stone-100"
              }`
            }
          >
            <Users size={17} />
            Shared with me
          </NavLink>
        </nav>

        <div className="border-t border-stone-200 p-3">
          <ProfileMenu />
        </div>
      </aside>
    </>
  );
}
