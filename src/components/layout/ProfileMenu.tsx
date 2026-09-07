import React, { useEffect, useRef, useState } from "react";
import { MoreVertical, Settings, LogOut, ChevronsUpDown } from "lucide-react";
import { useAuth } from "../../auth/AuthProvider";
import { useNavigate } from "react-router-dom";

export default function ProfileMenu(): React.JSX.Element {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const email = user?.email ?? "";
  const username = user?.username || email.split("@")[0] || "User";
  const initials = username.slice(0, 1).toUpperCase();

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer flex w-full items-center gap-3 rounded-2xl pl-2 pr-4 py-2 border border-line/80 hover:bg-islight"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
          {user?.avatarUrl ? (
            <img
              src={user?.avatarUrl as string}
              alt="Profile"
              className="h-8 w-8 rounded-full object-cover pointer-events-none"
            />
          ) : (
            <span className="text-xs font-semibold border border-white rounded-full h-8 w-8 flex items-center justify-center text-white">
              {(user?.email ?? "?").slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <span className="min-w-0 flex-1 truncate text-left text-sm text-text">
          {username}
        </span>
        <ChevronsUpDown size={16} className="shrink-0 text-stone-400" />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 mb-2 w-56 rounded-lg border border-line bg-islight px-1 py-1 shadow-lg">
          <div className="truncate px-2 pb-2 pt-1 text-[13px] text-stone-400">
            {email}
          </div>
          <div className="border-t border-line w-[98%] mx-auto mb-1" />
          <button
            onClick={() => navigate("/settings")}
            className="flex w-full items-center rounded-lg gap-2 px-3 py-2 text-sm text-text hover:bg-card-hover"
          >
            <Settings size={15} />
            Settings
          </button>
          <button
            onClick={signOut}
            className="flex w-full items-center rounded-lg gap-2 px-3 py-2 text-sm text-red-500 hover:bg-card-hover"
          >
            <LogOut size={15} />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
