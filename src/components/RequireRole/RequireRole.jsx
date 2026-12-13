// RequireRole.jsx: keeps a page to one role (the teacher pages).
//
// Exports:
//   RequireRole (default)  props: role, children

import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Only renders its children for the given role ("teacher" or "student");
// everyone else is sent to their own home page. This is UI only — Firestore
// security rules are what actually protect the data.
export default function RequireRole({ role, children }) {
  const { isTeacher } = useAuth();
  const allowed = role === "teacher" ? isTeacher : !isTeacher;
  return allowed ? children : <Navigate to="/" replace />;
}
