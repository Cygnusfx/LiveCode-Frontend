import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import Editor, { ConnectionState } from "./Editor.tsx";
import { ArrowLeft } from "lucide-react";
import PresenceStack from "../components/PresenceStack";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { apiClient, ApiError, downloadFile } from "../lib/apiClient.ts";
import type { DocumentDetail, DocumentSummary } from "../types/index.ts";
import InviteDialog from "../components/InviteDialog.tsx";
import backgroundFrame from "../assets/images/frame.png";
import ConnectionBanner from "../components/ConnectionBanner.tsx";
import Loader from "../components/Loader.tsx";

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
  const [renameValue, setRenameValue] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("connecting");
  const [peers, setPeers] = useState<
    {
      name: string;
      email: string;
      color: string;
      avatarUrl?: string;
    }[]
  >([]);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setAccessToken(data.session?.access_token ?? null);
    });
  }, []);

  const submitRename = async (doc: DocumentSummary) => {
    const title = renameValue.trim();
    setIsRenaming(false);
    if (!title || title === doc.title) return;
    const updated = await apiClient.patch<DocumentSummary>(
      `/api/documents/${doc.id}`,
      { title },
    );
  };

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

  useEffect(() => {
    if (
      connectionState === "rejected-unauthorized" ||
      connectionState === "rejected-not-found"
    ) {
      navigate("/", { replace: true });
    }
  }, [connectionState, navigate]);

  if (error) return <div style={{ padding: 40 }}>{error}</div>;
  if (!doc || !accessToken) return <Loader />;

  const canInvite = doc.role === "OWNER" || doc.role === "EDITOR";

  return (
    <div className="relative flex h-screen flex-col bg-isbackground overflow-hidden">
      <img
        className="absolute h-screen w-full object-cover z-0 pointer-events-none"
        src={backgroundFrame}
        alt="background frame"
      />
      <header className="flex shrink-0 items-center rounded-full mx-4 gap-2 border mt-4 border-line px-4 py-3 sm:px-4 z-10">
        <ConnectionBanner state={connectionState} />
        <button
          onClick={() => navigate("/")}
          className="rounded-md p-1.5 text-stone-600 hover:bg-islight"
        >
          <ArrowLeft size={18} color="#C8C1B7" />
        </button>

        <div className="">
          {isRenaming && canInvite ? (
            <input
              autoFocus
              value={renameValue}
              placeholder={doc.title}
              onChange={(e) => setRenameValue(e.target.value)}
              onBlur={() => {
                submitRename(doc);
                setIsRenaming(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  submitRename(doc);
                  setIsRenaming(false);
                }
                if (e.key === "Escape") {
                  setIsRenaming(false);
                }
              }}
              className="rounded-md px-2 py-2 text-text text-sm outline-none bg-islight focus:bg-islight"
            />
          ) : (
            <div
              onClick={() => {
                setIsRenaming(true);
                setRenameValue(doc.title);
              }}
              className=" rounded-md px-2 py-2 text-sm font-semibold bg-islight text-text"
            >
              {renameValue ? renameValue : doc.title}
            </div>
          )}
        </div>

        {!canInvite && (
          <span className="text-sm rounded-full bg-islight py-2 px-4 text-stone-400">
            View only
          </span>
        )}

        <div className="flex flex-1 items-center justify-end gap-3">
          <PresenceStack peers={peers} user={user} />
          {canInvite && (
            <button
              onClick={() => setShareOpen(true)}
              className="rounded-full bg-stone-800 border border-line px-4 py-1.5 text-sm font-medium text-white hover:bg-stone-900"
            >
              {canInvite ? "Share" : "Members"}
            </button>
          )}
          {/* <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-white">
            {(user?.email ?? "?").slice(0, 1).toUpperCase()}
          </div> */}

          <button
            onClick={() =>
              downloadFile(
                `/api/documents/${doc.id}/export`,
                `${doc.title}.docx`,
              )
            }
            className="rounded-full bg-[#278cff] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#2276d6]"
          >
            Export
          </button>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt="Profile"
                className="h-8 w-8 rounded-full object-cover border border-line"
              />
            ) : (
              <span className="text-xs font-semibold border border-white rounded-full h-8 w-8 flex items-center justify-center text-white">
                {(user?.email ?? "?").slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 min-h-0  px-4 py-6 sm:px-0">
        <div className="flex flex-1 min-h-0 flex-col ">
          <Editor
            roomId={doc.roomId}
            username={username}
            avatarUrl={user?.avatarUrl ?? ""}
            email={user?.email ?? ""}
            color={color}
            readOnly={doc.role === "VIEWER"}
            accessToken={accessToken}
            onPeersChange={setPeers}
            onConnectionStateChange={setConnectionState}
          />
        </div>
      </main>

      {shareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-lg rounded-xl bg-card p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text">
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
