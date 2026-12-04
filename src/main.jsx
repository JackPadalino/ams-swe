import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CourseProvider } from "./context/CourseContext";
import { ProgressProvider } from "./context/ProgressContext";
import { trackAppClipboard } from "./lib/appClipboard";
import App from "./App";
import "./styles/theme.css";

trackAppClipboard();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CourseProvider>
          <ProgressProvider>
            <App />
          </ProgressProvider>
        </CourseProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
