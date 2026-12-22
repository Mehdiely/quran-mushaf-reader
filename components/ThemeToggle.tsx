"use client";

import { THEME_STORAGE_KEY } from "@/lib/theme";

function toggleTheme() {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Le changement reste disponible même si le navigateur bloque le stockage.
  }
}

export function ThemeToggle() {
  return (
    <button
      type="button"
      className="theme-toggle shrink-0 rounded-full border border-paper-border bg-paper-strong/80 text-accent-strong transition hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      onClick={toggleTheme}
    >
      <span className="theme-toggle__night" title="Activer le mode nuit">
        <span className="sr-only">Activer le mode nuit</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M20.7 14.1A9 9 0 0 1 9.9 3.3a9 9 0 1 0 10.8 10.8Z" />
          <path d="M17 3.5v5M14.5 6h5" strokeLinecap="round" />
        </svg>
      </span>
      <span className="theme-toggle__day" title="Activer le mode jour">
        <span className="sr-only">Activer le mode jour</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </svg>
      </span>
    </button>
  );
}
