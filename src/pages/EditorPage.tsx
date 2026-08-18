import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import Editor from "./Editor.tsx";
import { ArrowLeft } from "lucide-react";
import PresenceStack from "../components/PresenceStack";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { apiClient, ApiError } from "../lib/apiClient.ts";
import type { DocumentDetail } from "../types/index.ts";
import InviteDialog from "../components/InviteDialog.tsx";

function randomColor(): string {
  const colors = [
    "#e74c3c",
    "#3498db",
    "#2ecc71",
    "#f39c12",
    "#9b59b6",
    "#1abc9c",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

export default function EditorPage() {
  const navigate = useNavigate();
  const { roomId } = useParams<{ roomId: string }>();
  const { user } = useAuth();
  const [username] = useState<string>(user?.username || "Anonymous");
  const [color] = useState<string>(randomColor());
  const [doc, setDoc] = useState<DocumentDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [peers, setPeers] = useState<
    {
      name: string;
      email: string;
      color: string;
    }[]
  >([]);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setAccessToken(data.session?.access_token ?? null);
    });
  }, []);

  useEffect(() => {
    if (!roomId) return;

    apiClient
      .get<DocumentDetail>(`/api/documents/room/${roomId}`)
      .then(setDoc)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) {
          navigate("/", { replace: true });
        } else {
          setError("Something went wrong opening this document.");
        }
      });
  }, [roomId, navigate]);

  if (error) return <div style={{ padding: 40 }}>{error}</div>;
  if (!doc || !accessToken)
    return <div style={{ padding: 40 }}>Loading...</div>;

  const canInvite = doc.role === "OWNER" || doc.role === "EDITOR";

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center gap-4 border-b border-stone-100 px-4 py-3 sm:px-8">
        <button
          onClick={() => navigate("/")}
          className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100"
        >
          <ArrowLeft size={18} />
        </button>

        <span className="rounded-md bg-stone-100 px-3 py-1.5 text-sm font-medium text-stone-700">
          {doc.title}
        </span>

        <div className="flex flex-1 items-center justify-end gap-3">
          <PresenceStack peers={peers} />
          {canInvite && (
            <button
              onClick={() => setShareOpen(true)}
              className="rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              {canInvite ? "Share" : "Members"}
            </button>
          )}
          {/* <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-white">
            {(user?.email ?? "?").slice(0, 1).toUpperCase()}
          </div> */}
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
            <img
              src={user?.avatarUrl as string}
              alt="Profile"
              className="h-8 w-8 rounded-full object-cover"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 px-4 py-6 sm:px-0">
        <div className="flex-1">
          <Editor
            roomId={doc.roomId}
            username={username}
            email={user?.email ?? ""}
            color={color}
            readOnly={doc.role === "VIEWER"}
            accessToken={accessToken}
            onPeersChange={setPeers}
          />
        </div>
      </main>

      {shareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-stone-900">
                {canInvite ? "Share document" : "Document members"}
              </h3>
              <button
                onClick={() => setShareOpen(false)}
                className="text-sm text-stone-400 hover:text-stone-600"
              >
                Close
              </button>
            </div>
            <InviteDialog
              documentId={doc.id}
              currentUserRole={doc.role}
              onLeft={() => {
                setShareOpen(false);
                navigate("/", { replace: true });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
