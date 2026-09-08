import React, { useEffect, useRef, useState } from "react";
import { AppUser } from "../types";

interface PresenceUser {
  name: string;
  email: string;
  color: string;
  avatarUrl?: string;
}

interface PresenceStackProps {
  peers: PresenceUser[];
  user: AppUser | null;
}

const MAX_VISIBLE = 3;

export default function PresenceStack({
  peers,
  user,
}: PresenceStackProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const [isMobile] = useState<boolean>(window.innerWidth < 640);
  const visible = peers.slice(0, isMobile ? 3 : MAX_VISIBLE);
  const overflow = peers.slice(isMobile ? 3 : MAX_VISIBLE);
  const [hoveredUser, setHoveredUser] = useState<PresenceUser | null>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative flex items-center">
      {visible.length > 1 && (
        <div className={`flex -space-x-2 bg-islight p-1 rounded-full`}>
          {visible
            .filter((p) => p.email !== user?.email)
            .map((p, i) => (
              <div
                onMouseEnter={() => setHoveredUser(p)}
                onMouseLeave={() => setHoveredUser(null)}
                key={i}
                style={{ borderColor: p.color }}
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 bg-stone-600"
              >
                {p.avatarUrl ? (
                  <img
                    src={p.avatarUrl}
                    alt=""
                    className="h-full w-full object-cover rounded-full"
                  />
                ) : (
                  <span
                    style={{ backgroundColor: p.color }}
                    className="flex h-6 w-6 shrink-0 cursor-default items-center justify-center rounded-full text-[10px] font-semibold text-white"
                  >
                    {p.email.slice(0, 1).toUpperCase()}
                  </span>
                )}

                {/* {p.username.slice(0, 1).toUpperCase()} */}
              </div>
            ))}
        </div>
      )}

      {hoveredUser && (
        <div
          style={{ zIndex: 50 }}
          className="absolute top-10 left-1/2 -translate-x-1/2 rounded-xl flex flex-col  border border-line bg-card px-4 py-2 text-sm text-text shadow-lg"
        >
          <span className="tex-sm font-semibold">{hoveredUser.name}</span>
          <span className="text-stone-400 text-xs">{hoveredUser.email}</span>
        </div>
      )}

      {overflow.length > 0 && (
        <button
          onClick={() => setOpen((o) => !o)}
          className="ml-1 flex h-7 items-center gap-0.5 rounded-full bg-islight cursor-pointer px-2 text-xs font-medium text-stone-400 hover:bg-islight-2"
        >
          +{overflow.length}
        </button>
      )}

      {open && overflow.length > 0 && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-line bg-card py-1 shadow-lg max-h-54 overflow-auto scrollbar-thumb-stone-600 scrollbar-thin">
          {overflow
            .filter((p) => p.email !== user?.email)
            .map((p, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3 py-2 text-sm"
              >
                {p.avatarUrl ? (
                  <img
                    style={{ borderColor: p.color }}
                    src={p.avatarUrl}
                    alt={p.name}
                    className={`h-7 w-7 shrink-0 rounded-full object-cover border-2`}
                  />
                ) : (
                  <span
                    style={{ backgroundColor: p.color }}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                  >
                    {p.name.slice(0, 1).toUpperCase()}
                  </span>
                )}

                <span className="truncate text-stone-400">{p.email}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
