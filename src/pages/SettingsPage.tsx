import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../lib/supabaseClient";
import { apiClient } from "../lib/apiClient";
import { uploadAvatar } from "../lib/avatarUpload";
import ConfirmDialog from "../components/ConfirmDialog";

export default function SettingsPage(): React.JSX.Element {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setMessage(null);
    try {
      const url = await uploadAvatar(user.id, file);
      setAvatarUrl(url);
      await apiClient.patch("/api/me", { avatarUrl: url });
      setMessage("Profile photo updated.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to upload photo");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      // Username: your own backend
      if (username !== user?.username) {
        await apiClient.patch("/api/me", { username });
      }

      // Email/password: Supabase's own auth, NOT your backend — Supabase
      // owns credential changes, sends confirmation emails for email
      // changes automatically.
      if (email !== user?.email) {
        const { error } = await supabase.auth.updateUser({ email });
        if (error) throw error;
      }
      if (password) {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
      }

      setMessage("Changes saved.");
      setPassword("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    await apiClient.delete("/api/me");
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="mx-auto max-w-xl px-6 py-10">
      <h1 className="text-xl font-semibold text-stone-900">Settings</h1>

      <div className="mt-8 flex items-center gap-4">
        {avatarUrl || user?.avatarUrl ? (
          <img
            src={avatarUrl ?? (user?.avatarUrl as string)}
            alt="Profile"
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-stone-400">
            <User size={26} />
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAvatarChange}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="rounded-lg border border-stone-200 px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-50"
        >
          Change photo
        </button>
      </div>

      <div className="mt-8 space-y-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">
            Username
          </label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-md border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">
            Email
          </label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
          />
          <p className="mt-1 text-xs text-stone-400">
            Changing this sends a confirmation link to your new address.
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">
            New password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Leave blank to keep current password"
            className="w-full rounded-md border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
          />
        </div>

        {message && <p className="text-sm text-stone-600">{message}</p>}

        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>

      <div className="mt-10 border-t border-stone-100 pt-6">
        <button
          onClick={signOut}
          className="text-sm text-stone-600 hover:text-stone-900"
        >
          Log out
        </button>
        <div className="mt-4">
          <button
            onClick={() => setConfirmDelete(true)}
            className="text-sm text-red-600 hover:text-red-700"
          >
            Delete account
          </button>
        </div>
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete your account?"
          message="This permanently deletes your account and removes your access to every document. Documents you own will need to be transferred or deleted separately."
          confirmLabel="Delete account"
          onConfirm={handleDeleteAccount}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </div>
  );
}
