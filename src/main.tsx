import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import App from "./App.tsx";
import { AuthProvider } from "./auth";
import "./index.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // ignore on insecure HTTP contexts
    });
  });
}

createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <AuthProvider
      config={{
        loginMethods: ['phone', 'wechat', 'apple'],
        appearance: { theme: 'light', accentColor: '#0B0B0B' },
      }}
    >
      <App />
    </AuthProvider>
  </MotionConfig>
);
