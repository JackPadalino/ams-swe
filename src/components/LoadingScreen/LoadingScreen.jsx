import "./LoadingScreen.css";

export default function LoadingScreen({ message = "Loading…" }) {
  return (
    <div className="loading-screen">
      <span className="loading-logo">&lt;/&gt;</span>
      <p>{message}</p>
    </div>
  );
}
