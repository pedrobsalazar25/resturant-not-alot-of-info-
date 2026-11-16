export interface PagoMovilCredentials {
  bank: string;
  idNumber: string;
  phone: string;
  isCustom: boolean;
}

export interface TransferenciaCredentials {
  bank: string;
  accountType: string;
  accountNumber: string;
  idNumber: string;
  beneficiaryName: string;
  isCustom: boolean;
}

export interface ZelleCredentials {
  email: string;
  accountHolder: string;
  bankName: string;
  isCustom: boolean;
}

export interface DeliveryZoneOption {
  id: "zona-1" | "zona-2" | "zona-3";
  label: string;
  description: string;
  feeUsd: number;
}

export interface PromoCodeRule {
  id: string;
  code: string;
  businessSlug: string | "ALL";
  discountType: "percent" | "fixed";
  value: number;
  active: boolean;
  createdAt: number;
}

export const DEFAULT_PAGO_MOVIL_CREDENTIALS: PagoMovilCredentials = {
  bank: "Banco de Venezuela",
  idNumber: "19841786",
  phone: "4149686441",
  isCustom: false,
};

export const DEFAULT_TRANSFERENCIA_CREDENTIALS: TransferenciaCredentials = {
  bank: "Banco de Venezuela",
  accountType: "Cuenta Corriente",
  accountNumber: "01020552210000198417",
  idNumber: "V-19841786",
  beneficiaryName: "Inversiones Gastronómicas C.A.",
  isCustom: false,
};

export const DEFAULT_ZELLE_CREDENTIALS: ZelleCredentials = {
  email: "pagos@saboresvenezuela.com",
  accountHolder: "Inversiones Gastronómicas LLC",
  bankName: "Chase Bank",
  isCustom: false,
};

export const UNIVERSAL_DELIVERY_ZONES: DeliveryZoneOption[] = [
  { id: "zona-1", label: "Zona 1", description: "Cercana", feeUsd: 1 },
  { id: "zona-2", label: "Zona 2", description: "Media", feeUsd: 3 },
  { id: "zona-3", label: "Zona 3", description: "Extendida", feeUsd: 3 },
];

const PAGO_MOVIL_OVERRIDES_STORAGE_KEY = "pago_movil_overrides_v1";
const TRANSFERENCIA_OVERRIDES_STORAGE_KEY = "transferencia_overrides_v1";
const ZELLE_OVERRIDES_STORAGE_KEY = "zelle_overrides_v1";
const PROMO_CODES_STORAGE_KEY = "promo_codes_v1";

function readOverrideMap<T>(storageKey: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, T>;
    }
  } catch {
    // ignore storage parse error
  }
  return {};
}

function writeOverrideMap<T>(storageKey: string, map: Record<string, T>): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // ignore storage write error
  }
}

export function getPagoMovilCredentials(slug: string): PagoMovilCredentials {
  const map = readOverrideMap<{ bank: string; idNumber: string; phone: string }>(
    PAGO_MOVIL_OVERRIDES_STORAGE_KEY
  );
  const custom = map[slug];
  if (custom && custom.bank.trim() && custom.idNumber.trim() && custom.phone.trim()) {
    return {
      bank: custom.bank.trim(),
      idNumber: custom.idNumber.trim(),
      phone: custom.phone.trim(),
      isCustom: true,
    };
  }
  return { ...DEFAULT_PAGO_MOVIL_CREDENTIALS };
}

export function savePagoMovilOverride(
  slug: string,
  data: { bank: string; idNumber: string; phone: string }
): PagoMovilCredentials {
  const clean = {
    bank: data.bank.trim(),
    idNumber: data.idNumber.trim(),
    phone: data.phone.trim(),
  };
  const map = readOverrideMap<{ bank: string; idNumber: string; phone: string }>(
    PAGO_MOVIL_OVERRIDES_STORAGE_KEY
  );
  map[slug] = clean;
  writeOverrideMap(PAGO_MOVIL_OVERRIDES_STORAGE_KEY, map);
  return { ...clean, isCustom: true };
}

export function resetPagoMovilOverride(slug: string): PagoMovilCredentials {
  const map = readOverrideMap<{ bank: string; idNumber: string; phone: string }>(
    PAGO_MOVIL_OVERRIDES_STORAGE_KEY
  );
  delete map[slug];
  writeOverrideMap(PAGO_MOVIL_OVERRIDES_STORAGE_KEY, map);
  return { ...DEFAULT_PAGO_MOVIL_CREDENTIALS };
}

export function getTransferenciaCredentials(slug: string): TransferenciaCredentials {
  const map = readOverrideMap<{
    bank: string;
    accountType: string;
    accountNumber: string;
    idNumber: string;
    beneficiaryName: string;
  }>(TRANSFERENCIA_OVERRIDES_STORAGE_KEY);
  const custom = map[slug];
  if (
    custom &&
    custom.bank.trim() &&
    custom.accountNumber.trim() &&
    custom.idNumber.trim() &&
    custom.beneficiaryName.trim()
  ) {
    return {
      bank: custom.bank.trim(),
      accountType: custom.accountType.trim() || "Cuenta Corriente",
      accountNumber: custom.accountNumber.trim(),
      idNumber: custom.idNumber.trim(),
      beneficiaryName: custom.beneficiaryName.trim(),
      isCustom: true,
    };
  }
  return { ...DEFAULT_TRANSFERENCIA_CREDENTIALS };
}

export function saveTransferenciaOverride(
  slug: string,
  data: {
    bank: string;
    accountType: string;
    accountNumber: string;
    idNumber: string;
    beneficiaryName: string;
  }
): TransferenciaCredentials {
  const clean = {
    bank: data.bank.trim(),
    accountType: data.accountType.trim() || "Cuenta Corriente",
    accountNumber: data.accountNumber.trim(),
    idNumber: data.idNumber.trim(),
    beneficiaryName: data.beneficiaryName.trim(),
  };
  const map = readOverrideMap<typeof clean>(TRANSFERENCIA_OVERRIDES_STORAGE_KEY);
  map[slug] = clean;
  writeOverrideMap(TRANSFERENCIA_OVERRIDES_STORAGE_KEY, map);
  return { ...clean, isCustom: true };
}

export function resetTransferenciaOverride(slug: string): TransferenciaCredentials {
  const map = readOverrideMap<Record<string, string>>(TRANSFERENCIA_OVERRIDES_STORAGE_KEY);
  delete map[slug];
  writeOverrideMap(TRANSFERENCIA_OVERRIDES_STORAGE_KEY, map);
  return { ...DEFAULT_TRANSFERENCIA_CREDENTIALS };
}

export function getZelleCredentials(slug: string): ZelleCredentials {
  const map = readOverrideMap<{ email: string; accountHolder: string; bankName: string }>(
    ZELLE_OVERRIDES_STORAGE_KEY
  );
  const custom = map[slug];
  if (custom && custom.email.trim() && custom.accountHolder.trim()) {
    return {
      email: custom.email.trim(),
      accountHolder: custom.accountHolder.trim(),
      bankName: custom.bankName?.trim() || "Chase Bank",
      isCustom: true,
    };
  }
  return { ...DEFAULT_ZELLE_CREDENTIALS };
}

export function saveZelleOverride(
  slug: string,
  data: { email: string; accountHolder: string; bankName: string }
): ZelleCredentials {
  const clean = {
    email: data.email.trim(),
    accountHolder: data.accountHolder.trim(),
    bankName: data.bankName.trim() || "Chase Bank",
  };
  const map = readOverrideMap<typeof clean>(ZELLE_OVERRIDES_STORAGE_KEY);
  map[slug] = clean;
  writeOverrideMap(ZELLE_OVERRIDES_STORAGE_KEY, map);
  return { ...clean, isCustom: true };
}

export function resetZelleOverride(slug: string): ZelleCredentials {
  const map = readOverrideMap<Record<string, string>>(ZELLE_OVERRIDES_STORAGE_KEY);
  delete map[slug];
  writeOverrideMap(ZELLE_OVERRIDES_STORAGE_KEY, map);
  return { ...DEFAULT_ZELLE_CREDENTIALS };
}

export function getAllPromoCodes(): PromoCodeRule[] {
  try {
    const raw = localStorage.getItem(PROMO_CODES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is PromoCodeRule =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.code === "string" &&
          typeof item.businessSlug === "string" &&
          (item.discountType === "percent" || item.discountType === "fixed") &&
          typeof item.value === "number"
      );
    }
  } catch {
    // ignore storage parse error
  }
  return [];
}

function writeAllPromoCodes(rules: PromoCodeRule[]): void {
  try {
    localStorage.setItem(PROMO_CODES_STORAGE_KEY, JSON.stringify(rules));
  } catch {
    // ignore storage write error
  }
}

export function getPromoCodesForBusiness(slug: string): PromoCodeRule[] {
  return getAllPromoCodes().filter(
    (rule) => rule.businessSlug === slug || rule.businessSlug === "ALL"
  );
}

export function savePromoCode(input: {
  code: string;
  businessSlug: string | "ALL";
  discountType: "percent" | "fixed";
  value: number;
}): { ok: true; rule: PromoCodeRule; all: PromoCodeRule[] } | { ok: false; error: string } {
  const normalizedCode = input.code.trim().toUpperCase().replace(/\s+/g, "");
  if (!normalizedCode || normalizedCode.length < 2) {
    return { ok: false, error: "Ingresa un código promocional válido (mínimo 2 caracteres)." };
  }
  if (!Number.isFinite(input.value) || input.value <= 0) {
    return { ok: false, error: "El valor del descuento debe ser mayor a 0." };
  }
  if (input.discountType === "percent" && input.value > 100) {
    return { ok: false, error: "El descuento porcentual no puede superar el 100%." };
  }

  const existing = getAllPromoCodes();
  const duplicate = existing.find(
    (r) => r.code === normalizedCode && r.businessSlug === input.businessSlug
  );
  if (duplicate) {
    return {
      ok: false,
      error: `El código ${normalizedCode} ya existe para este alcance.`,
    };
  }

  const newRule: PromoCodeRule = {
    id: `promo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    code: normalizedCode,
    businessSlug: input.businessSlug,
    discountType: input.discountType,
    value: Math.round(input.value * 100) / 100,
    active: true,
    createdAt: Date.now(),
  };

  const next = [newRule, ...existing];
  writeAllPromoCodes(next);
  return { ok: true, rule: newRule, all: next };
}

export function togglePromoCodeActive(id: string): PromoCodeRule[] {
  const next = getAllPromoCodes().map((r) =>
    r.id === id ? { ...r, active: !r.active } : r
  );
  writeAllPromoCodes(next);
  return next;
}

export function deletePromoCode(id: string): PromoCodeRule[] {
  const next = getAllPromoCodes().filter((r) => r.id !== id);
  writeAllPromoCodes(next);
  return next;
}

export function validatePromoCodeForCheckout(
  rawCode: string,
  slug: string
): { valid: true; rule: PromoCodeRule } | { valid: false; error: string } {
  const normalized = rawCode.trim().toUpperCase().replace(/\s+/g, "");
  if (!normalized) {
    return { valid: false, error: "Ingresa un código promocional." };
  }

  const all = getAllPromoCodes();
  // Prefer restaurant-specific match over global match
  const matched =
    all.find((r) => r.code === normalized && r.businessSlug === slug) ||
    all.find((r) => r.code === normalized && r.businessSlug === "ALL");

  if (!matched) {
    return { valid: false, error: `El código "${normalized}" no es válido para este local.` };
  }
  if (!matched.active) {
    return { valid: false, error: `El código "${normalized}" está inactivo actualmente.` };
  }

  return { valid: true, rule: matched };
}

export interface CheckoutTotals {
  subtotalUsd: number;
  discountUsd: number;
  deliveryFeeUsd: number;
  finalTotalUsd: number;
  finalTotalVes: number;
  selectedZone: DeliveryZoneOption | null;
}

export function calculateCheckoutTotals(params: {
  subtotalUsd: number;
  isDelivery: boolean;
  zoneId: DeliveryZoneOption["id"];
  appliedPromo: PromoCodeRule | null;
  bcvRate: number;
}): CheckoutTotals {
  const subtotalUsd = Math.max(0, Math.round(params.subtotalUsd * 100) / 100);

  let rawDiscount = 0;
  if (params.appliedPromo && params.appliedPromo.active) {
    rawDiscount =
      params.appliedPromo.discountType === "percent"
        ? subtotalUsd * (params.appliedPromo.value / 100)
        : params.appliedPromo.value;
  }
  const discountUsd = Math.min(subtotalUsd, Math.max(0, Math.round(rawDiscount * 100) / 100));

  const selectedZone = params.isDelivery
    ? UNIVERSAL_DELIVERY_ZONES.find((z) => z.id === params.zoneId) || UNIVERSAL_DELIVERY_ZONES[0]
    : null;
  const deliveryFeeUsd = selectedZone ? selectedZone.feeUsd : 0;

  const finalTotalUsd = Math.max(
    0,
    Math.round((subtotalUsd - discountUsd + deliveryFeeUsd) * 100) / 100
  );
  const finalTotalVes = Math.round(finalTotalUsd * params.bcvRate * 100) / 100;

  return {
    subtotalUsd,
    discountUsd,
    deliveryFeeUsd,
    finalTotalUsd,
    finalTotalVes,
    selectedZone,
  };
}
