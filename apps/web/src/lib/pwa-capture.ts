/** Shared by the root layout (a server component) and the install hook. */
export const PWA_EVENT = "plusmcq-pwa";

/** Inline script for the root layout: holds the install prompt for our button and notes an install, before React loads (OFF-04). */
export const PWA_CAPTURE_SCRIPT = `(function(){var w=window;w.addEventListener("beforeinstallprompt",function(e){e.preventDefault();w.__pwaPrompt=e;w.dispatchEvent(new Event("${PWA_EVENT}"))});w.addEventListener("appinstalled",function(){w.__pwaInstalled=true;w.__pwaPrompt=null;w.dispatchEvent(new Event("${PWA_EVENT}"))})})();`;
