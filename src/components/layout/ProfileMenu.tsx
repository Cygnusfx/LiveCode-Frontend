import React, { useEffect, useRef, useState } from "react";
import { MoreVertical, Settings, LogOut } from "lucide-react";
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
        className="flex w-full items-center gap-3 rounded-lg px-2 py-2 hover:bg-stone-100"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
          <img
            src={user?.avatarUrl as string}
            alt="Profile"
            className="h-8 w-8 rounded-full object-cover"
          />
        </div>
        <span className="min-w-0 flex-1 truncate text-left text-sm text-stone-700">
          {username}
        </span>
        <MoreVertical size={16} className="shrink-0 text-stone-400" />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 mb-2 w-56 rounded-lg border border-stone-200 bg-white py-1 shadow-lg">
          <div className="truncate border-b border-stone-100 px-3 py-2 text-xs text-stone-500">
            {email}
          </div>
          <button
            onClick={() => navigate("/settings")}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-stone-700 hover:bg-stone-50"
          >
            <Settings size={15} />
            Settings
          </button>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut size={15} />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
