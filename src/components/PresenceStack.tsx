import React, { useEffect, useRef, useState } from "react";

interface PresenceUser {
  name: string;
  email: string;
  color: string;
}

interface PresenceStackProps {
  peers: PresenceUser[];
}

const MAX_VISIBLE = 5;

export default function PresenceStack({
  peers,
}: PresenceStackProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const visible = peers.slice(0, MAX_VISIBLE);
  const overflow = peers.slice(MAX_VISIBLE);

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
      <div className="flex -space-x-2">
        {visible.map((p, i) => (
          <div
            key={i}
            title={p.email}
            style={{ backgroundColor: p.color }}
            className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-semibold text-white"
          >
            {p.name.slice(0, 1).toUpperCase()}
          </div>
        ))}
      </div>

      {overflow.length > 0 && (
        <button
          onClick={() => setOpen((o) => !o)}
          className="ml-1 flex h-7 items-center gap-0.5 rounded-full bg-stone-100 px-2 text-xs font-medium text-stone-600 hover:bg-stone-200"
        >
          +{overflow.length}
        </button>
      )}

      {open && overflow.length > 0 && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-stone-200 bg-white py-1 shadow-lg">
          {overflow.map((p, i) => (
            <div key={i} className="flex items-center gap-2 px-3 py-2 text-sm">
              <span
                style={{ backgroundColor: p.color }}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
              >
                {p.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="truncate text-stone-700">{p.email}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
