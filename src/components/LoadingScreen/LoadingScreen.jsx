// LoadingScreen.jsx: a full-page "Loading…" screen with the app's logo.
//
// Exports:
//   LoadingScreen (default)  props: message

import "./LoadingScreen.css";

// Shown while sign-in, progress or a page's data is loading.
export default function LoadingScreen({ message = "Loading…" }) {
  return (
    <div className="loading-screen">
      <span className="loading-logo">&lt;/&gt;</span>
      <p>{message}</p>
    </div>
  );
}
