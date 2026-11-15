import { useState, useEffect, useCallback } from "react";
import {
  X,
  Smartphone,
  MessageCircle,
  PackageCheck,
  Users,
  BadgeCheck,
  Sparkles,
  ShoppingBag,
} from "lucide-react";
import { useBusiness } from "@/context/BusinessContext";

const SESSION_STORAGE_TOUR_KEY = "wapedido_welcome_tour_dismissed_v1";

const BENEFITS = [
  {
    icon: MessageCircle,
    text: "Recibir pedidos más organizados por WhatsApp.",
  },
  {
    icon: PackageCheck,
    text: "Gestionar productos, pedidos e inventario.",
  },
  {
    icon: Users,
    text: "Conocer mejor a tus clientes y sus compras.",
  },
  {
    icon: BadgeCheck,
    text: "Vender sin pagar comisiones por pedido.",
  },
];

export const WelcomeTourModal = () => {
  const { activeBusiness } = useBusiness();
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_STORAGE_TOUR_KEY) !== "true";
    } catch {
      return true;
    }
  });
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const handleDismiss = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_STORAGE_TOUR_KEY, "true");
    } catch {
      // ignore storage errors
    }
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleDismiss]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#14100C]/65 backdrop-blur-[3px] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-tour-title"
      onClick={handleDismiss}
    >
      <div
        className="relative w-full max-w-md sm:max-w-lg max-h-[92vh] flex flex-col bg-[#FAF8F4] text-[#1F1D1A] border border-[#E6E0D4] rounded-2xl shadow-[0_24px_70px_rgba(20,16,12,0.42)] overflow-hidden animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#3E4528] via-[#C85A2B] to-[#3E4528] shrink-0" />

        {/* Header Row: Progress Indicator + Close (X) */}
        <div className="flex items-center justify-between px-5 sm:px-7 pt-5 pb-3 border-b border-[#EAE5DC] shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-label={`Paso ${step} de 3`}>
              {[1, 2, 3].map((num) => {
                const isActive = step === num;
                const isCompleted = step > num;
                return (
                  <span
                    key={num}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-7 bg-[#C85A2B]"
                        : isCompleted
                        ? "w-3 bg-[#3E4528]"
                        : "w-2 bg-[#DFDAD0]"
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-[11px] font-body font-semibold uppercase tracking-[0.14em] text-[#7A746B] tabular-nums">
              Paso {step} de 3
            </span>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Cerrar recorrido"
            className="w-8 h-8 rounded-full bg-[#EAE6DC]/80 hover:bg-[#DFDAD0] text-[#4A463F] hover:text-[#1F1D1A] flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Step Content */}
        <div className="px-5 sm:px-7 py-5 sm:py-6 font-body overflow-y-auto">
          {step === 1 && (
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-[#C85A2B] text-xs font-semibold uppercase tracking-[0.14em]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Demo Personalizada Wapedido</span>
              </div>

              <h2
                id="welcome-tour-title"
                className="font-heading text-2xl sm:text-[28px] font-semibold text-[#1F1D1A] leading-tight text-balance"
              >
                ¡Hola, {activeBusiness.name}!
              </h2>

              <p className="text-sm sm:text-[15px] text-[#4A463F] leading-relaxed">
                Preparamos esta página de demostración especialmente para ustedes, para que
                conozcan cómo podría funcionar su restaurante con Wapedido.
              </p>

              {/* Desktop & Tablet only recommendation */}
              <div className="hidden md:flex items-start gap-3 rounded-xl bg-[#F0ECE3] border border-[#E2DCCE] p-3.5 text-[#3B362E]">
                <div className="w-8 h-8 rounded-lg bg-[#3E4528]/10 text-[#3E4528] flex items-center justify-center shrink-0 mt-0.5">
                  <Smartphone className="w-4 h-4" strokeWidth={1.85} />
                </div>
                <p className="text-xs sm:text-[13px] leading-relaxed">
                  Esta página está diseñada principalmente para celulares, que es como normalmente tus
                  clientes harán sus pedidos. ¡Te recomendamos verla desde tu teléfono!
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2
                id="welcome-tour-title"
                className="font-heading text-2xl sm:text-[26px] font-semibold text-[#1F1D1A] leading-tight text-balance"
              >
                ¡Más pedidos, menos complicaciones!
              </h2>

              <p className="text-sm sm:text-[15px] text-[#4A463F] leading-relaxed">
                Con Wapedido, tus clientes pueden elegir sus productos, agregar extras y hacer sus
                pedidos desde un menú digital.
              </p>

              <ul className="space-y-2.5 pt-1">
                {BENEFITS.map(({ icon: Icon, text }) => (
                  <li
                    key={text}
                    className="flex items-center gap-3 rounded-xl bg-white border border-[#EAE5DC] px-3.5 py-2.5 shadow-[0_1px_6px_rgba(28,22,18,0.03)]"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#C85A2B]/12 text-[#C85A2B] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" strokeWidth={1.9} />
                    </span>
                    <span className="text-[13px] sm:text-sm font-medium text-[#1F1D1A] leading-snug">
                      {text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[#3E4528]/10 text-[#3E4528] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" strokeWidth={1.85} />
              </div>

              <h2
                id="welcome-tour-title"
                className="font-heading text-2xl sm:text-[28px] font-semibold text-[#1F1D1A] leading-tight text-balance"
              >
                ¡Ahora te toca probarlo!
              </h2>

              <div className="space-y-2.5 text-sm sm:text-[15px] text-[#4A463F] leading-relaxed">
                <p>
                  Explora el menú, agrega productos al carrito y descubre lo fácil que sería para
                  tus clientes hacer un pedido.
                </p>
                <p className="text-[#3E4528] font-medium bg-[#3E4528]/8 border border-[#3E4528]/15 rounded-xl px-3.5 py-2.5 text-[13px] sm:text-sm">
                  Recuerda: esta es una demostración, así que puedes probarla con tranquilidad.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Buttons */}
        <div className="px-5 sm:px-7 py-4 bg-[#F3EFE7] border-t border-[#E6E0D4] flex items-center justify-between gap-3 font-body">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
              className="px-4 py-2.5 rounded-xl border border-[#D8D1C4] bg-white hover:bg-[#EAE6DC] text-[#3B362E] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              ← Anterior
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev === 1 ? 2 : 3))}
              className="px-5 py-2.5 rounded-xl bg-[#C85A2B] hover:bg-[#A5451C] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer ml-auto"
            >
              Siguiente →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDismiss}
              className="px-5 py-2.5 rounded-xl bg-[#3E4528] hover:bg-[#2E341D] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer ml-auto"
            >
              Explorar mi demo →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default WelcomeTourModal;
