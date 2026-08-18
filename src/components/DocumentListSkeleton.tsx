import React from "react";

export default function DocumentListSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-1" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-4 px-3 py-3">
          <span className="h-8 w-[3px] shrink-0 rounded-full bg-stone-100" />
          <span className="h-4 w-4 shrink-0 rounded bg-stone-100" />
          <span className="h-4 flex-1 max-w-[40%] animate-pulse rounded bg-stone-100" />
          <span className="hidden h-4 w-14 shrink-0 animate-pulse rounded bg-stone-100 sm:block" />
          <span className="hidden h-4 w-16 shrink-0 animate-pulse rounded bg-stone-100 sm:block" />
        </div>
      ))}
    </div>
  );
}
