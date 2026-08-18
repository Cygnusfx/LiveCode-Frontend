import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { registerUser } from "../auth/auth";

export default function RegisterPage(): React.JSX.Element {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo =
    (location.state as { from?: Location })?.from?.pathname ?? "/";

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!email || !password || !username) {
      setError("All fields are required.");
      return;
    }
    const { success, error } = await registerUser(email, password, username);
    if (!success) {
      setError(error || "An unknown error occurred.");
      return;
    }

    navigate(redirectTo, { replace: true });
  };

  return (
    <div style={{ maxWidth: 360, margin: "80px auto" }}>
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="username"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ width: "100%", marginBottom: 12, padding: 10 }}
        />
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
          Register
        </button>
      </form>
      <div style={{ marginTop: 20 }}>
        <p>
          Don't have an account?{" "}
          <Link to="/login" style={{ color: "blue" }}>
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
}
