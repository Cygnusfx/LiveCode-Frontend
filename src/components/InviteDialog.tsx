import React, { useEffect, useState } from "react";
import { apiClient, ApiError } from "../lib/apiClient";
import { useAuth } from "../auth/AuthProvider";
import type { MemberDto, InviteResult, DocumentRole } from "../types";
import { EllipsisVertical } from "lucide-react";

interface InviteDialogProps {
  documentId: string;
  currentUserRole: DocumentRole;
  onLeft?: () => void;
}

export default function InviteDialog({
  documentId,
  currentUserRole,
  onLeft,
}: InviteDialogProps): React.JSX.Element {
  const { user: currentUser } = useAuth();
  const [members, setMembers] = useState<MemberDto[] | null>(null);
  const [emailsInput, setEmailsInput] = useState("");
  const [inviteRole, setInviteRole] = useState<"EDITOR" | "VIEWER">("EDITOR");
  const [results, setResults] = useState<InviteResult[] | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const canManage = currentUserRole === "OWNER" || currentUserRole === "EDITOR";

  const loadMembers = () => {
    apiClient
      .get<MemberDto[]>(`/api/documents/${documentId}/members`)
      .then(setMembers);
  };

  useEffect(() => {
    loadMembers();
  }, [documentId]);

  const handleInvite = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const emails = emailsInput
      .split(/[,\n]/)
      .map((e) => e.trim())
      .filter(Boolean);
    if (emails.length === 0) return;

    setSubmitting(true);
    setResults(null);
    try {
      const res = await apiClient.post<InviteResult[]>(
        `/api/documents/${documentId}/members`,
        {
          emails,
          role: inviteRole,
        },
      );
      setResults(res);
      setEmailsInput("");
      loadMembers();
    } catch (err) {
      setResults([
        {
          email: "",
          success: false,
          message: err instanceof ApiError ? err.message : "Failed",
        },
      ]);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (userId: string) => {
    await apiClient.delete(`/api/documents/${documentId}/members/${userId}`);
    if (userId === currentUser?.id) {
      onLeft?.();
      return;
    }
    setMembers((prev) => prev?.filter((m) => m.userId !== userId) ?? null);
  };

  const handleRoleChange = async (
    userId: string,
    role: "EDITOR" | "VIEWER",
  ) => {
    const updated = await apiClient.patch<MemberDto>(
      `/api/documents/${documentId}/members/${userId}`,
      { role },
    );
    setMembers(
      (prev) =>
        prev?.map((m) =>
          m.userId === userId ? { ...m, role: updated.role } : m,
        ) ?? null,
    );
  };

  return (
    <div>
      {/* Invite form — only shown to OWNER/EDITOR */}
      {canManage && (
        <form onSubmit={handleInvite} className="mb-4">
          <textarea
            placeholder="Enter emails, separated by commas or new lines"
            value={emailsInput}
            onChange={(e) => setEmailsInput(e.target.value)}
            className="w-full resize-none rounded-md border border-line px-3 py-2 text-sm outline-none text-text placeholder:text-stone-400 focus:border-stone-400"
          />
          <div className="mt-2 flex items-center gap-2">
            <select
              value={inviteRole}
              onChange={(e) =>
                setInviteRole(e.target.value as "EDITOR" | "VIEWER")
              }
              className="rounded-md border border-line bg-card text-stone-300 px-2 py-1.5 text-sm"
            >
              <option value="EDITOR">Can Edit</option>
              <option value="VIEWER">Can View</option>
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="ml-auto rounded-lg bg-stone-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-card-hover disabled:opacity-60"
            >
              {submitting ? "Inviting..." : "Invite"}
            </button>
          </div>
        </form>
      )}

      {results && (
        <div className="mb-4 space-y-1">
          {results.map((r, i) => (
            <p
              key={i}
              className={`text-xs ${r.success ? "text-green-600" : "text-red-600"}`}
            >
              {r.email ? `${r.email}: ` : ""}
              {r.success ? "Invited" : r.message}
            </p>
          ))}
        </div>
      )}

      <div className={canManage ? "border-t border-line pt-3 " : ""}>
        <p className="mb-2 text-xs font-medium text-stone-400">
          People with access
        </p>
        {members === null && (
          <p className="text-sm text-stone-400">Loading...</p>
        )}
        <div className="flex flex-col gap-1 max-h-44 overflow-y-auto scrollbar-thin scrollbar-thumb-stone-600 scrollbar-track-transparent">
          {members?.map((m) => {
            const isSelf = m.userId === currentUser?.id;
            const isOwnerRow = m.role === "OWNER";

            return (
              <div
                key={m.userId}
                className="flex items-center justify-between gap-2 py-1.5 pr-2"
              >
                <div className="flex items-center gap-2">
                  {m.avatarUrl ? (
                    <img
                      src={m.avatarUrl}
                      alt="Avatar"
                      className="h-7 w-7 md:h-10 md:w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-semibold border border-white rounded-full h-7 w-7 md:h-10 md:w-10 flex items-center justify-center text-white">
                      {(m.email ?? "?").slice(0, 1).toUpperCase()}
                    </span>
                  )}

                  <div className="flex flex-col items-start shrink-0 leading-5">
                    <span className="text-xs md:text-md font-regular md:font-medium text-text">
                      {m.username || m.email.split("@")[0] || "User"}
                    </span>
                    <p className="min-w-0 flex-1 truncate text-xs md:text-[12px] text-stone-400">
                      {m.email}{" "}
                      {isSelf && <span className="text-stone-400">(you)</span>}
                    </p>
                  </div>
                </div>

                <div
                  className={`${canManage && !isOwnerRow && !isSelf ? `hidden md:flex` : `flex`} items-center gap-2`}
                >
                  {canManage && !isOwnerRow && !isSelf ? (
                    <select
                      value={m.role}
                      onChange={(e) =>
                        handleRoleChange(
                          m.userId,
                          e.target.value as "EDITOR" | "VIEWER",
                        )
                      }
                      className="rounded-md border border-line px-1.5 py-1.5 bg-card  text-xs text-stone-400"
                    >
                      <option value="EDITOR">Editor</option>
                      <option value="VIEWER">Viewer</option>
                    </select>
                  ) : (
                    <span className="text-sm text-stone-400">
                      {m.role.toLowerCase()}
                    </span>
                  )}

                  {!isOwnerRow && (isSelf || canManage) && (
                    <button
                      onClick={() => handleRemove(m.userId)}
                      className="shrink-0 rounded-md px-2 py-2 text-xs font-medium text-stone-500 bg-islight-2 hover:bg-card-hover hover:text-red-500"
                    >
                      {isSelf ? "Leave" : "Remove"}
                    </button>
                  )}
                </div>

                {!isSelf && (
                  <div
                    className={`relative ${canManage && !isOwnerRow && !isSelf ? `block md:hidden` : `hidden`} `}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenu((prev) =>
                          prev === m.userId ? null : m.userId,
                        )
                      }
                      className="flex items-center justify-center rounded-md h-7 w-7 text-stone-400 hover:bg-islight-2 cursor-pointer"
                    >
                      <EllipsisVertical size={18} color="#C8C1B7" />
                    </button>

                    {openMenu === m.userId && (
                      <div className="absolute right-0 top-full z-50 mt-1 w-32 flex flex-col gap-1 rounded-lg border border-line bg-card p-1 shadow-lg">
                        {/* Change Role */}
                        {canManage && !isOwnerRow && (
                          <select
                            value={m.role}
                            onChange={(e) => {
                              handleRoleChange(
                                m.userId,
                                e.target.value as "EDITOR" | "VIEWER",
                              );
                              setOpenMenu(null);
                            }}
                            className="w-full rounded-md border border-line bg-card px-2 py-1.5 text-xs text-stone-400 outline-none"
                          >
                            <option value="EDITOR">Editor</option>
                            <option value="VIEWER">Viewer</option>
                          </select>
                        )}

                        {/* Remove */}
                        {!isOwnerRow && canManage && (
                          <button
                            type="button"
                            onClick={() => {
                              handleRemove(m.userId);
                              setOpenMenu(null);
                            }}
                            className="w-full rounded-md px-2 py-2 text-left text-xs bg-islight-2 text-stone-500 hover:bg-card-hover hover:text-red-500"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
