import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Pen, User } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../lib/supabaseClient";
import { apiClient, ApiError } from "../lib/apiClient";
import { uploadAvatar } from "../lib/avatarUpload";
import ConfirmDialog from "../components/ConfirmDialog";
import UpdateDialog from "../components/UpdateDialog";
import profileCard from "../assets/images/profileCard.png";

export default function SettingsPage(): React.JSX.Element {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [username, setUsername] = useState(user?.username ?? "");
  // const [email] = useState(user?.email ?? "");
  // const [password, setPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [field, setField] = useState("");
  // const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");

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

  const handleSave = async (fieldValue: string) => {
    setSaving(true);
    setMessage(null);
    try {
      // Username: your own backend
      if (fieldValue !== user?.username && field === "username") {
        await apiClient.patch("/api/me", { username: fieldValue });
        const { error } = await supabase.auth.updateUser({
          data: { username: fieldValue },
        });
        if (error) throw error;
        setUsername(fieldValue);
        setMessage("Username updated successfully.");
      }

      // Email/password: Supabase's own auth, NOT your backend — Supabase
      // owns credential changes, sends confirmation emails for email
      // changes automatically.
      if (fieldValue !== user?.email && field === "email") {
        const { error } = await supabase.auth.updateUser({ email: fieldValue });
        if (error) throw error;
        setMessage("Email updated successfully.");
      }
      if (field === "password") {
        try {
          const response = await apiClient.patch<{ success: boolean }>(
            "/api/me/password",
            {
              newPassword: fieldValue,
            },
          );

          if (response.success) {
            const { error } = await supabase.auth.updateUser({
              password: fieldValue,
            });

            if (error) throw error;

            setMessage("Password updated successfully.");
          }
        } catch (error) {
          if (error instanceof ApiError) {
            setMessage(error.message);
          } else {
            setMessage("Something went wrong.");
          }
        }
      }

      // setPassword("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save changes");
    } finally {
      setSaving(false);
      setIsOpen(false);
    }
  };

  const handleDeleteAccount = async () => {
    setLoading(true);
    await apiClient.delete("/api/me");
    setLoading(false);
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {isOpen && (
        <UpdateDialog
          title={title}
          // message={message}
          inputValue={inputValue}
          saving={saving}
          field={field}
          // confirmMessage={confirmMessage}
          onSave={handleSave}
          onCancel={() => setIsOpen(false)}
        />
      )}
      <div className="flex min-h-screen bg-isbackground">
        <div className="mx-auto min-w-full md:min-w-3xl px-6 py-10 flex flex-col gap-8">
          <div className="flex gap-1 flex-col">
            <div className="flex flex-row items-center gap-1">
              <div className="text-white hover:cursor-pointer hover:bg-card-hover p-1 rounded-lg">
                <ArrowLeft size={20} onClick={() => navigate(-1)} />
              </div>
              <h1 className="text-xl font-semibold text-white">
                Account Settings
              </h1>
            </div>
            <p className="text-sm text-stone-400 px-8">
              Personalize your experience.
            </p>
          </div>

          <div className="flex items-center justify-center rounded-xl py-6 gap-4 relative overflow-hidden">
            <img
              src={profileCard}
              alt="Profile"
              className="absolute h-full w-full object-cover pointer-events-none"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative hover:cursor-pointer hover:opacity-95 rounded-full"
            >
              {avatarUrl || user?.avatarUrl ? (
                <img
                  src={avatarUrl ?? (user?.avatarUrl as string)}
                  alt="Profile"
                  className="h-24 w-24 rounded-full object-cover pointer-events-none"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-stone-400">
                  <User size={26} />
                </div>
              )}
              <div className="absolute bottom-0 right-0 rounded-full bg-islight border border-line p-1.5 text-sm text-text hover:bg-islight">
                <Pen size={10} />
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          <div className="flex flex-col gap-6 rounded-2xl border bg-islight-2 border-line p-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <div className="flex flex-col">
                <p className=" block text-sm font-regular text-white">
                  Username
                </p>
                <p className=" block text-sm font-regular text-stone-400">
                  Your username is used to identify you in the app.
                </p>
              </div>
              <div className="flex flex-row items-start sm:items-center sm:justify-center gap-2">
                <h2 className="text-white text-sm">{username}</h2>
                <div
                  onClick={() => {
                    setTitle("Change your username");
                    setField("username");
                    setInputValue(username);
                    // setMessage(
                    //   "Are you sure you want to update your username?",
                    // );
                    setIsOpen(true);
                  }}
                  className="p-1.5 hover:bg-card-hover rounded-lg"
                >
                  <Pen size={12} className="text-stone-400" />
                </div>
              </div>
            </div>

            <div className="w-full h-px bg-line" />

            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <div className="flex flex-col">
                <p className=" block text-sm font-regular text-white">Email</p>
                <p className="block text-sm font-regular text-stone-400">
                  Your email address associated with your account.
                </p>
              </div>

              <h2 className="text-white text-sm">{user?.email ?? ""}</h2>

              {/* <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="max-w-md rounded-full border bg-islight border-line px-3 py-2 text-sm outline-none text-white focus:border-stone-400"
            /> */}
            </div>

            {/* <div>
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
          </div> */}

            {/* <div>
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
          </div> */}

            {/* <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button> */}
          </div>
          {message && (
            <p className="text-sm px-6 text-stone-400">*{message}*</p>
          )}

          <div className="flex flex-col gap-5">
            <p className="px-6 text-white font-medium">Security</p>

            <div className="flex flex-col gap-6 rounded-2xl border bg-islight-2 border-line p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                <div className="flex flex-col">
                  <p className=" block text-sm font-regular text-white">
                    Password Change
                  </p>
                  <p className=" block text-sm font-regular text-stone-400">
                    Change your password to keep your account secure.
                  </p>
                </div>
                <div className="flex flex-row items-start sm:items-center sm:justify-center gap-2">
                  <button
                    onClick={() => {
                      setTitle("Change your password");
                      setField("password");
                      setInputValue("");
                      // setMessage(
                      //   "Are you sure you want to update your username?",
                      // );
                      setIsOpen(true);
                    }}
                    className="px-3 py-1.5 text-sm border border-line hover:bg-card-hover rounded-lg text-white"
                  >
                    Change password
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <p className="px-6 text-white font-medium">Danger zone</p>

            <div className="flex flex-col gap-6 rounded-2xl border bg-islight-2 border-line p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                <div className="flex flex-col">
                  <p className=" block text-sm font-regular text-white">
                    Delete account
                  </p>
                  <p className=" block text-sm font-regular text-stone-400">
                    Permanently delete your account. This cannot be undone.
                  </p>
                </div>
                <div className="flex flex-row items-start sm:items-center sm:justify-center gap-2">
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="px-3 py-1.5 text-sm hover:bg-card-hover rounded-lg text-red-400"
                  >
                    Delete account
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* <div className="mt-10 border-t border-stone-100 pt-6">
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
              ></button>
            </div>
          </div> */}

          {confirmDelete && (
            <ConfirmDialog
              title="Delete your account?"
              message="This permanently deletes your account and removes your access to every document. *This action cannot be undone.*"
              confirmLabel="Delete account"
              loading={loading}
              onConfirm={handleDeleteAccount}
              onCancel={() => setConfirmDelete(false)}
            />
          )}
        </div>
      </div>
    </>
  );
}
