import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { useAuth } from "./AuthContext.jsx";
import { db } from "./firebase";

export default function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();
  const [role, setRole] = useState(null);
  const [roleLoading, setRoleLoading] = useState(Boolean(requiredRole));
  const [roleError, setRoleError] = useState(false);

  useEffect(() => {
    if (!user || !requiredRole) {
      setRoleLoading(false);
      return;
    }

    let active = true;
    setRoleLoading(true);
    setRoleError(false);

    getDoc(doc(db, "users", user.uid))
      .then((userSnapshot) => {
        if (active) setRole(userSnapshot.exists() ? userSnapshot.data().role : null);
      })
      .catch(() => {
        if (active) setRoleError(true);
      })
      .finally(() => {
        if (active) setRoleLoading(false);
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

  if (requiredRole && roleLoading) {
    return <main><p role="status">Checking access…</p></main>;
  }

  if (requiredRole && roleError) {
    return <main><p role="alert">Could not verify your account role. Try again later.</p></main>;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
