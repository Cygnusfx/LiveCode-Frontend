import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import Editor, { ConnectionState } from "./Editor.tsx";
import {
  ArrowLeft,
  EllipsisVertical,
  FileDown,
  LoaderCircle,
  Send,
} from "lucide-react";
import PresenceStack from "../components/PresenceStack";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { apiClient, ApiError, downloadFile } from "../lib/apiClient.ts";
import type { DocumentDetail, DocumentSummary } from "../types/index.ts";
import InviteDialog from "../components/InviteDialog.tsx";
import backgroundFrame from "../assets/images/EditorFrame-2.png";
import ConnectionBanner from "../components/ConnectionBanner.tsx";
import Loader from "../components/Loader.tsx";

// function randomColor(): string {
//   const colors = [
//     "#e74c3c",
//     "#3498db",
//     "#2ecc71",
//     "#f39c12",
//     "#9b59b6",
//     "#1abc9c",
//   ];
//   return colors[Math.floor(Math.random() * colors.length)];
// }
function randomColor(): string {
  return `#${Math.floor(Math.random() * 16777215)
    .toString(16)
    .padStart(6, "0")}`;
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
  const [exporting, setExporting] = useState(false);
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
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setAccessToken(data.session?.access_token ?? null);
    });
  }, []);

  const submitRename = async (doc: DocumentSummary) => {
    const title = renameValue.trim();
    setIsRenaming(false);
    if (!title || title === doc.title) return;
    await apiClient.patch<DocumentSummary>(`/api/documents/${doc.id}`, {
      title,
    });
  };

  const handleExport = async (doc: DocumentDetail) => {
    setExporting(true);
    try {
      await downloadFile(
        `/api/documents/${doc.id}/export`,
        `${doc.title}.docx`,
      );
    } catch {
      // optional: surface an error toast/message here if you want feedback on failure
    } finally {
      setExporting(false);
    }
  };

  const userColor = peers.find((p) => p.email === user?.email)?.color ?? color;

  useEffect(() => {
    if (!roomId) return;

    apiClient
      .get<DocumentDetail>(`/api/documents/room/${roomId}`)
      .then(setDoc)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) {
          navigate("/workspace", { replace: true });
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
      navigate("/workspace", { replace: true });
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
      <header className="flex shrink-0 items-center rounded-full mx-2 md:mx-4 gap-2 border mt-4 border-line px-2 py-2 md:px-4 z-10">
        <ConnectionBanner state={connectionState} />
        <button
          onClick={() => navigate("/workspace")}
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
              className="rounded-md px-2 py-2 text-text text-xs md:text-sm max-w-16 sm:max-w-24 outline-none bg-islight focus:bg-islight"
            />
          ) : (
            <div
              onClick={() => {
                setIsRenaming(true);
                setRenameValue(doc.title);
              }}
              className=" rounded-md px-2 py-2 text-xs md:text-sm font-semibold bg-islight text-text"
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

        <div className="flex flex-1 items-center justify-end gap-1.5 z-30">
          <PresenceStack peers={peers} user={user} />
          {canInvite && (
            <button
              onClick={() => setShareOpen(true)}
              className="hidden sm:block rounded-full bg-stone-800 border border-line px-4 py-1.5 text-xs sm:text-sm font-medium text-white hover:bg-stone-900"
            >
              {canInvite ? "Share" : "Members"}
            </button>
          )}
          {/* <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-white">
            {(user?.email ?? "?").slice(0, 1).toUpperCase()}
          </div> */}

          <button
            onClick={() => handleExport(doc)}
            disabled={exporting}
            className={`hidden sm:block rounded-full bg-[#278cff] px-4 py-1.5 text-xs sm:text-sm font-medium text-white ${exporting ? "" : "hover:bg-[#2276d6]"}`}
          >
            {exporting ? (
              <div className="flex items-center gap-2">
                <LoaderCircle size={14} className="animate-spin" />
                Exporting...
              </div>
            ) : (
              "Export"
            )}
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            // onBlur={() => setIsOpen(false)}
            className="block rounded-full bg-stone-800 border border-line p-2 text-xs sm:text-sm font-medium text-white hover:bg-stone-900 sm:hidden"
          >
            <EllipsisVertical size={18} color="#C8C1B7" />
          </button>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
            {user?.avatarUrl ? (
              <img
                style={{ borderColor: userColor }}
                src={user?.avatarUrl}
                alt="Profile"
                className="h-8 w-8 border-2 rounded-full object-cover"
              />
            ) : (
              <span style={{ borderColor: userColor }} className="text-xs font-semibold border-2 rounded-full h-8 w-8 flex items-center justify-center text-white">
                {(user?.email ?? "?").slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
        </div>
      </header>
      {isOpen && (
        <div className="absolute right-4 top-16 min-w-44 z-50 flex flex-col gap-1 rounded-xl bg-card border border-line p-2 shadow-lg">
          {canInvite && (
            <button
              onClick={() => {
                setShareOpen(true);
                setIsOpen(false);
              }}
              className="rounded-xl flex flex-row items-center justify-center gap-2 bg-stone-800 border border-line px-4 py-1.5 text-sm font-medium text-white hover:bg-stone-900"
            >
              <Send color="white" size={16} />
              Share
            </button>
          )}
          <button
            onClick={() => handleExport(doc)}
            disabled={exporting}
            className={`rounded-xl flex flex-row items-center justify-center bg-[#278cff] px-4 py-1.5 text-sm font-medium text-white ${exporting ? "" : "hover:bg-[#2276d6]"}`}
          >
            {exporting ? (
              <div className="flex items-center gap-2">
                <LoaderCircle size={14} className="animate-spin" />
                Exporting...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <FileDown color="white" size={16} />
                Export
              </div>
            )}
          </button>
        </div>
      )}

      <main className="mx-auto flex w-full max-w-4xl flex-1 min-h-0 py-2 sm:py-6 z-0">
        <div className="flex flex-1 min-h-0 flex-col mx-2 md:mx-4">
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
                navigate("/workspace", { replace: true });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
