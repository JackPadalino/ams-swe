// LoginPage.jsx: sign in with a school username and password.
//
// Exports:
//   LoginPage (default)  shown whenever nobody is signed in

import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import "./LoginPage.css";

// The sign-in form. Shows a friendly message if the password is wrong.
export default function LoginPage() {
  const { user, login, logout } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Signs in, or shows what went wrong.
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(username, password);
    } catch {
      setError("Couldn't sign in. Check your username and password and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <Card className="login-card">
        <div className="login-logo">&lt;/&gt;</div>
        <h1>AMS SWE</h1>
        <p className="muted">Sign in with your school username (the part of your email before the @) and the password your teacher gave you.</p>

        {user ? (
          <div className="login-error">
            <p>This account isn't set up for class yet. Ask your teacher to add you.</p>
            <Button onClick={logout}>Sign out</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label>
              Username
              <input
                autoComplete="username"
                autoCapitalize="none"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="asmith2029"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {error && <p className="login-error" role="alert">{error}</p>}
            <Button type="submit" variant="primary" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        )}
      </Card>
    </main>
  );
}
