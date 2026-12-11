// Plain module (not "use client") so the root layout, a server component, can inline it.
export const THEME_STORAGE_KEY = "rw-theme";

/**
 * Runs in <head> before first paint, so a saved or OS-preferred dark theme never
 * flashes light. Kept as a string because it executes before React loads.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.classList.toggle("dark",t==="dark")}catch(e){}})();`;
