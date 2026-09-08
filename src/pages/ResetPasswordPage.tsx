import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import background from "../assets/images/background-2.png";
import { apiClient, ApiError } from "../lib/apiClient";

export default function ResetPasswordPage(): React.JSX.Element {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // useEffect(() => {
  //   const { data: subscription } = supabase.auth.onAuthStateChange((event) => {
  //     if (event === "PASSWORD_RECOVERY") {
  //       setReady(true);
  //     }
  //   });

  //   supabase.auth.getSession().then(({ data }) => {
  //     if (data.session) setReady(true);
  //   });

  //   return () => subscription.subscription.unsubscribe();
  // }, []);
  useEffect(() => {
    let recoveryDetected = false;

    const { data: subscription } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        recoveryDetected = true;
        setReady(true);
      }
    });

    // No getSession() fallback here on purpose — that let ANY existing
    // logged-in session through, not just a genuine recovery link. If
    // PASSWORD_RECOVERY hasn't fired within a few seconds, this really
    // isn't a valid reset link.
    const timeout = setTimeout(() => {
      if (!recoveryDetected) setInvalid(true);
    }, 3000);

    return () => {
      subscription.subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error: supabaseError } = await supabase.auth.updateUser({
        password,
      });
      if (supabaseError) {
        setError(supabaseError.message);
        return;
      }

      try {
        await apiClient.patch("/api/me/password", { newPassword: password });
      } catch {}

      navigate("/login", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };
  if (invalid) {
    return (
      <div className="relative flex h-screen w-full items-center justify-center bg-primary text-white">
        <img
          src={background}
          alt="background frame"
          className="absolute top-0 left-0 h-full w-full object-cover pointer-events-none"
        />
        <div className="z-10 mx-auto max-w-sm px-6 py-20 text-center text-white">
          <p className="text-sm text-stone-300">
            This password reset link is invalid or has expired.
          </p>
          <Link
            to="/forgot-password"
            className="mt-4 inline-block text-sm underline"
          >
            Request a new link
          </Link>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="relative flex h-screen w-full items-center justify-center bg-primary text-white">
        <img
          src={background}
          alt="background frame"
          className="absolute top-0 left-0 w-full h-full object-cover pointer-events-none "
        />
        <div className="mx-auto max-w-sm px-6 py-20 text-center text-white  z-10">
          <p className="text-sm font-medium animate-pulse text-stone-200">
            Verifying your reset link...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen w-full items-center justify-center bg-primary text-white">
      <img
        src={background}
        alt="background frame"
        className="absolute top-0 left-0 w-full h-full object-cover pointer-events-none"
      />
      <div className="mx-2 sm:mx-auto w-100 px-4 sm:px-12 py-20 text-white bg-isbackground/50 backdrop-blur-md rounded-4xl z-10">
        <h1 className="text-xl font-semibold">Set a new password</h1>
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <input
            type="password"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="rounded-2xl bg-islight px-4 py-4 text-sm text-white outline-none"
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="rounded-2xl bg-islight px-4 py-4 text-sm text-white outline-none"
          />
          {error && <p className="text-center text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-2xl bg-white px-4 py-4 text-sm font-semibold text-black hover:bg-[#ffddf4] disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}
