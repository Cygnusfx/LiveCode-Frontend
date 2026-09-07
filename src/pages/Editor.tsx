import React, { useEffect, useRef, useState } from "react";
import Quill from "quill";
import QuillCursors from "quill-cursors";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { QuillBinding } from "y-quill";

Quill.register("modules/cursors", QuillCursors);

const WS_URL = import.meta.env.VITE_WS_URL;

interface UserInfo {
  name: string;
  color: string;
  email: string;
  avatarUrl?: string;
}

interface AwarenessState {
  user?: UserInfo;
}

export type ConnectionState =
  | "connecting"
  | "connected"
  | "disconnected"
  | "rejected-no-token"
  | "rejected-unauthorized"
  | "rejected-not-found";

interface EditorProps {
  roomId: string;
  username: string;
  avatarUrl: string;
  email: string;
  color: string;
  readOnly?: boolean;
  accessToken: string;
  onPeersChange?: (peers: UserInfo[]) => void;
  onConnectionStateChange?: (state: ConnectionState) => void;
}

const DEFAULT_COLORS = [
  "",
  "#000000",
  "#e60000",
  "#ff9900",
  "#ffff00",
  "#008a00",
  "#0066cc",
  "#9933ff",
  "#ffffff",
  "#facccc",
  "#ffebcc",
  "#ffffcc",
  "#cce8cc",
  "#cce0f5",
  "#ebd6ff",
  "#bbbbbb",
  "#f06666",
  "#ffc266",
  "#ffff66",
  "#66b966",
  "#66a3e0",
  "#c285ff",
  "#888888",
  "#a10000",
  "#b26b00",
  "#b2b200",
  "#006100",
  "#0047b2",
  "#6b24b2",
  "#444444",
  "#5c0000",
  "#663d00",
  "#666600",
  "#003700",
  "#002966",
  "#3d1466",
];

export default function Editor({
  roomId,
  username,
  avatarUrl,
  email,
  color,
  readOnly = false,
  accessToken,
  onPeersChange,
  onConnectionStateChange,
}: EditorProps): React.JSX.Element {
  const editorContainerRef = useRef<HTMLDivElement | null>(null);
  const [, setConnected] = useState<boolean>(false);

  useEffect(() => {
    if (!editorContainerRef.current) return;

    editorContainerRef.current.innerHTML = "";

    const ydoc = new Y.Doc();

    const provider = new WebsocketProvider(WS_URL, roomId, ydoc, {
      params: { token: accessToken },
    });

    const ytext = ydoc.getText("quill");

    const quill = new Quill(editorContainerRef.current, {
      theme: "snow",
      readOnly,
      modules: {
        cursors: true,
        toolbar: readOnly
          ? false
          : [
              [{ header: [1, 2, 3, false] }],
              ["bold", "italic", "underline", "strike"],
              [{ color: DEFAULT_COLORS }, { background: DEFAULT_COLORS }],
              [{ align: [] }],
              ["blockquote", "code-block"],
              [{ list: "ordered" }, { list: "bullet" }, { list: "check" }],
              [{ indent: "-1" }, { indent: "+1" }],
              ["link", "image", "video"],
              ["clean"],
            ],
        history: {
          userOnly: true,
        },
      },
      placeholder: readOnly ? "" : "Start typing...",
    });

    const toolbarEl = editorContainerRef.current
      .previousElementSibling as HTMLElement | null;
    const editorEl =
      editorContainerRef.current.querySelector<HTMLElement>(".ql-editor");

    if (toolbarEl?.classList.contains("ql-toolbar")) {
      toolbarEl.style.flexShrink = "0";
    }
    if (editorEl) {
      editorEl.style.flex = "1";
      editorEl.style.overflowY = "auto";
      editorEl.style.minHeight = "0";
    }

    const binding = new QuillBinding(ytext, quill, provider.awareness);

    provider.awareness.setLocalStateField("user", {
      name: username,
      email,
      color,
      avatarUrl,
    } satisfies UserInfo);

    const reportState = (state: ConnectionState) => {
      setConnected(state === "connected");
      onConnectionStateChange?.(state);
    };

    const handleStatus = ({ status }: { status: string }): void => {
      reportState(status === "connected" ? "connected" : "connecting");
    };
    provider.on("status", handleStatus);

    const handleAwarenessChange = (): void => {
      const statesMap = provider.awareness.getStates() as Map<
        number,
        AwarenessState
      >;
      const states = Array.from(statesMap.values());

      const allUsers = states
        .map((s) => s.user)
        .filter((u): u is UserInfo => Boolean(u));
      const seen = new Set<string>();
      const uniqueUsers = allUsers.filter((u) => {
        if (seen.has(u.email)) return false;
        seen.add(u.email);
        return true;
      });

      onPeersChange?.(uniqueUsers);

      setTimeout(() => {
        const cursorsModule = quill.getModule("cursors") as {
          removeCursor: (id: string) => void;
        };

        const emailToClientIds = new Map<number, string>();
        statesMap.forEach((state, clientId) => {
          if (state.user?.email)
            emailToClientIds.set(clientId, state.user.email);
        });

        const seenForCursors = new Set<string>();
        const ownClientId = provider.awareness.clientID;

        emailToClientIds.forEach((email, clientId) => {
          if (clientId === ownClientId) {
            seenForCursors.add(email);
            return;
          }
          if (seenForCursors.has(email)) {
            cursorsModule.removeCursor(clientId.toString());
          } else {
            seenForCursors.add(email);
          }
        });
      }, 0);
    };

    const handleClose = (event: CloseEvent): void => {
      switch (event.code) {
        case 4001:
          reportState("rejected-no-token");
          break;
        case 4003:
          reportState("rejected-unauthorized");
          break;
        case 4004:
          reportState("rejected-not-found");
          break;
        default:
          reportState("disconnected");
      }
    };
    provider.ws?.addEventListener("close", handleClose);

    provider.awareness.on("change", handleAwarenessChange);
    handleAwarenessChange();

    return () => {
      binding.destroy();
      provider.awareness.off("change", handleAwarenessChange);
      provider.off("status", handleStatus);
      provider.ws?.removeEventListener("close", handleClose);
      provider.destroy();
      ydoc.destroy();
    };
  }, [
    roomId,
    username,
    email,
    color,
    readOnly,
    accessToken,
    avatarUrl,
    onPeersChange,
    onConnectionStateChange,
  ]);

  return (
    <div
      id="quill-editor-container"
      ref={editorContainerRef}
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: 0,
        overflow: "visible",
      }}
    />
  );
}
