// Build-time render of the page to static HTML (scripts/prerender.mjs), so search engines and AI crawlers
// that do not run JavaScript still see the full content.
import { renderToString } from "react-dom/server";
import { MotionConfig } from "framer-motion";
import { HelmetProvider } from "react-helmet-async";
import App from "@/App";
import { ThemeProvider } from "@/theme/ThemeProvider";

export function render(): string {
  return renderToString(
    <HelmetProvider>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </ThemeProvider>
    </HelmetProvider>
  );
}
