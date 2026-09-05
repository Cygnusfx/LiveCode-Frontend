import React from "react";
import { WifiOff } from "lucide-react";
import type { ConnectionState } from "../pages/Editor";

interface ConnectionBannerProps {
  state: ConnectionState;
}

export default function ConnectionBanner({
  state,
}: ConnectionBannerProps): React.JSX.Element | null {
  if (state === "connected") return null;

  const messages: Partial<Record<ConnectionState, string>> = {
    connecting: "Connecting...",
    disconnected: "Connection lost — reconnecting...",
    "rejected-no-token": "Your session expired. Redirecting...",
    "rejected-unauthorized":
      "You no longer have access to this document. Redirecting...",
    "rejected-not-found": "This document couldn't be found. Redirecting...",
  };

  const isRejection = state.startsWith("rejected");

  return (
    <div
      className={`flex shrink-0 items-center justify-center gap-2 px-4 py-1.5 text-xs font-medium ${
        isRejection ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
      }`}
    >
      <WifiOff size={13} />
      {messages[state]}
    </div>
  );
}
