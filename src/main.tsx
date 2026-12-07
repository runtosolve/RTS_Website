import React from "react";
import ReactDOM from "react-dom/client";
import { MotionConfig } from "framer-motion";
import { HelmetProvider } from "react-helmet-async";
import { Analytics } from "@vercel/analytics/react";
import App from "@/App";
import { ThemeProvider } from "@/theme/ThemeProvider";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/sora/wght.css";
import "@/index.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Application root element was not found.");
}

const app = (
  <React.StrictMode>
    <HelmetProvider>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <App />
          <Analytics />
        </MotionConfig>
      </ThemeProvider>
    </HelmetProvider>
  </React.StrictMode>
);

// the page is prerendered at build time: attach to that markup instead of rebuilding it
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
