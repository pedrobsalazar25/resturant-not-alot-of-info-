import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Copy,
  CopyCheck,
  Landmark,
  IdCard,
  Banknote,
  ShoppingBag,
  Trash2,
  Hash,
  Truck,
  Tag,
  Mail,
  UserCheck,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useBusiness } from "@/context/BusinessContext";
import {
  getTransferenciaCredentials,
  getZelleCredentials,
} from "@/lib/checkoutConfig";
import type { PagoMovilOrderState } from "@/pages/PagoMovilPage";

interface PaymentDetailsPageProps {
  method: "transferencia" | "zelle";
}

type CopyFieldKey =
  | "bank"
  | "accountType"
  | "accountNumber"
  | "idNumber"
  | "beneficiaryName"
  | "email"
  | "accountHolder"
  | "amount"
  | "all";

async function writeTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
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

function appendConfirmationToWhatsappUrl(
  baseUrl: string,
  method: "transferencia" | "zelle",
  confirmationValue: string
): string {
  const clean = confirmationValue.trim();
  if (!clean) return baseUrl;
  try {
    const url = new URL(baseUrl);
    const existingText = url.searchParams.get("text") || "";
    const label =
      method === "zelle"
        ? `💵 *Titular / Confirmación Zelle:* ${clean}`
        : `🔢 *Referencia Transferencia (últimos 4 dígitos):* ${clean}`;
    url.searchParams.set("text", existingText ? `${existingText}\n${label}` : label);
    return url.toString();
  } catch {
    return baseUrl;
  }
}

const PaymentDetailsPage = ({ method }: PaymentDetailsPageProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, totalPrice, totalItems, clearCart } = useCart();
  const { bcvRate, convertToVES } = useCurrency();
  const { activeBusiness } = useBusiness();

  const orderState = (location.state as PagoMovilOrderState | null) ?? null;

  const [copiedField, setCopiedField] = useState<CopyFieldKey | null>(null);
  const [confirmationInput, setConfirmationInput] = useState("");
  const copyTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCopiedField(null);
    setConfirmationInput("");
  }, [method]);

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

  const transferenciaCreds = useMemo(
    () => getTransferenciaCredentials(businessSlug),
    [businessSlug]
  );
  const zelleCreds = useMemo(() => getZelleCredentials(businessSlug), [businessSlug]);

  const hasLiveCart = items.length > 0 && totalPrice > 0;
  const snapshotBaseSubtotal = orderState?.subtotalUsd ?? orderState?.totalUsd ?? 0;
  const matchesOrderSnapshot =
    orderState !== null &&
    orderState.totalUsd > 0 &&
    (!hasLiveCart || Math.abs(snapshotBaseSubtotal - totalPrice) < 0.001);

  const effectiveUsd =
    matchesOrderSnapshot && orderState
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

  const copyableVesAmount = effectiveVes.toFixed(2).replace(".", ",");
  const copyableUsdAmount = effectiveUsd.toFixed(2);

  const baseWhatsappUrl = useMemo(() => {
    if (orderState?.whatsappUrl) return orderState.whatsappUrl;
    const methodTitle = method === "zelle" ? "Zelle" : "Transferencia Bancaria";
    const amountSummary =
      method === "zelle"
        ? `$${formattedUsdDisplay} USD (${formattedVesDisplay} Bs.)`
        : `${formattedVesDisplay} Bs. ($${formattedUsdDisplay})`;
    const fallbackText = [
      `Hola *${businessName}*, envío mi comprobante de *${methodTitle}*:`,
      orderState?.customerName ? `Cliente: ${orderState.customerName}` : "",
      `Monto: ${amountSummary}`,
    ]
      .filter(Boolean)
      .join("\n");
    return `https://wa.me/${businessPhone}?text=${encodeURIComponent(fallbackText)}`;
  }, [orderState, method, businessName, businessPhone, formattedUsdDisplay, formattedVesDisplay]);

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

    toast.success(key === "all" ? "Todos los datos copiados" : `${label} copiado`);
  };

  const handleSendWhatsappReceipt = () => {
    if (method === "transferencia" && confirmationInput.length > 0 && confirmationInput.length < 4) {
      toast.error("Completa los 4 últimos dígitos de la referencia o déjalo vacío.");
      inputRef.current?.focus();
      return;
    }
    const targetUrl = appendConfirmationToWhatsappUrl(baseWhatsappUrl, method, confirmationInput);
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const handleManualClearCart = () => {
    clearCart();
    toast.success("Pedido vaciado del carrito");
    navigate(`/b/${businessSlug}/cocina`);
  };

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
          Agrega platos a tu pedido en {businessName} y selecciona{" "}
          {method === "zelle" ? "Zelle" : "Transferencia"} al finalizar.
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

  const isZelle = method === "zelle";
  const pageTitle = isZelle ? "Datos para Zelle" : "Datos de Transferencia";
  const isCustomAccount = isZelle ? zelleCreds.isCustom : transferenciaCreds.isCustom;

  const credentialRows: Array<{
    key: CopyFieldKey;
    label: string;
    displayValue: string;
    copyValue: string;
    helper?: string;
    icon: typeof Landmark;
  }> = isZelle
    ? [
        {
          key: "email",
          label: "Correo Zelle",
          displayValue: zelleCreds.email,
          copyValue: zelleCreds.email,
          icon: Mail,
        },
        {
          key: "accountHolder",
          label: "Titular de la cuenta",
          displayValue: zelleCreds.accountHolder,
          copyValue: zelleCreds.accountHolder,
          icon: UserCheck,
        },
        {
          key: "bank",
          label: "Banco en EE. UU.",
          displayValue: zelleCreds.bankName,
          copyValue: zelleCreds.bankName,
          icon: Landmark,
        },
        {
          key: "amount",
          label: "Monto en USD",
          displayValue: `$${formattedUsdDisplay} USD`,
          copyValue: copyableUsdAmount,
          helper: `Se copia como "${copyableUsdAmount}" listo para pegar en Zelle`,
          icon: Banknote,
        },
      ]
    : [
        {
          key: "bank",
          label: "Banco",
          displayValue: `${transferenciaCreds.bank} · ${transferenciaCreds.accountType}`,
          copyValue: transferenciaCreds.bank,
          icon: Landmark,
        },
        {
          key: "accountNumber",
          label: "Número de Cuenta",
          displayValue: transferenciaCreds.accountNumber,
          copyValue: transferenciaCreds.accountNumber,
          icon: CreditCard,
        },
        {
          key: "idNumber",
          label: "Cédula / RIF",
          displayValue: transferenciaCreds.idNumber,
          copyValue: transferenciaCreds.idNumber,
          icon: IdCard,
        },
        {
          key: "beneficiaryName",
          label: "Beneficiario",
          displayValue: transferenciaCreds.beneficiaryName,
          copyValue: transferenciaCreds.beneficiaryName,
          icon: UserCheck,
        },
        {
          key: "amount",
          label: "Monto en Bolívares",
          displayValue: `${formattedVesDisplay} Bs.`,
          copyValue: copyableVesAmount,
          helper: `Se copia como "${copyableVesAmount}" listo para tu app bancaria`,
          icon: Banknote,
        },
      ];

  const allDetailsText = isZelle
    ? [
        `Zelle - ${businessName}`,
        `Correo: ${zelleCreds.email}`,
        `Titular: ${zelleCreds.accountHolder}`,
        `Banco: ${zelleCreds.bankName}`,
        `Monto: $${copyableUsdAmount} USD`,
      ].join("\n")
    : [
        `Transferencia Bancaria - ${businessName}`,
        `Banco: ${transferenciaCreds.bank} (${transferenciaCreds.accountType})`,
        `Cuenta: ${transferenciaCreds.accountNumber}`,
        `Cédula/RIF: ${transferenciaCreds.idNumber}`,
        `Titular: ${transferenciaCreds.beneficiaryName}`,
        `Monto: ${copyableVesAmount} Bs.`,
      ].join("\n");

  const isPartialTransferRef =
    !isZelle && confirmationInput.length > 0 && confirmationInput.length < 4;
  const isCompleteTransferRef = !isZelle && confirmationInput.length === 4;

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
              {pageTitle}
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
                {isZelle ? "Total a enviar por Zelle" : "Total a transferir"}
              </p>
              <p className="font-heading text-3xl font-bold text-[#1F1D1A] mt-1 tabular-nums leading-tight">
                {isZelle ? `$${formattedUsdDisplay} USD` : `${formattedVesDisplay} Bs.`}
              </p>
              <p className="text-xs font-body text-[#6E6A63] mt-1 tabular-nums">
                {isZelle
                  ? `Equivalente a ${formattedVesDisplay} Bs. · Tasa BCV: ${formattedRateDisplay} Bs./$`
                  : `Equivalente a $${formattedUsdDisplay} USD · Tasa BCV: ${formattedRateDisplay} Bs./$`}
              </p>
            </div>
            {isCustomAccount && (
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

        {/* Credential Rows + Copy All Button */}
        <div className="bg-white border border-[#EAE5DC] rounded-2xl divide-y divide-[#EAE5DC] shadow-[0_2px_14px_rgba(28,22,18,0.05)] overflow-hidden">
          {credentialRows.map((row) => {
            const Icon = row.icon;
            const isCopied = copiedField === row.key;

            return (
              <div key={row.key} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-[#3E4528] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-body font-medium text-[#7A746B]">
                      {row.label}
                    </p>
                    <p className="text-sm sm:text-base font-body font-bold text-[#1F1D1A] mt-0.5 tabular-nums break-all">
                      {row.displayValue}
                    </p>
                    {row.helper && (
                      <p className="text-[11px] font-body text-[#6E6A63] mt-0.5">{row.helper}</p>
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
              onClick={() => handleCopy("all", allDetailsText, "Todos los datos")}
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

        {/* Confirmation Input */}
        <div className="bg-white border border-[#EAE5DC] rounded-2xl p-4 shadow-[0_2px_14px_rgba(28,22,18,0.05)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="payment-confirmation-input"
              className="flex items-center gap-2 text-xs font-body font-semibold text-[#1F1D1A]"
            >
              <Hash className="w-4 h-4 text-[#C85A2B]" />
              <span>
                {isZelle
                  ? "Titular o código de confirmación Zelle"
                  : "Últimos 4 dígitos de referencia"}
              </span>
            </label>
            {!isZelle && (
              <span
                className={`text-[11px] font-mono font-semibold tabular-nums ${
                  isCompleteTransferRef
                    ? "text-[#3E4528]"
                    : isPartialTransferRef
                      ? "text-[#C85A2B]"
                      : "text-[#8A847B]"
                }`}
              >
                {confirmationInput.length}/4
              </span>
            )}
          </div>

          {isZelle ? (
            <input
              ref={inputRef}
              id="payment-confirmation-input"
              type="text"
              placeholder="Ej. María Pérez o #ZELLE123"
              value={confirmationInput}
              onChange={(e) => setConfirmationInput(e.target.value)}
              className="w-full min-h-[48px] bg-[#FAF8F4] border border-[#E2DDD2] focus:border-[#3E4528] rounded-xl px-4 py-2.5 text-sm font-body text-[#1F1D1A] placeholder-[#9A948B] outline-none transition-colors"
            />
          ) : (
            <input
              ref={inputRef}
              id="payment-confirmation-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              placeholder="0000"
              value={confirmationInput}
              onChange={(e) => setConfirmationInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
              className={`w-full min-h-[48px] bg-[#FAF8F4] border rounded-xl px-4 py-2.5 text-center font-mono text-lg font-bold tracking-[0.35em] text-[#1F1D1A] placeholder-[#C4BEB3] outline-none transition-colors ${
                isCompleteTransferRef
                  ? "border-[#3E4528] bg-[#3E4528]/5"
                  : isPartialTransferRef
                    ? "border-[#C85A2B]"
                    : "border-[#E2DDD2] focus:border-[#3E4528]"
              }`}
            />
          )}

          <p className="text-[11px] font-body text-[#6E6A63]">
            {isZelle
              ? "Opcional: indica el nombre de la cuenta Zelle emisora o código de confirmación."
              : isPartialTransferRef
                ? "Ingresa los 4 últimos dígitos para incluir la referencia en tu comprobante."
                : isCompleteTransferRef
                  ? `Referencia ••••${confirmationInput} se incluirá automáticamente en WhatsApp.`
                  : "Opcional: escribe los últimos 4 dígitos de la transferencia bancaria."}
          </p>
        </div>

        {/* Instructions & Secondary Actions */}
        <div className="bg-[#FAF8F4] border border-[#E6E0D4] rounded-2xl p-4 space-y-3">
          <p className="text-xs font-body text-[#4D4842] leading-relaxed">
            {isZelle
              ? "Envía el pago desde tu app de Zelle y comparte el comprobante por WhatsApp. Tu carrito permanecerá guardado hasta que decidas vaciarlo."
              : "Realiza la transferencia bancaria con estos datos y envía tu comprobante por WhatsApp. Tu carrito permanecerá intacto hasta que decidas vaciarlo."}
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
              <span>Enviar comprobante por WhatsApp</span>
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

export default PaymentDetailsPage;
