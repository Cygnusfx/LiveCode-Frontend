import React from "react";

export default function DocumentListHeader(): React.JSX.Element {
  return (
    <div className="hidden grid-cols-[1fr_180px_90px_72px_32px] gap-2 px-3 pb-2 text-xs font-medium text-stone-400 sm:grid">
      <span>Title</span>
      <span>Owner</span>
      <span>Role</span>
      <span className="text-right">Last opened</span>
      <span />
    </div>
  );
}
