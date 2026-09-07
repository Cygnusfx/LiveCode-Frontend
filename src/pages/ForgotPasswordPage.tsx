import React, { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import background from "../assets/images/background-2.png";

export default function ForgotPasswordPage(): React.JSX.Element {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSent(true);
  };

  if (sent) {
    return (
      <div className="relative flex h-screen w-full items-center justify-center bg-primary text-white">
        <img
          src={background}
          alt="background frame"
          className="absolute top-0 left-0 w-full h-full object-cover pointer-events-none"
        />
        <div className="mx-auto max-w-sm px-6 py-20 text-center text-white bg-isbackground/50 backdrop-blur-md rounded-4xl z-10">
          <h1 className="text-xl font-semibold">Check your email</h1>
          <p className="mt-2 text-sm text-stone-400">
            If an account exists for {email}, we've sent a link to reset your
            password.
          </p>
          <Link to="/login" className="mt-6 inline-block text-sm underline">
            Back to sign in
          </Link>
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
        <h1 className="text-xl font-semibold">Reset your password</h1>
        <p className="mt-2 text-sm text-stone-400">
          Enter your email and we'll send you a link to reset it.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="rounded-2xl bg-islight px-4 py-4 text-sm text-white outline-none"
          />
          {error && <p className="text-center text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-2xl bg-white px-4 py-4 text-sm font-semibold text-black hover:bg-[#ffddf4] disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>
        <Link
          to="/login"
          className="mt-6 block text-center text-sm text-stone-400 hover:underline"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
