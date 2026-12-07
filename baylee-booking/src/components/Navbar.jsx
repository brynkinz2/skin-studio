import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { auth, db } from "../firebase";

export default function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [role, setRole] = useState(null);

  useEffect(() => {
    if (!user) {
      setRole(null);
      return;
    }

    let active = true;
    getDoc(doc(db, "users", user.uid))
      .then((snapshot) => {
        if (active) setRole(snapshot.exists() ? snapshot.data().role : null);
      })
      .catch(() => {
        if (active) setRole(null);
      });

    return () => {
      active = false;
    };
  }, [user]);

  async function handleLogout() {
    await signOut(auth);
    setIsMenuOpen(false);
    navigate("/login");
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="nav-inner">
        <NavLink className="brand-link" to="/" onClick={closeMenu}>
          BayleeSkinStudio <span>Esthetics</span>
        </NavLink>

        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="site-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          )}
        </button>

        <nav
          id="site-navigation"
          className={`nav-links${isMenuOpen ? " is-open" : ""}`}
          aria-label="Main navigation"
        >
          <NavLink className="nav-link" to="/book" onClick={closeMenu}>
            Book
          </NavLink>
          {user ? (
            <>
              <NavLink
                className="nav-link"
                to={role === "admin" ? "/admin" : "/history"}
                onClick={closeMenu}
              >
                {role === "admin" ? "Schedule" : "My appointments"}
              </NavLink>
              <button className="nav-logout" type="button" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <NavLink className="nav-link" to="/login" onClick={closeMenu}>
              Log in
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
