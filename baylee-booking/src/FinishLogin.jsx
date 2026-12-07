import { useEffect, useRef, useState } from "react";
import {
  isSignInWithEmailLink,
  signInWithEmailLink,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { Link } from "react-router-dom";
import { auth, db } from "./firebase";

async function saveVerifiedProfile(user, name) {
  const normalizedName = name.trim().replace(/\s+/g, " ");
  await updateProfile(user, { displayName: normalizedName });

  const userRef = doc(db, "users", user.uid);
  return runTransaction(db, async (transaction) => {
    const userSnapshot = await transaction.get(userRef);
    if (userSnapshot.exists()) {
      // Keep the stored role intact; a customer signup can never promote itself to admin.
      transaction.update(userRef, { name: normalizedName, updatedAt: serverTimestamp() });
      return userSnapshot.data().role || "customer";
    }

    transaction.set(userRef, {
      email: user.email,
      name: normalizedName,
      role: "customer",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return "customer";
  });
}

async function consumeSignInLink(email, proposedName) {
  const credential = await signInWithEmailLink(auth, email, window.location.href);
  const user = credential.user;
  const userSnapshot = await getDoc(doc(db, "users", user.uid));
  const savedName = userSnapshot.exists() ? userSnapshot.data().name : "";
  const nameToUse = savedName || user.displayName || proposedName;

  if (!nameToUse) return { needsName: true };

  const role = await saveVerifiedProfile(user, nameToUse);
  window.localStorage.removeItem("emailForSignIn");
  window.localStorage.removeItem("nameForSignIn");
  window.location.replace(role === "admin" ? "/admin" : "/dashboard");
  return { needsName: false };
}

export default function FinishLogin() {
  const [email, setEmail] = useState(() => window.localStorage.getItem("emailForSignIn") || "");
  const [name, setName] = useState(() => window.localStorage.getItem("nameForSignIn") || "");
  const [needsEmail, setNeedsEmail] = useState(() => !window.localStorage.getItem("emailForSignIn"));
  const [needsName, setNeedsName] = useState(false);
  const [isValidLink] = useState(() => isSignInWithEmailLink(auth, window.location.href));
  const [error, setError] = useState("");
  const [profileSaveFailed, setProfileSaveFailed] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!isValidLink || needsEmail || started.current) return;
    started.current = true;
    const normalizedEmail = email.trim().toLowerCase();
    const proposedName = window.localStorage.getItem("nameForSignIn") || "";

    consumeSignInLink(normalizedEmail, proposedName).then((result) => {
      if (result.needsName) setNeedsName(true);
    }).catch(() => {
      if (auth.currentUser?.email?.toLowerCase() === normalizedEmail) {
        setProfileSaveFailed(true);
        setError("You’re signed in, but we couldn’t save your account details. Check your connection or Firestore rules, then continue.");
      } else {
        setError("This sign-in link may have expired or already been used. Request a new link to continue.");
        setNeedsEmail(true);
      }
    });
  }, [email, isValidLink, needsEmail]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setFinishing(true);

    try {
      if (needsName && auth.currentUser) {
        const role = await saveVerifiedProfile(auth.currentUser, name);
        window.localStorage.removeItem("emailForSignIn");
        window.localStorage.removeItem("nameForSignIn");
        window.location.replace(role === "admin" ? "/admin" : "/dashboard");
      } else {
        const normalizedEmail = email.trim().toLowerCase();
        const result = await consumeSignInLink(normalizedEmail, name.trim());
        if (result.needsName) {
          setEmail(normalizedEmail);
          setNeedsEmail(false);
          setNeedsName(true);
        }
      }
    } catch (submitError) {
      if (auth.currentUser?.email?.toLowerCase() === email.trim().toLowerCase()) {
        setProfileSaveFailed(true);
        setError("We couldn’t save your name. Check your connection or Firestore rules, then continue to your appointments.");
      } else {
        setError("This sign-in link may have expired or already been used. Request a new link to continue.");
        setNeedsEmail(true);
        setNeedsName(false);
      }
    } finally {
      setFinishing(false);
    }
  }

  if (!isValidLink) {
    return (
      <main className="auth-state-page">
        <section className="auth-state-card">
          <p className="eyebrow">Sign-in assistance</p>
          <h1>Sign-in link problem</h1>
          <p className="status-message status-message--error" role="alert">This sign-in link is invalid. Request a new link to continue.</p>
          <Link className="button-primary" to="/login">Return to sign in</Link>
        </section>
      </main>
    );
  }

  if (profileSaveFailed) {
    return (
      <main className="auth-state-page">
        <section className="auth-state-card">
          <p className="eyebrow">Account details</p>
          <h1>You’re signed in</h1>
          <p className="status-message status-message--error" role="alert">{error}</p>
          <Link className="button-primary" to="/dashboard">Continue to appointments</Link>
        </section>
      </main>
    );
  }

  if (error && !needsEmail && !needsName) {
    return (
      <main className="auth-state-page">
        <section className="auth-state-card">
          <p className="eyebrow">Sign-in assistance</p>
          <h1>Sign-in link problem</h1>
          <p className="status-message status-message--error" role="alert">{error}</p>
          <Link className="button-primary" to="/login">Return to sign in</Link>
        </section>
      </main>
    );
  }

  const needsAccountDetails = needsEmail || needsName;

  return (
    <main className="auth-state-page">
      <section className="auth-state-card">
        <p className="eyebrow">BayleeSkinStudio</p>
        <h1>{needsName ? "A little about you" : "Finish signing in"}</h1>
        <p className="auth-state-description">
          {needsName
            ? "Your email is verified. Add your name to finish setting up your account."
            : needsEmail
              ? "Enter the email address where you received this sign-in link."
              : "Verifying your sign-in link…"}
        </p>
        {needsAccountDetails && (
          <form onSubmit={handleSubmit}>
            {needsName && (
              <div className="form-field">
                <label htmlFor="finish-name">First and last name</label>
                <input id="finish-name" type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} required />
              </div>
            )}
            {needsEmail && (
              <div className="form-field">
                <label htmlFor="finish-email">Email address</label>
                <input id="finish-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>
            )}
            {error && <p className="status-message status-message--error login-feedback" role="alert">{error}</p>}
            <button className="button-primary login-submit" type="submit" disabled={finishing || (needsName && name.trim().length < 2)}>
              {finishing ? "Finishing…" : needsName ? "Save my name" : "Verify email"}
            </button>
          </form>
        )}
        {error && needsEmail && <p className="login-card__footnote"><Link className="text-link" to="/login">Request a new sign-in link</Link></p>}
      </section>
    </main>
  );
}
