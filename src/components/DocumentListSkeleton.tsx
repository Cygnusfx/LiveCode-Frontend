import React from "react";

export default function DocumentListSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-1 sm:px-3 md:px-0 " aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-4 md:px-3 py-3">
          {/* <span className="h-8 w-[3px] shrink-0 rounded-full bg-stone-100" /> */}
          <span className="h-4 w-4 shrink-0 rounded bg-card" />
          <span className="h-4 flex-1 max-w-[48%] animate-pulse rounded bg-card" />
          <span className="hidden h-4 w-[18%] shrink-0  animate-pulse rounded bg-card sm:block" />
          <span className="hidden h-4 w-[8%] shrink-0  animate-pulse rounded bg-card sm:block" />
          <span className="hidden h-4 w-[16%] shrink-0 animate-pulse rounded bg-card sm:block" />
        </div>
      ))}
    </div>
  );
}
