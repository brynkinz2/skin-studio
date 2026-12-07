import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { useAuth } from "./AuthContext.jsx";
import { db } from "./firebase";

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();
  const [roleCheck, setRoleCheck] = useState({
    uid: null,
    role: null,
    loading: false,
    error: false,
  });

  useEffect(() => {
    if (!user || !requiredRole) {
      return;
    }

    let active = true;
    setRoleCheck({ uid: user.uid, role: null, loading: true, error: false });

    getDoc(doc(db, "users", user.uid))
      .then((userSnapshot) => {
        if (active) {
          setRoleCheck({
            uid: user.uid,
            role: userSnapshot.exists() ? userSnapshot.data().role : null,
            loading: false,
            error: false,
          });
        }
      })
      .catch(() => {
        if (active) {
          setRoleCheck({ uid: user.uid, role: null, loading: false, error: true });
        }
      });

    return () => {
      active = false;
    };
  }, [user, requiredRole]);

  if (loading) {
    return (
      <main>
        <p role="status">Loading…</p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roleIsCurrent = roleCheck.uid === user.uid;

  if (requiredRole && (!roleIsCurrent || roleCheck.loading)) {
    return <main><p role="status">Checking access…</p></main>;
  }

  if (requiredRole && roleCheck.error) {
    return <main><p role="alert">Could not verify your account role. Try again later.</p></main>;
  }

  if (requiredRole && roleCheck.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
