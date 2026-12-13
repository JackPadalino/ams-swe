// TopBar.jsx: the bar across the top of most pages.
//
// Shows the logo, breadcrumbs, who's signed in, the Theme menu and Sign out.
// In the Retro theme, the scrolling Marquee shows under it.
//
// Exports:
//   TopBar (default)  props: crumbs [{ label, to? }]

import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { THEMES, useTheme } from "../../context/ThemeContext";
import { Marquee } from "../NinetiesExtras/NinetiesExtras";
import Button from "../Button/Button";
import Pill from "../Pill/Pill";
import "./TopBar.css";

// Up to two initials for the avatar circle, like "AS" for Ava Smith.
function initials(name = "") {
  return name.split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "?";
}

// Dark bar across the top: brand, optional breadcrumbs, and who's signed in.
// crumbs: [{ label, to? }] — the last one is the current page.
export default function TopBar({ crumbs = [] }) {
  const { profile, isTeacher, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const name = profile?.displayName || profile?.email || "";

  return (
    <>
      <header className="topbar">
        <Link to="/" className="topbar-brand">
          <span className="topbar-logo">&lt;/&gt;</span> AMS SWE
        </Link>
        {isTeacher && <Pill tone="yellow">Teacher</Pill>}
        {crumbs.length > 0 && (
          <nav className="topbar-crumbs" aria-label="Breadcrumb">
            {crumbs.map((crumb, i) => (
              <span key={i} className={i === crumbs.length - 1 ? "here" : undefined}>
                {crumb.to && i < crumbs.length - 1 ? <Link to={crumb.to}>{crumb.label}</Link> : crumb.label}
              </span>
            ))}
          </nav>
        )}
        <span className="topbar-spacer" />
        <div className="topbar-user">
          <span className="topbar-avatar">{initials(name)}</span>
          <span className="topbar-name">{name}</span>
          <select
            className="topbar-theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            aria-label="Theme"
            title="Change how the site looks"
          >
            {Object.entries(THEMES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <Button variant="ghost" size="small" onClick={logout}>Sign out</Button>
        </div>
      </header>
      <Marquee />
    </>
  );
}
