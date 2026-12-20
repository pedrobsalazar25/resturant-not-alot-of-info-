import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Copy,
  CopyCheck,
  Landmark,
  Phone,
  IdCard,
  Banknote,
  ShoppingBag,
  Trash2,
  Hash,
  Truck,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useBusiness } from "@/context/BusinessContext";
import { getPagoMovilCredentials } from "@/lib/checkoutConfig";
import { isVenezuelanBusiness } from "@/lib/adminConfig";

export interface PagoMovilOrderState {
  businessName: string;
  businessSlug: string;
  businessPhone: string;
  customerName: string;
  subtotalUsd?: number;
  discountUsd?: number;
  deliveryFeeUsd?: number;
  zoneLabel?: string;
  promoCode?: string;
  totalUsd: number;
  totalVes: number;
  bcvRate: number;
  whatsappUrl: string;
  itemCount: number;
}

type CopyFieldKey = "bank" | "id" | "phone" | "amount" | "all";

async function writeTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback for restricted iframe contexts
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

function appendReferenceToWhatsappUrl(baseUrl: string, referenceLast4: string): string {
  if (referenceLast4.length !== 4) return baseUrl;
  try {
    const url = new URL(baseUrl);
    const existingText = url.searchParams.get("text") || "";
    const refLine = `🔢 *Referencia Pago Móvil (últimos 4 dígitos):* ${referenceLast4}`;
    url.searchParams.set("text", existingText ? `${existingText}\n${refLine}` : refLine);
    return url.toString();
  } catch {
    return baseUrl;
  }
}

const PagoMovilPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, totalPrice, totalItems, clearCart } = useCart();
  const { bcvRate, convertToVES } = useCurrency();
  const { activeBusiness } = useBusiness();

  const orderState = (location.state as PagoMovilOrderState | null) ?? null;

  const [copiedField, setCopiedField] = useState<CopyFieldKey | null>(null);
  const [referenceLast4, setReferenceLast4] = useState("");
  const copyTimerRef = useRef<number | null>(null);
  const refInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const businessSlug = orderState?.businessSlug || activeBusiness.slug;
  const businessName = orderState?.businessName || activeBusiness.name;
  const businessPhone = orderState?.businessPhone || activeBusiness.phone || "584249147877";
  const isVenezuelanSite = isVenezuelanBusiness(activeBusiness);

  useEffect(() => {
    if (!isVenezuelanSite) {
      navigate(`/b/${businessSlug}/carrito`, { replace: true });
    }
  }, [isVenezuelanSite, businessSlug, navigate]);

  const pagoMovilDetails = useMemo(
    () => getPagoMovilCredentials(businessSlug),
    [businessSlug]
  );

  const hasLiveCart = items.length > 0 && totalPrice > 0;
  const snapshotBaseSubtotal = orderState?.subtotalUsd ?? orderState?.totalUsd ?? 0;
  const matchesOrderSnapshot =
    orderState !== null &&
    orderState.totalUsd > 0 &&
    (!hasLiveCart || Math.abs(snapshotBaseSubtotal - totalPrice) < 0.001);

  const effectiveUsd = matchesOrderSnapshot && orderState
    ? orderState.totalUsd
    : hasLiveCart
      ? totalPrice
      : 0;

  const effectiveRate = orderState?.bcvRate || bcvRate || 75.0;

  const effectiveVes =
    matchesOrderSnapshot && orderState && orderState.totalVes > 0
      ? orderState.totalVes
      : effectiveUsd > 0
        ? convertToVES(effectiveUsd)
        : 0;

  const formattedVesDisplay = effectiveVes.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const formattedUsdDisplay = effectiveUsd.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const formattedRateDisplay = effectiveRate.toLocaleString("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // Plain numeric amount with comma for Venezuelan banking apps (e.g., 1250,50)
  const copyableAmount = effectiveVes.toFixed(2).replace(".", ",");

  const baseWhatsappUrl = useMemo(() => {
    if (orderState?.whatsappUrl) return orderState.whatsappUrl;
    const fallbackWhatsappText = [
      `Hola *${businessName}*, envío mi comprobante de *Pago Móvil*:`,
      orderState?.customerName ? `Cliente: ${orderState.customerName}` : "",
      `Monto: ${formattedVesDisplay} Bs. ($${formattedUsdDisplay})`,
    ]
      .filter(Boolean)
      .join("\n");
    return `https://wa.me/${businessPhone}?text=${encodeURIComponent(fallbackWhatsappText)}`;
  }, [orderState, businessName, businessPhone, formattedVesDisplay, formattedUsdDisplay]);

  const handleCopy = async (key: CopyFieldKey, value: string, label: string) => {
    const ok = await writeTextToClipboard(value);
    if (!ok) {
      toast.error(`No se pudo copiar ${label}. Intenta seleccionarlo manualmente.`);
      return;
    }

    setCopiedField(key);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedField(null);
    }, 2000);

    toast.success(
      key === "all" ? "Todos los datos de Pago Móvil copiados" : `${label} copiado: ${value}`
    );
  };

  const handleSendWhatsappReceipt = () => {
    if (referenceLast4.length > 0 && referenceLast4.length < 4) {
      toast.error("Completa los 4 últimos dígitos de la referencia o déjalo vacío.");
      refInputRef.current?.focus();
      return;
    }
    const targetUrl = appendReferenceToWhatsappUrl(baseWhatsappUrl, referenceLast4);
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const handleManualClearCart = () => {
    clearCart();
    toast.success("Pedido vaciado del carrito");
    navigate(`/b/${businessSlug}/cocina`);
  };

  if (!isVenezuelanSite) {
    return null;
  }

  if (effectiveUsd <= 0) {
    return (
      <div className="pb-24 min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[#F6F4EF] text-[#1F1D1A]">
        <div className="w-16 h-16 rounded-full bg-[#EAE6DC] text-[#3E4528] flex items-center justify-center mb-4">
          <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
        </div>
        <h2 className="font-heading text-2xl font-semibold text-[#1F1D1A]">
          No hay un monto pendiente
        </h2>
        <p className="text-[#6E6A63] text-sm font-body mt-1.5 max-w-xs">
          Agrega platos a tu pedido en {businessName} y selecciona Pago Móvil al finalizar.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/b/${businessSlug}/carrito`)}
            className="min-h-[44px] bg-white border border-[#E2DDD2] text-[#1F1D1A] hover:border-[#3E4528]/40 font-body font-semibold text-xs px-5 py-2.5 rounded-full transition-colors cursor-pointer"
          >
            Ir al carrito
          </button>
          <button
            type="button"
            onClick={() => navigate(`/b/${businessSlug}/cocina`)}
            className="min-h-[44px] bg-[#3E4528] hover:bg-[#2E341D] text-white font-body font-semibold text-xs px-6 py-2.5 rounded-full shadow-md transition-colors cursor-pointer"
          >
            Explorar Menú
          </button>
        </div>
      </div>
    );
  }

  const credentialRows: Array<{
    key: CopyFieldKey;
    label: string;
    displayValue: string;
    copyValue: string;
    helper?: string;
    icon: typeof Landmark;
  }> = [
    {
      key: "bank",
      label: "Banco",
      displayValue: pagoMovilDetails.bank,
      copyValue: pagoMovilDetails.bank,
      icon: Landmark,
    },
    {
      key: "id",
      label: "Cédula de Identidad",
      displayValue: pagoMovilDetails.idNumber,
      copyValue: pagoMovilDetails.idNumber,
      icon: IdCard,
    },
    {
      key: "phone",
      label: "Número de Teléfono",
      displayValue: pagoMovilDetails.phone,
      copyValue: pagoMovilDetails.phone,
      icon: Phone,
    },
    {
      key: "amount",
      label: "Monto en Bolívares",
      displayValue: `${formattedVesDisplay} Bs.`,
      copyValue: copyableAmount,
      helper: `Se copia como "${copyableAmount}" listo para pegar en tu app bancaria`,
      icon: Banknote,
    },
  ];

  const isPartialReference = referenceLast4.length > 0 && referenceLast4.length < 4;
  const isCompleteReference = referenceLast4.length === 4;

  return (
    <div className="pb-28 min-h-screen bg-[#F6F4EF] text-[#1F1D1A]">
      {/* Compact Sticky Top Bar */}
      <div className="sticky top-0 z-20 px-4 py-3 flex items-center justify-between border-b border-[#E6E0D4] bg-[#FAF8F4]/95 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(`/b/${businessSlug}/carrito`)}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#E6E0D4] text-[#1F1D1A] flex items-center justify-center hover:border-[#3E4528]/40 transition-colors shrink-0 cursor-pointer"
            aria-label="Volver al carrito"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          </button>
          <div className="min-w-0">
            <h1 className="font-heading text-lg font-semibold text-[#1F1D1A] truncate">
              Datos de Pago Móvil
            </h1>
            <p className="text-[11px] text-[#7A746B] font-body truncate">{businessName}</p>
          </div>
        </div>
        {hasLiveCart && (
          <span className="text-[11px] font-body font-medium text-[#3E4528] bg-[#EAE6DC] px-2.5 py-1 rounded-full shrink-0 tabular-nums">
            {totalItems} {totalItems === 1 ? "producto" : "productos"}
          </span>
        )}
      </div>

      <div className="px-4 mt-5 space-y-4 animate-fade-up">
        {/* Order Total Banner */}
        <div className="bg-white border border-[#EAE5DC] rounded-2xl p-5 shadow-[0_2px_14px_rgba(28,22,18,0.05)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] font-body font-semibold text-[#C85A2B]">
                Total a transferir
              </p>
              <p className="font-heading text-3xl font-bold text-[#1F1D1A] mt-1 tabular-nums leading-tight">
                {formattedVesDisplay} Bs.
              </p>
              <p className="text-xs font-body text-[#6E6A63] mt-1 tabular-nums">
                Equivalente a ${formattedUsdDisplay} USD · Tasa BCV: {formattedRateDisplay} Bs./$
              </p>
            </div>
            {pagoMovilDetails.isCustom && (
              <span className="text-[10px] font-body font-semibold text-[#3E4528] bg-[#3E4528]/10 px-2.5 py-1 rounded-full shrink-0">
                Cuenta del local
              </span>
            )}
          </div>

          {(orderState?.zoneLabel || orderState?.promoCode) && (
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-body">
              {orderState.promoCode && (orderState.discountUsd ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#3E4528]/10 text-[#3E4528] font-medium tabular-nums">
                  <Tag className="w-3 h-3" />
                  <span>
                    Promo {orderState.promoCode}: -${(orderState.discountUsd ?? 0).toFixed(2)}
                  </span>
                </span>
              )}
              {orderState.zoneLabel && (orderState.deliveryFeeUsd ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAE6DC] text-[#4D4842] font-medium tabular-nums">
                  <Truck className="w-3 h-3" />
                  <span>
                    {orderState.zoneLabel}: +${(orderState.deliveryFeeUsd ?? 0).toFixed(2)}
                  </span>
                </span>
              )}
            </div>
          )}

          {orderState?.customerName && (
            <div className="mt-4 pt-3 border-t border-[#EAE5DC] flex flex-wrap items-center justify-between gap-2 text-xs font-body text-[#4D4842]">
              <span>
                Pedido a nombre de{" "}
                <strong className="font-semibold text-[#1F1D1A]">{orderState.customerName}</strong>
              </span>
              <span className="text-[#3E4528] font-medium">Tu carrito sigue guardado</span>
            </div>
          )}
        </div>

        {/* Credential Rows with Copiar Buttons */}
        <div className="bg-white border border-[#EAE5DC] rounded-2xl divide-y divide-[#EAE5DC] shadow-[0_2px_14px_rgba(28,22,18,0.05)] overflow-hidden">
          {credentialRows.map((row) => {
            const Icon = row.icon;
            const isCopied = copiedField === row.key;

            return (
              <div
                key={row.key}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-[#3E4528] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-body font-medium text-[#7A746B]">
                      {row.label}
                    </p>
                    <p className="text-base font-body font-bold text-[#1F1D1A] mt-0.5 tabular-nums break-words">
                      {row.displayValue}
                    </p>
                    {row.helper && (
                      <p className="text-[11px] font-body text-[#6E6A63] mt-0.5">
                        {row.helper}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(row.key, row.copyValue, row.label)}
                  className={`min-h-[44px] px-4 rounded-xl font-body font-semibold text-xs flex items-center justify-center gap-1.5 shrink-0 transition-all cursor-pointer active:scale-[0.98] ${
                    isCopied
                      ? "bg-[#C85A2B] text-white shadow-sm"
                      : "bg-[#3E4528] hover:bg-[#2E341D] text-white shadow-sm"
                  }`}
                  aria-label={`Copiar ${row.label}`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" strokeWidth={2.25} />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}

          <div className="p-3.5 bg-[#FAF8F4]">
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  "all",
                  [
                    `Pago Móvil - ${businessName}`,
                    `Banco: ${pagoMovilDetails.bank}`,
                    `Cédula: ${pagoMovilDetails.idNumber}`,
                    `Teléfono: ${pagoMovilDetails.phone}`,
                    `Monto: ${copyableAmount} Bs.`,
                  ].join("\n"),
                  "Todos los datos"
                )
              }
              className={`w-full min-h-[44px] px-4 rounded-xl border font-body font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                copiedField === "all"
                  ? "bg-[#C85A2B] border-[#C85A2B] text-white"
                  : "bg-white border-[#DCD6C8] hover:border-[#3E4528]/45 text-[#1F1D1A]"
              }`}
            >
              {copiedField === "all" ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={2.25} />
                  <span>Todos los datos copiados</span>
                </>
              ) : (
                <>
                  <CopyCheck className="w-4 h-4 text-[#3E4528]" strokeWidth={2} />
                  <span>Copiar todos los datos</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4-Digit Reference Number Card */}
        <div className="bg-white border border-[#EAE5DC] rounded-2xl p-4 shadow-[0_2px_14px_rgba(28,22,18,0.05)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="pago-movil-ref-last4"
              className="flex items-center gap-2 text-xs font-body font-semibold text-[#1F1D1A]"
            >
              <Hash className="w-4 h-4 text-[#C85A2B]" />
              <span>Últimos 4 dígitos de referencia</span>
            </label>
            <span
              className={`text-[11px] font-mono font-semibold tabular-nums ${
                isCompleteReference
                  ? "text-[#3E4528]"
                  : isPartialReference
                    ? "text-[#C85A2B]"
                    : "text-[#8A847B]"
              }`}
            >
              {referenceLast4.length}/4
            </span>
          </div>

          <input
            ref={refInputRef}
            id="pago-movil-ref-last4"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            placeholder="0000"
            value={referenceLast4}
            onChange={(e) => setReferenceLast4(e.target.value.replace(/\D/g, "").slice(0, 4))}
            className={`w-full min-h-[48px] bg-[#FAF8F4] border rounded-xl px-4 py-2.5 text-center font-mono text-lg font-bold tracking-[0.35em] text-[#1F1D1A] placeholder-[#C4BEB3] outline-none transition-colors ${
              isCompleteReference
                ? "border-[#3E4528] bg-[#3E4528]/5"
                : isPartialReference
                  ? "border-[#C85A2B]"
                  : "border-[#E2DDD2] focus:border-[#3E4528]"
            }`}
          />

          <p
            className={`text-[11px] font-body ${
              isPartialReference
                ? "text-[#C85A2B] font-medium"
                : isCompleteReference
                  ? "text-[#3E4528] font-medium"
                  : "text-[#6E6A63]"
            }`}
          >
            {isPartialReference
              ? "Ingresa los 4 últimos dígitos para incluir la referencia en tu comprobante."
              : isCompleteReference
                ? `Referencia ••••${referenceLast4} se incluirá automáticamente al enviar por WhatsApp.`
                : "Opcional: escribe los últimos 4 dígitos de tu operación para agilizar la verificación."}
          </p>
        </div>

        {/* Instructions & Secondary Actions */}
        <div className="bg-[#FAF8F4] border border-[#E6E0D4] rounded-2xl p-4 space-y-3">
          <p className="text-xs font-body text-[#4D4842] leading-relaxed">
            Realiza la transferencia desde tu banco usando estos datos y envía tu comprobante por
            WhatsApp. Tu carrito permanecerá intacto hasta que decidas vaciarlo.
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleSendWhatsappReceipt}
              className="flex-1 min-h-[48px] px-5 rounded-full bg-[#3E4528] hover:bg-[#2E341D] text-white font-body font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              <span>
                {isCompleteReference
                  ? `Enviar comprobante (Ref. ${referenceLast4})`
                  : "Enviar comprobante por WhatsApp"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate(`/b/${businessSlug}/carrito`)}
              className="min-h-[48px] px-5 rounded-full bg-white border border-[#E2DDD2] hover:border-[#3E4528]/40 text-[#1F1D1A] font-body font-semibold text-xs flex items-center justify-center transition-colors cursor-pointer"
            >
              Volver al carrito
            </button>
          </div>

          {hasLiveCart && (
            <button
              type="button"
              onClick={handleManualClearCart}
              className="w-full min-h-[44px] px-4 rounded-full text-[#C85A2B] hover:text-[#A5451C] hover:bg-[#EAE6DC]/50 font-body font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Ya pagué · Vaciar carrito manualmente</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PagoMovilPage;
