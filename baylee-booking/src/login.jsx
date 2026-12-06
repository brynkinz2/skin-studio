import { useState } from "react";
import { sendSignInLinkToEmail } from "firebase/auth";
import { auth } from "./firebase";

const actionCodeSettings = {
  url: `${window.location.origin}/finish-login`,
  handleCodeInApp: true,
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSending(true);

    const normalizedEmail = email.trim().toLowerCase();

    try {
      await sendSignInLinkToEmail(auth, normalizedEmail, actionCodeSettings);
      window.localStorage.setItem("emailForSignIn", normalizedEmail);
      setMessage("Check your email for your sign-in link.");
    } catch (sendError) {
      setError(sendError.message || "Could not send the sign-in link.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main>
      <h1>Sign in</h1>
      <p>Enter your email and we’ll send you a sign-in link.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <button type="submit" disabled={sending}>
          {sending ? "Sending…" : "Send sign-in link"}
        </button>
      </form>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
