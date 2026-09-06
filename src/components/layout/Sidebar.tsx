import React from "react";
import { NavLink } from "react-router-dom";
import { FileText, Plus, Users, X } from "lucide-react";
import ProfileMenu from "./ProfileMenu";
import logo from "../../assets/images/logo.png";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onCreateDocument: () => void;
}

const navLinkBase =
  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors";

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
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-isbackground transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex flex-row items-center justify-center gap-3">
            <img src={logo} alt="Logo" className="w-8 h-8" />
            <span className="text-base font-bold tracking-wider text-white">
              PARALLEL
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-text hover:bg-islight lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} color="white" />
          </button>
        </div>

        <div className="px-3">
          <button
            onClick={onCreateDocument}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-secondary px-3 py-3 text-sm font-medium text-text transition-colors hover:bg-hover-secondary"
          >
            <Plus size={16} color="white" />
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
                  ? "bg-islight-2 border border-line text-text"
                  : "text-text hover:bg-ishover border border-isbackground"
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
                  ? "bg-islight-2 border border-line text-text"
                  : "text-text hover:bg-ishover border border-isbackground"
              }`
            }
          >
            <Users size={17} />
            Shared with me
          </NavLink>
        </nav>

        <div className="px-2 py-2">
          <ProfileMenu />
        </div>
      </aside>
    </>
  );
}
