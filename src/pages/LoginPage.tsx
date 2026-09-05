import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../auth/auth";
import background from "../assets/images/background-3.png";
import { LoaderCircle } from "lucide-react";

export default function LoginPage(): React.JSX.Element {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo =
    (location.state as { from?: Location })?.from?.pathname ?? "/";

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (!email || !password) {
        setError("Email and password are required.");
        return;
      }
      const { success, error } = await loginUser(email, password);
      if (!success) {
        setError(error || "An unknown error occurred.");
        return;
      }
    } catch (error) {
      setError("An error occurred during login. Please try again.");
    } finally {
      setLoading(false);
      navigate(redirectTo, { replace: true });
    }
  };

  return (
    <div className="relative flex flex-col items-end justify-center h-screen bg-background text-white p-4">
      <img
        src={background}
        alt=""
        className="absolute top-0 left-0 w-full h-full object-cover "
      />
      <div className="w-full h-full flex flex-col items-center justify-between max-w-[35%] p-12 bg-isbackground/50 backdrop-blur-md rounded-4xl shadow-md z-10">
        <div>
          <h1 className="text-xl font-bold mb-2">logo</h1>
        </div>
        <div className="flex flex-col items-center justify-center gap-8 w-full">
          <div className="flex flex-col gap-2 text-center">
            <h1 className="text-4xl font-bold">Welcome Back!</h1>
            <p className="text-sm text-stone-400">
              Pick up where you left off and keep creating together.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-[70%]">
            <div className="flex flex-col gap-4">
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
                  Password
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
            <div className="flex justify-end w-full">
              <button
                type="button"
                className="text-stone-400 font-medium items-end flex text-sm cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <button
              disabled={loading}
              type="submit"
              className={`cursor-pointer mt-4 rounded-2xl flex items-center justify-center bg-white ${loading ? `hover:bg-white` : `hover:bg-[#ffddf4]`} border border-line px-4 py-4 text-black text-sm font-semibold`}
            >
              {loading ? (
                <LoaderCircle className="w-5 h-5 animate-spin text-black" />
              ) : (
                "Sign In"
              )}
            </button>
            {error && (
              <p className="text-red-400 text-sm text-center">{error}</p>
            )}
          </form>
        </div>

        <div>
          <p className="text-sm text-stone-300">
            Don't have an account?{" "}
            <Link to="/register" className="text-white hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
