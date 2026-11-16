import { useEffect } from "react";

const TAWK_SCRIPT_SRC = "https://embed.tawk.to/6af8eafc97bfb43c562fdf44/1k7e5br8i";
const TABLET_DESKTOP_QUERY = "(min-width: 768px)";

declare global {
  interface Window {
    Tawk_API?: {
      onLoad?: () => void;
      hideWidget?: () => void;
      showWidget?: () => void;
      [key: string]: unknown;
    };
    Tawk_LoadStart?: Date;
  }
}

export default function TawkToChat() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia(TABLET_DESKTOP_QUERY);

    const syncVisibility = (isTabletOrDesktop: boolean) => {
      try {
        if (isTabletOrDesktop) {
          window.Tawk_API?.showWidget?.();
        } else {
          window.Tawk_API?.hideWidget?.();
        }
      } catch {
        // Ignore if widget is still initializing
      }
    };

    const ensureScriptLoaded = () => {
      const existing = document.querySelector(`script[src="${TAWK_SCRIPT_SRC}"]`);
      if (existing) {
        syncVisibility(mediaQuery.matches);
        return;
      }

      window.Tawk_API = window.Tawk_API || {};
      window.Tawk_LoadStart = new Date();

      const prevOnLoad = window.Tawk_API.onLoad;
      window.Tawk_API.onLoad = () => {
        if (typeof prevOnLoad === "function") {
          prevOnLoad();
        }
        syncVisibility(window.matchMedia(TABLET_DESKTOP_QUERY).matches);
      };

      const s1 = document.createElement("script");
      const s0 = document.getElementsByTagName("script")[0];
      s1.async = true;
      s1.src = TAWK_SCRIPT_SRC;
      s1.charset = "UTF-8";
      s1.setAttribute("crossorigin", "*");
      if (s0 && s0.parentNode) {
        s0.parentNode.insertBefore(s1, s0);
      } else {
        document.head.appendChild(s1);
      }
    };

    if (mediaQuery.matches) {
      ensureScriptLoaded();
    } else {
      syncVisibility(false);
    }

    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        ensureScriptLoaded();
      } else {
        syncVisibility(false);
      }
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  return null;
}
