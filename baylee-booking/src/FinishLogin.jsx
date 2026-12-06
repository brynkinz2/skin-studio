import { useEffect, useRef, useState } from "react";
import {
  isSignInWithEmailLink,
  signInWithEmailLink,
} from "firebase/auth";
import { auth } from "./firebase";

export default function FinishLogin() {
  const [email, setEmail] = useState(
    () => window.localStorage.getItem("emailForSignIn") || "",
  );
  const [needsEmail, setNeedsEmail] = useState(false);
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!isSignInWithEmailLink(auth, window.location.href)) {
      setError("This sign-in link is invalid. Request a new link to continue.");
      return;
    }

    const storedEmail = window.localStorage.getItem("emailForSignIn");
    if (!storedEmail) {
      setNeedsEmail(true);
      return;
    }
    if (started.current) return;
    started.current = true;

    signInWithEmailLink(auth, storedEmail.trim().toLowerCase(), window.location.href)
      .then(() => {
        window.localStorage.removeItem("emailForSignIn");
        window.location.replace("/dashboard");
      })
      .catch(() => {
        setError(
          "This sign-in link may have expired or already been used. Request a new link to continue.",
        );
        setNeedsEmail(true);
      });
  }, []);

  async function finishSignIn(event) {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setNeedsEmail(true);
      return;
    }

    setError("");
    setFinishing(true);
    try {
      await signInWithEmailLink(auth, normalizedEmail, window.location.href);
      window.localStorage.removeItem("emailForSignIn");
      window.location.replace("/dashboard");
    } catch {
      setError(
        "This sign-in link may have expired or already been used. Request a new link to continue.",
      );
      setNeedsEmail(true);
    } finally {
      setFinishing(false);
    }
  }

  if (error && !needsEmail) {
    return (
      <main>
        <h1>Sign-in link problem</h1>
        <p role="alert">{error}</p>
        <a href="/login">Send me a new link</a>
      </main>
    );
  }

  return (
    <main>
      <h1>Finish signing in</h1>
      <p>
        {needsEmail
          ? "Enter the email address where you received this sign-in link."
          : "Verifying your sign-in link…"}
      </p>
      {needsEmail && (
        <form onSubmit={finishSignIn}>
          <label htmlFor="finish-email">Email</label>
          <input
            id="finish-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <button type="submit" disabled={finishing}>
            {finishing ? "Signing in…" : "Finish sign-in"}
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {error && <a href="/login">Send me a new link</a>}
    </main>
  );
}
