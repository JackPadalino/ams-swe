// PageNotice.jsx: a message carried over from the page that sent the student here.
//
// Pages pass it when redirecting: navigate(path, { state: { notice: "…" } }),
// or <Navigate state={{ notice }}>. For example, a quiz that closes sends
// students back to the unit page with "Your teacher closed Quiz 1…".
//
// Exports:
//   PageNotice (default)  shows the notice (if there is one) until it's dismissed

import { useLocation, useNavigate } from "react-router-dom";
import Button from "../Button/Button";
import "./PageNotice.css";

// The notice from the redirect, with an OK button that clears it (so it
// doesn't come back on refresh or Back).
export default function PageNotice() {
  const location = useLocation();
  const navigate = useNavigate();
  const notice = location.state?.notice;
  if (!notice) return null;

  return (
    <div className="page-notice" role="alert">
      <span className="page-notice-icon">🔔</span>
      <p>{notice}</p>
      <Button size="small" onClick={() => navigate(location.pathname + location.search, { replace: true, state: null })}>OK</Button>
    </div>
  );
}
