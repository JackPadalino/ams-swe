// main.jsx: the app's starting point.
//
// Loads the global styles (theme.css and the Retro theme), starts tracking
// copies for the paste rule, and renders <App> inside the router and the
// providers every page needs: theme, auth, course content and progress.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CourseProvider } from "./context/CourseContext";
import { ProgressProvider } from "./context/ProgressContext";
import { ThemeProvider } from "./context/ThemeContext";
import { trackAppClipboard } from "./lib/appClipboard";
import App from "./App";
import "./styles/theme.css";
import "./styles/themes/geocities.css";

trackAppClipboard();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <CourseProvider>
            <ProgressProvider>
              <App />
            </ProgressProvider>
          </CourseProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
