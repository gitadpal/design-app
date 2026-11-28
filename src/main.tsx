import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import App from "./App.tsx";
import { AuthProvider } from "./auth";
import "./index.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const base = import.meta.env.BASE_URL;
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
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
