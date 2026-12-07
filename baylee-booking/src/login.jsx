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
      window.localStorage.removeItem("nameForSignIn");
      setMessage("Check your email for your sign-in link.");
    } catch (sendError) {
      setError(sendError.message || "Could not send the sign-in link.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-story">
        <p className="eyebrow">A softer kind of self-care</p>
        <h1>Your time, your care.</h1>
        <p>Sign in to revisit your appointments and keep your skin ritual close at hand.</p>
        <div className="login-story__image" role="img" aria-label="A calm, sunlit skincare room" />
        <span className="login-story__caption">Thoughtful care, tailored to you.</span>
      </section>

      <section className="login-card" aria-labelledby="login-title">
        <p className="eyebrow">Your studio account</p>
        <h2 id="login-title">Sign in with email</h2>
        <p className="login-card__description">We’ll email you a secure sign-in link. No password needed.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <button className="button-primary login-submit" type="submit" disabled={sending}>
            {sending ? "Sending your link…" : "Email me a sign-in link"}
          </button>
        </form>
        {message && <p className="status-message status-message--success login-feedback" role="status">{message}</p>}
        {error && <p className="status-message status-message--error login-feedback" role="alert">{error}</p>}
        <p className="login-card__footnote">New to the studio? We’ll ask your name after you verify your email.</p>
      </section>
    </main>
  );
}
