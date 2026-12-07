import Navbar from "./Navbar.jsx";
import "../App.css";

export default function Layout({ children }) {
  return (
    <div className="site-shell">
      <Navbar />
      <main className="site-main">{children}</main>
      <footer className="site-footer">
        <div className="footer-inner">
          <strong>BayleeSkinStudio</strong>
          <span>Thoughtful skincare, tailored to you.</span>
          <span>© {new Date().getFullYear()} BayleeSkinStudio</span>
        </div>
      </footer>
    </div>
  );
}
