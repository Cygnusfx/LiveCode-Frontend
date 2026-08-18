import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../auth/auth";

export default function LoginPage(): React.JSX.Element {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo =
    (location.state as { from?: Location })?.from?.pathname ?? "/";

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }
    const { success, error } = await loginUser(email, password);
    if (!success) {
      setError(error || "An unknown error occurred.");
      return;
    }

    navigate(redirectTo, { replace: true });
  };

  return (
    <div style={{ maxWidth: 360, margin: "80px auto" }}>
      <h2>Log in</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", marginBottom: 12, padding: 10 }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", marginBottom: 12, padding: 10 }}
        />
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button type="submit" style={{ width: "100%", padding: 10 }}>
          Log in
        </button>
      </form>

      <div style={{ marginTop: 20 }}>
        <p>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "blue" }}>
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
