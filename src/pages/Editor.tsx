import React, { useEffect, useRef, useState } from "react";
import Quill from "quill";
import QuillCursors from "quill-cursors";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { QuillBinding } from "y-quill";

Quill.register("modules/cursors", QuillCursors);

const WS_URL = "ws://localhost:4000";

interface UserInfo {
  name: string;
  color: string;
  email: string;
}

interface EditorProps {
  roomId: string;
  username: string;
  email: string;
  color: string;
  readOnly?: boolean;
  accessToken: string;
  onPeersChange?: (peers: UserInfo[]) => void;
}

export default function Editor({
  roomId,
  username,
  email,
  color,
  readOnly = false,
  accessToken,
  onPeersChange,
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
              ["bold", "italic", "underline", "strike"],
              [{ list: "ordered" }, { list: "bullet" }],
              ["clean"],
            ],
        history: {
          userOnly: true,
        },
      },
      placeholder: readOnly ? "" : "Start typing...",
    });

    const binding = new QuillBinding(ytext, quill, provider.awareness);

    provider.awareness.setLocalStateField("user", {
      name: username,
      email,
      color,
    } satisfies UserInfo);

    const handleStatus = ({ status }: { status: string }): void =>
      setConnected(status === "connected");
    provider.on("status", handleStatus);

    const handleAwarenessChange = (): void => {
      const states = Array.from(
        provider.awareness.getStates().values(),
      ) as Array<{ user?: UserInfo }>;
      const users = states
        .map((s) => s.user)
        .filter((u): u is UserInfo => Boolean(u));
      onPeersChange?.(users);
    };
    provider.awareness.on("change", handleAwarenessChange);
    handleAwarenessChange();

    return () => {
      binding.destroy();
      provider.awareness.off("change", handleAwarenessChange);
      provider.off("status", handleStatus);
      provider.destroy();
      ydoc.destroy();
    };
  }, [roomId, username, email, color, readOnly, accessToken, onPeersChange]);

  return <div id="quill-editor-container" ref={editorContainerRef} />;
}
