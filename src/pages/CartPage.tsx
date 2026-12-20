import { useNavigate } from "react-router-dom";
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, Tag, Truck, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useBusiness } from "@/context/BusinessContext";
import type { PagoMovilOrderState } from "@/pages/PagoMovilPage";
import { isVenezuelanBusiness } from "@/lib/adminConfig";
import {
  UNIVERSAL_DELIVERY_ZONES,
  calculateCheckoutTotals,
  validatePromoCodeForCheckout,
  type DeliveryZoneOption,
  type PromoCodeRule,
} from "@/lib/checkoutConfig";

type PaymentMethod = "Efectivo" | "Transferencia" | "Pago Móvil" | "Zelle";
type OrderType = "Delivery" | "Para Llevar / Pickup" | "Consumo en el Local";

const CartPage = () => {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, clearCart, totalPrice } = useCart();
  const { formatDualPrice, bcvRate } = useCurrency();
  const { activeBusiness } = useBusiness();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("Delivery");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [selectedZoneId, setSelectedZoneId] = useState<DeliveryZoneOption["id"]>("zona-1");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCodeRule | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Efectivo");

  const isVenezuelanSite = useMemo(
    () => isVenezuelanBusiness(activeBusiness),
    [activeBusiness]
  );

  const availablePaymentMethods = useMemo<PaymentMethod[]>(
    () =>
      isVenezuelanSite
        ? ["Efectivo", "Pago Móvil", "Transferencia", "Zelle"]
        : ["Efectivo", "Transferencia", "Zelle"],
    [isVenezuelanSite]
  );

  useEffect(() => {
    if (!isVenezuelanSite && paymentMethod === "Pago Móvil") {
      setPaymentMethod("Efectivo");
    }
  }, [isVenezuelanSite, paymentMethod]);

  const phone = activeBusiness.phone || "584249147877";
  const effectiveRate = bcvRate || 75.0;

  const checkoutTotals = useMemo(
    () =>
      calculateCheckoutTotals({
        subtotalUsd: totalPrice,
        isDelivery: orderType === "Delivery",
        zoneId: selectedZoneId,
        appliedPromo,
        bcvRate: effectiveRate,
      }),
    [totalPrice, orderType, selectedZoneId, appliedPromo, effectiveRate]
  );

  const handleApplyPromo = () => {
    const result = validatePromoCodeForCheckout(promoInput, activeBusiness.slug);
    if (!result.valid) {
      setPromoError(result.error);
      toast.error(result.error);
      return;
    }
    setAppliedPromo(result.rule);
    setPromoError(null);
    setPromoInput("");
    toast.success(`Código ${result.rule.code} aplicado`);
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoError(null);
  };

  const handleCheckout = () => {
    if (!customerName.trim()) return;

    const itemLines = items
      .map((ci) => {
        const itemDual = formatDualPrice(ci.item.price * ci.quantity);
        const noteSuffix = ci.note ? ` — Nota: ${ci.note}` : "";
        return `- ${ci.item.name} x${ci.quantity} (${itemDual.full})${noteSuffix}`;
      })
      .join("\n");

    const subtotalDual = formatDualPrice(checkoutTotals.subtotalUsd);
    const totalDual = formatDualPrice(checkoutTotals.finalTotalUsd);
    const rateText = bcvRate
      ? ` (Tasa oficial BCV: ${bcvRate.toLocaleString("es-VE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} Bs./$)`
      : "";

    const discountLine =
      appliedPromo && checkoutTotals.discountUsd > 0
        ? `🏷️ *Descuento (${appliedPromo.code}):* -${formatDualPrice(checkoutTotals.discountUsd).full}`
        : "";

    const deliveryLine =
      orderType === "Delivery" && checkoutTotals.selectedZone
        ? `🛵 *Delivery (${checkoutTotals.selectedZone.label} · ${checkoutTotals.selectedZone.description}):* +${formatDualPrice(checkoutTotals.deliveryFeeUsd).full}`
        : "";

    const message = [
      `🍽️ *Nuevo Pedido para ${activeBusiness.name}*`,
      ``,
      `👤 *Cliente:* ${customerName}`,
      customerPhone ? `📞 *Teléfono:* ${customerPhone}` : "",
      `📍 *Tipo:* ${orderType}`,
      orderType === "Delivery" && checkoutTotals.selectedZone
        ? `🗺️ *Zona:* ${checkoutTotals.selectedZone.label} ($${checkoutTotals.selectedZone.feeUsd.toFixed(2)})`
        : "",
      orderType === "Delivery" && deliveryAddress ? `🏠 *Dirección:* ${deliveryAddress}` : "",
      notes ? `📝 *Notas:* ${notes}` : "",
      ``,
      `📋 *Detalle del Pedido:*`,
      itemLines,
      ``,
      `🧾 *Subtotal:* ${subtotalDual.full}`,
      discountLine,
      deliveryLine,
      `💰 *Total a pagar:* ${totalDual.full}${rateText}`,
      `💳 *Método de Pago:* ${paymentMethod}`,
    ]
      .filter(Boolean)
      .join("\n");

    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");

    if (
      paymentMethod === "Pago Móvil" ||
      paymentMethod === "Transferencia" ||
      paymentMethod === "Zelle"
    ) {
      const orderSnapshot: PagoMovilOrderState = {
        businessName: activeBusiness.name,
        businessSlug: activeBusiness.slug,
        businessPhone: phone,
        customerName: customerName.trim(),
        subtotalUsd: checkoutTotals.subtotalUsd,
        discountUsd: checkoutTotals.discountUsd,
        deliveryFeeUsd: checkoutTotals.deliveryFeeUsd,
        zoneLabel: checkoutTotals.selectedZone
          ? `${checkoutTotals.selectedZone.label} (${checkoutTotals.selectedZone.description})`
          : undefined,
        promoCode: appliedPromo?.code,
        totalUsd: checkoutTotals.finalTotalUsd,
        totalVes: checkoutTotals.finalTotalVes,
        bcvRate: effectiveRate,
        whatsappUrl,
        itemCount: items.reduce((sum, ci) => sum + ci.quantity, 0),
      };
      const targetSubRoute =
        paymentMethod === "Pago Móvil"
          ? "pago-movil"
          : paymentMethod === "Transferencia"
            ? "transferencia"
            : "zelle";
      navigate(`/b/${activeBusiness.slug}/${targetSubRoute}`, { state: orderSnapshot });
    }
  };

  if (items.length === 0) {
    return (
      <div className="pb-24 min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[#F6F4EF] text-[#1F1D1A]">
        <div className="w-16 h-16 rounded-full bg-[#EAE6DC] text-[#3E4528] flex items-center justify-center mb-4">
          <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
        </div>
        <h2 className="font-heading text-2xl font-semibold text-[#1F1D1A]">Tu pedido está vacío</h2>
        <p className="text-[#6E6A63] text-sm font-body mt-1.5 max-w-xs">
          Explora los platos de {activeBusiness.name} y agrega tus favoritos
        </p>
        <button
          onClick={() => navigate(`/b/${activeBusiness.slug}/cocina`)}
          className="mt-6 bg-[#3E4528] hover:bg-[#2E341D] text-white font-body font-semibold text-xs px-6 py-3 rounded-full shadow-md transition-colors cursor-pointer"
        >
          Explorar Menú
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24 min-h-screen bg-[#F6F4EF] text-[#1F1D1A]">
      {/* Header */}
      <div className="px-4 py-4 flex items-center justify-between border-b border-[#E6E0D4] bg-[#FAF8F4]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full bg-white border border-[#E6E0D4] text-[#1F1D1A] flex items-center justify-center hover:border-[#3E4528]/40 transition-colors cursor-pointer"
            aria-label="Volver"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          </button>
          <div>
            <h1 className="font-heading text-xl font-semibold text-[#1F1D1A]">Tu Pedido</h1>
            <p className="text-[11px] text-[#7A746B] font-body">{activeBusiness.name}</p>
          </div>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-[#C85A2B] hover:text-[#A5451C] font-body font-semibold transition-colors cursor-pointer"
        >
          Vaciar
        </button>
      </div>

      {/* Items list */}
      <div className="px-4 mt-4 space-y-3">
        {items.map((ci) => (
          <div
            key={ci.lineKey}
            className="flex items-center gap-3 p-3 bg-white border border-[#EAE5DC] rounded-2xl shadow-[0_2px_10px_rgba(28,22,18,0.03)]"
          >
            <img
              src={ci.item.image}
              alt={ci.item.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#EAE6DC]"
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-heading text-sm font-semibold truncate text-[#1F1D1A]">
                {ci.item.name}
              </h4>
              {ci.note && (
                <p className="text-[11px] font-body text-[#C85A2B] mt-0.5 line-clamp-2">
                  Nota: {ci.note}
                </p>
              )}
              <div className="flex items-baseline gap-1.5 mt-0.5 tabular-nums">
                <span className="text-[#3E4528] text-xs font-bold font-body">
                  {formatDualPrice(ci.item.price).primary}
                </span>
                <span className="text-[#8A847B] text-[10px] font-body">
                  · {formatDualPrice(ci.item.price).secondary}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <button
                  onClick={() => updateQuantity(ci.lineKey, ci.quantity - 1)}
                  className="w-7 h-7 rounded-full bg-[#EAE6DC] text-[#1F1D1A] flex items-center justify-center hover:bg-[#DFDAD0] cursor-pointer"
                  aria-label="Reducir cantidad"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-xs font-bold font-body w-5 text-center tabular-nums">
                  {ci.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(ci.lineKey, ci.quantity + 1)}
                  className="w-7 h-7 rounded-full bg-[#EAE6DC] text-[#1F1D1A] flex items-center justify-center hover:bg-[#DFDAD0] cursor-pointer"
                  aria-label="Aumentar cantidad"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
            <button
              onClick={() => removeItem(ci.lineKey)}
              className="text-[#9A948B] hover:text-[#C85A2B] p-1.5 transition-colors cursor-pointer"
              aria-label={`Eliminar ${ci.item.name}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Customer & Delivery Form */}
      <div className="px-4 mt-6">
        <div className="bg-white border border-[#EAE5DC] rounded-2xl p-4 space-y-3.5 shadow-[0_2px_10px_rgba(28,22,18,0.03)]">
          <h3 className="font-heading text-base font-semibold text-[#1F1D1A]">
            Datos para la entrega
          </h3>

          <div>
            <label className="block text-xs font-body font-medium text-[#4D4842] mb-1">
              Nombre Completo *
            </label>
            <input
              type="text"
              placeholder="¿A nombre de quién es el pedido?"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full bg-[#FAF8F4] border border-[#E2DDD2] focus:border-[#3E4528] rounded-xl px-3 py-2.5 text-xs text-[#1F1D1A] placeholder-[#9A948B] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-body font-medium text-[#4D4842] mb-1">
              Teléfono (opcional)
            </label>
            <input
              type="text"
              placeholder="Número de contacto"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full bg-[#FAF8F4] border border-[#E2DDD2] focus:border-[#3E4528] rounded-xl px-3 py-2.5 text-xs text-[#1F1D1A] placeholder-[#9A948B] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-body font-medium text-[#4D4842] mb-1.5">
              Tipo de Pedido
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(["Delivery", "Para Llevar / Pickup", "Consumo en el Local"] as OrderType[]).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrderType(type)}
                    className={`py-2 px-1.5 text-[11px] font-body rounded-full transition-colors truncate cursor-pointer ${
                      orderType === type
                        ? "bg-[#3E4528] text-white font-semibold"
                        : "bg-[#EAE6DC] text-[#4A463F] hover:bg-[#DFDAD0]"
                    }`}
                  >
                    {type}
                  </button>
                )
              )}
            </div>
          </div>

          {orderType === "Delivery" && (
            <>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-body font-medium text-[#4D4842] mb-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#C85A2B]" />
                  <span>Zona de Delivery</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {UNIVERSAL_DELIVERY_ZONES.map((zone) => {
                    const isSelected = selectedZoneId === zone.id;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => setSelectedZoneId(zone.id)}
                        className={`min-h-[48px] py-2 px-2 rounded-xl border text-center transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#3E4528] border-[#3E4528] text-white"
                            : "bg-[#FAF8F4] border-[#E2DDD2] text-[#1F1D1A] hover:border-[#3E4528]/40"
                        }`}
                      >
                        <span className="block text-[11px] font-body font-semibold leading-tight">
                          {zone.label}
                        </span>
                        <span
                          className={`block text-[10px] font-body mt-0.5 tabular-nums ${
                            isSelected ? "text-white/85" : "text-[#6E6A63]"
                          }`}
                        >
                          {zone.description} · ${zone.feeUsd.toFixed(0)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-body font-medium text-[#4D4842] mb-1">
                  Dirección de Entrega
                </label>
                <input
                  type="text"
                  placeholder="Urbanización, edificio, punto de referencia"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#E2DDD2] focus:border-[#3E4528] rounded-xl px-3 py-2.5 text-xs text-[#1F1D1A] placeholder-[#9A948B] outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-body font-medium text-[#4D4842] mb-1.5">
              Método de Pago
            </label>
            <div
              className={`grid gap-1.5 ${
                availablePaymentMethods.length === 3 ? "grid-cols-3" : "grid-cols-2"
              }`}
            >
              {availablePaymentMethods.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`py-2 text-xs font-body rounded-full transition-colors cursor-pointer ${
                    paymentMethod === m
                      ? "bg-[#3E4528] text-white font-semibold"
                      : "bg-[#EAE6DC] text-[#4A463F] hover:bg-[#DFDAD0]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-body font-medium text-[#4D4842] mb-1">
              Notas especiales (opcional)
            </label>
            <input
              type="text"
              placeholder="Sin cebolla, salsas extras, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#FAF8F4] border border-[#E2DDD2] focus:border-[#3E4528] rounded-xl px-3 py-2.5 text-xs text-[#1F1D1A] placeholder-[#9A948B] outline-none"
            />
          </div>

          {/* Promo Code Box */}
          <div className="pt-1 border-t border-[#EAE5DC]">
            <label className="flex items-center gap-1.5 text-xs font-body font-medium text-[#4D4842] mb-1.5">
              <Tag className="w-3.5 h-3.5 text-[#C85A2B]" />
              <span>Código promocional (opcional)</span>
            </label>

            {appliedPromo ? (
              <div className="flex items-center justify-between gap-2 bg-[#3E4528]/10 border border-[#3E4528]/30 rounded-xl px-3 py-2.5 text-xs">
                <div className="min-w-0">
                  <span className="font-mono font-bold text-[#3E4528]">
                    {appliedPromo.code}
                  </span>
                  <span className="text-[#4D4842] ml-2 tabular-nums">
                    ({appliedPromo.discountType === "percent"
                      ? `${appliedPromo.value}% OFF`
                      : `-$${appliedPromo.value.toFixed(2)} USD`}
                    )
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemovePromo}
                  className="inline-flex items-center gap-1 text-[#C85A2B] hover:text-[#A5451C] font-semibold shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Quitar</span>
                </button>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ej. BIENVENIDO10"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value.toUpperCase());
                      if (promoError) setPromoError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyPromo();
                      }
                    }}
                    className="flex-1 min-h-[44px] bg-[#FAF8F4] border border-[#E2DDD2] focus:border-[#3E4528] rounded-xl px-3 py-2 text-xs font-mono uppercase text-[#1F1D1A] placeholder-[#9A948B] outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="min-h-[44px] px-4 rounded-xl bg-[#EAE6DC] hover:bg-[#DFDAD0] text-[#1F1D1A] font-body font-semibold text-xs transition-colors shrink-0 cursor-pointer"
                  >
                    Aplicar
                  </button>
                </div>
                {promoError && (
                  <p className="text-[11px] font-body text-[#C85A2B]">{promoError}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Summary & Checkout CTA */}
      <div className="px-4 mt-5">
        <div className="bg-white border border-[#EAE5DC] rounded-2xl p-4 space-y-2 shadow-[0_2px_14px_rgba(28,22,18,0.05)]">
          <div className="flex justify-between text-xs text-[#6E6A63] tabular-nums">
            <span>Subtotal</span>
            <span>{formatDualPrice(checkoutTotals.subtotalUsd).full}</span>
          </div>
          {appliedPromo && checkoutTotals.discountUsd > 0 && (
            <div className="flex justify-between text-xs text-[#3E4528] font-medium tabular-nums">
              <span>Descuento ({appliedPromo.code})</span>
              <span>-{formatDualPrice(checkoutTotals.discountUsd).full}</span>
            </div>
          )}
          {orderType === "Delivery" && checkoutTotals.selectedZone && (
            <div className="flex justify-between text-xs text-[#6E6A63] tabular-nums">
              <span>
                Delivery ({checkoutTotals.selectedZone.label} · {checkoutTotals.selectedZone.description})
              </span>
              <span>+{formatDualPrice(checkoutTotals.deliveryFeeUsd).full}</span>
            </div>
          )}
          {bcvRate && (
            <div className="flex justify-between text-[11px] text-[#3E4528] tabular-nums">
              <span>Tasa oficial BCV</span>
              <span>
                1 USD ={" "}
                {bcvRate.toLocaleString("es-VE", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                Bs.
              </span>
            </div>
          )}
          <div className="border-t border-[#EAE5DC] pt-2.5 flex justify-between items-center">
            <span className="font-heading font-semibold text-base text-[#1F1D1A]">Total</span>
            <div className="text-right tabular-nums">
              <p className="font-body font-bold text-lg text-[#1F1D1A] leading-tight">
                {formatDualPrice(checkoutTotals.finalTotalUsd).primary}
              </p>
              <p className="font-body text-xs text-[#7A746B] leading-tight">
                {formatDualPrice(checkoutTotals.finalTotalUsd).secondary}
              </p>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={!customerName.trim()}
            className={`w-full h-12 rounded-full font-body font-semibold text-xs flex items-center justify-center gap-2 mt-4 transition-all shadow-md ${
              customerName.trim()
                ? "bg-[#3E4528] hover:bg-[#2E341D] text-white cursor-pointer"
                : "bg-[#EAE6DC] text-[#9A948B] cursor-not-allowed"
            }`}
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            <span>
              {paymentMethod === "Pago Móvil"
                ? "Enviar pedido y ver Pago Móvil"
                : paymentMethod === "Transferencia"
                  ? "Enviar pedido y ver Transferencia"
                  : paymentMethod === "Zelle"
                    ? "Enviar pedido y ver Zelle"
                    : "Enviar pedido por WhatsApp"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
