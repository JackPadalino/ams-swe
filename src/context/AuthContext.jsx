// AuthContext.jsx: who is signed in, and signing in and out.
//
// Exports:
//   AuthProvider  wraps the app (main.jsx); listens to Firebase Auth and loads the user's profile
//   useAuth()     { user, profile, loading, isTeacher, login(username, password), logout() }
// Variables:
//   EMAIL_DOMAIN  students sign in with just their username; this is added to make the email

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

// Students type just their username: the part of their school email before the @.
const EMAIL_DOMAIN = "amsbronx.org";

const AuthContext = createContext(null);

// Who is signed in. scripts/create-accounts.mjs makes the accounts: users/{uid}
// has `role` ("teacher" or "student") and `displayName`.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      onAuthStateChanged(auth, (firebaseUser) => {
        setUser(firebaseUser);
        if (!firebaseUser) {
          setProfile(null);
          setLoading(false);
        }
      }),
    [],
  );

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    return onSnapshot(
      doc(db, "users", user.uid),
      (snap) => {
        setProfile(snap.exists() ? { id: snap.id, ...snap.data() } : null);
        setLoading(false);
      },
      () => {
        setProfile(null);
        setLoading(false);
      },
    );
  }, [user]);

  // Signs in with a username (or full email) and password. Returns a promise that
  // rejects with a Firebase error if they don't match.
  const login = (username, password) => {
    const trimmed = username.trim().toLowerCase();
    const email = trimmed.includes("@") ? trimmed : `${trimmed}@${EMAIL_DOMAIN}`;
    return signInWithEmailAndPassword(auth, email, password);
  };

  const value = {
    user,
    profile,
    loading,
    isTeacher: profile?.role === "teacher",
    login,
    // Reload after signing out: Firestore keeps what it read in memory, and on
    // a shared classroom computer the next person to sign in in this tab
    // shouldn't get even a glimpse of it (another student's answers, grades).
    logout: async () => {
      await signOut(auth);
      window.location.assign("/");
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// The signed-in user. Use inside <AuthProvider>.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
