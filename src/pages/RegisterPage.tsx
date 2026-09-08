import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { registerUser } from "../auth/auth";
import background from "../assets/images/background-3.png";
import { LoaderCircle } from "lucide-react";
import logo from "../assets/images/logo.png";

export default function RegisterPage(): React.JSX.Element {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo =
    (location.state as { from?: Location })?.from?.pathname ?? "/workspace";

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      setLoading(true);
      if (!email || !password || !username) {
        setError("All fields are required.");
        return;
      }
      const { success, error } = await registerUser(email, password, username);
      if (!success) {
        setError(error || "An unknown error occurred.");
        return;
      }
      setMessage("Check your email for a verification link.");
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setError("An error occurred during registration. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col items-end justify-center h-screen bg-background text-white p-4">
      <img
        src={background}
        alt="background frame"
        className="absolute top-0 left-0 w-full h-full object-cover pointer-events-none"
      />
      <div className="w-full h-full flex flex-col items-center justify-between md:w-160 px-4 py-12 md:p-12 bg-isbackground/50 backdrop-blur-md rounded-4xl shadow-md z-10">
        <div className="flex flex-row items-center justify-center gap-3">
          <img src={logo} alt="Logo" className="w-8 h-8" />
          <h1 className="text-xl font-bold tracking-wider">PARALLEL</h1>
        </div>
        <div className="flex flex-col items-center justify-center gap-8 w-full">
          <div className="flex flex-col gap-2 text-center">
            <h1 className="text-4xl font-bold">Create Your Workspace</h1>
            <p className="text-sm text-stone-400">
              Collaborate in real time and bring your ideas to life.
            </p>
          </div>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 w-full sm:w-100"
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                {/* <label htmlFor="email" className=" text-sm font-regular">
                  Email
                </label> */}
                <input
                  type="username"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className=" rounded-2xl px-4 py-4  text-white text-sm outline-none bg-islight focus:bg-islight"
                />
              </div>
              <div className="flex flex-col gap-1">
                {/* <label htmlFor="email" className=" text-sm font-regular">
                  Email
                </label> */}
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className=" rounded-2xl px-4 py-4  text-white text-sm outline-none bg-islight focus:bg-islight"
                />
              </div>
              <div className="flex flex-col gap-1">
                {/* <label htmlFor="email" className=" text-sm font-regular">
                  Email
                </label> */}
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className=" rounded-2xl px-4 py-4  text-white text-sm outline-none bg-islight focus:bg-islight"
                />
              </div>
            </div>
            {loading ? (
              <div
                className={`mt-4 rounded-2xl flex items-center justify-center bg-white ${loading ? `hover:bg-white` : `hover:bg-[#ffddf4]`} border border-line px-4 py-4 text-black text-sm font-semibold`}
              >
                <LoaderCircle className="w-5 h-5 animate-spin text-black" />
              </div>
            ) : (
              <button
                type="submit"
                className={`cursor-pointer w-full flex items-center justify-center mt-4 rounded-2xl bg-white ${loading ? `hover:bg-white` : `hover:bg-[#ffddf4]`} border border-line px-4 py-4 text-black text-sm font-semibold`}
              >
                Sign Up
              </button>
            )}
            {error && (
              <p className="text-red-400 text-sm text-center">{error}</p>
            )}
            {message && (
              <p className="text-green-400 text-sm text-center">{message}</p>
            )}
          </form>
        </div>
        <div>
          <p className="text-sm text-stone-300">
            Already have an account?{" "}
            <Link to="/login" className="text-white hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
