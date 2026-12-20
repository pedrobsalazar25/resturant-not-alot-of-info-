import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Loader2, MessageCircle } from "lucide-react";

const TAWK_SCRIPT_SRC = "https://embed.tawk.to/6af8eafc97bfb43c562fdf44/1k7e5br8i";
const TABLET_DESKTOP_QUERY = "(min-width: 768px)";

declare global {
  interface Window {
    Tawk_API?: {
      onLoad?: () => void;
      onChatMaximized?: () => void;
      onChatMinimized?: () => void;
      onChatHidden?: () => void;
      isChatMaximized?: () => boolean;
      hideWidget?: () => void;
      showWidget?: () => void;
      maximize?: () => void;
      minimize?: () => void;
      [key: string]: unknown;
    };
    Tawk_LoadStart?: Date;
  }
}

function setTawkOpenAttr(open: boolean) {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.tawkOpen = open ? "true" : "false";
  }
}

export default function TawkToChat() {
  const location = useLocation();
  const isAdminRoute =
    location.pathname === "/admin" || location.pathname.startsWith("/admin/");
  const [isTabletOrDesktop, setIsTabletOrDesktop] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(TABLET_DESKTOP_QUERY).matches;
  });
  const [isWidgetReady, setIsWidgetReady] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const pendingOpenRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia(TABLET_DESKTOP_QUERY);
    setIsTabletOrDesktop(mediaQuery.matches);

    const hideDefaultWidget = () => {
      setTawkOpenAttr(false);
      try {
        window.Tawk_API?.hideWidget?.();
      } catch {
        // Ignore if widget is still initializing
      }
    };

    const openChatPanel = () => {
      setTawkOpenAttr(true);
      try {
        window.Tawk_API?.showWidget?.();
        window.Tawk_API?.maximize?.();
        setIsChatOpen(true);
        setIsOpening(false);
        pendingOpenRef.current = false;
      } catch {
        // Ignore if widget is still initializing
      }
    };

    const ensureScriptLoaded = () => {
      window.Tawk_API = window.Tawk_API || {};

      const prevOnLoad = window.Tawk_API.onLoad;
      const prevOnChatMaximized = window.Tawk_API.onChatMaximized;
      const prevOnChatMinimized = window.Tawk_API.onChatMinimized;
      const prevOnChatHidden = window.Tawk_API.onChatHidden;

      window.Tawk_API.onLoad = () => {
        if (typeof prevOnLoad === "function") prevOnLoad();
        setIsWidgetReady(true);

        if (!window.matchMedia(TABLET_DESKTOP_QUERY).matches) {
          hideDefaultWidget();
          setIsChatOpen(false);
          setIsOpening(false);
          pendingOpenRef.current = false;
          return;
        }

        if (pendingOpenRef.current) {
          openChatPanel();
        } else {
          hideDefaultWidget();
        }
      };

      window.Tawk_API.onChatMaximized = () => {
        if (typeof prevOnChatMaximized === "function") prevOnChatMaximized();
        if (window.matchMedia(TABLET_DESKTOP_QUERY).matches) {
          setTawkOpenAttr(true);
          setIsChatOpen(true);
          setIsOpening(false);
        } else {
          window.Tawk_API?.minimize?.();
          hideDefaultWidget();
        }
      };

      window.Tawk_API.onChatMinimized = () => {
        if (typeof prevOnChatMinimized === "function") prevOnChatMinimized();
        setIsChatOpen(false);
        setIsOpening(false);
        hideDefaultWidget();
      };

      window.Tawk_API.onChatHidden = () => {
        if (typeof prevOnChatHidden === "function") prevOnChatHidden();
        setIsChatOpen(false);
        setIsOpening(false);
        hideDefaultWidget();
      };

      const existing = document.querySelector(`script[src="${TAWK_SCRIPT_SRC}"]`);
      if (existing) {
        if (typeof window.Tawk_API?.maximize === "function") {
          setIsWidgetReady(true);
          if (window.Tawk_API?.isChatMaximized?.()) {
            setTawkOpenAttr(true);
            setIsChatOpen(true);
          } else {
            hideDefaultWidget();
          }
        }
        return;
      }

      setTawkOpenAttr(false);
      window.Tawk_LoadStart = new Date();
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
      window.Tawk_API?.minimize?.();
      hideDefaultWidget();
      setIsChatOpen(false);
      setIsOpening(false);
    }

    const handleChange = (e: MediaQueryListEvent) => {
      setIsTabletOrDesktop(e.matches);
      if (e.matches) {
        ensureScriptLoaded();
      } else {
        pendingOpenRef.current = false;
        setIsOpening(false);
        setIsChatOpen(false);
        setTawkOpenAttr(false);
        try {
          window.Tawk_API?.minimize?.();
          window.Tawk_API?.hideWidget?.();
        } catch {
          // Ignore
        }
      }
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const handleOpenChat = () => {
    if (!isTabletOrDesktop) return;

    if (isWidgetReady && typeof window.Tawk_API?.maximize === "function") {
      setTawkOpenAttr(true);
      try {
        window.Tawk_API.showWidget?.();
        window.Tawk_API.maximize();
        setIsChatOpen(true);
        setIsOpening(false);
        return;
      } catch {
        // Fall back to queued open
      }
    }

    pendingOpenRef.current = true;
    setIsOpening(true);
  };

  if (!isTabletOrDesktop || isChatOpen) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={handleOpenChat}
      aria-label="Abrir chat de soporte"
      title="Chat en vivo"
      className={`hidden md:flex fixed right-4 z-50 w-14 h-14 rounded-full bg-[#3E4528] hover:bg-[#2E341D] text-white items-center justify-center shadow-[0_8px_24px_rgba(20,16,12,0.28)] border border-white/15 motion-safe:animate-bounce hover:animate-none hover:scale-105 active:scale-95 transition-all cursor-pointer ${
        isAdminRoute ? "bottom-5" : "bottom-20"
      }`}
    >
      {isOpening ? (
        <Loader2 className="w-6 h-6 animate-spin" strokeWidth={2} />
      ) : (
        <MessageCircle className="w-6 h-6" strokeWidth={2} />
      )}
    </button>
  );
}
