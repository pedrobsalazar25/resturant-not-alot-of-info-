export const DEFAULT_PRODUCTION_DOMAIN = "https://restuarante.pedrobarrios.com";

export function normalizeBaseDomain(domain: string): string {
  const trimmed = domain.trim().replace(/\/+$/, "");
  return trimmed || DEFAULT_PRODUCTION_DOMAIN;
}

export function buildClientMicrositeUrl(slug: string, domain = DEFAULT_PRODUCTION_DOMAIN): string {
  return `${normalizeBaseDomain(domain)}/b/${slug}`;
}

export interface HeadingFontOption {
  id: string;
  name: string;
  badge: string;
  styleDesc: string;
  fontFamily: string;
}

export const HEADING_FONT_OPTIONS: HeadingFontOption[] = [
  {
    id: "playfair-display",
    name: "Playfair Display",
    badge: "Activa",
    styleDesc: "Serif editorial de alta gastronomía con proporciones clásicas",
    fontFamily: "'Playfair Display', Georgia, serif",
  },
  {
    id: "outfit",
    name: "Outfit",
    badge: "Opción 2",
    styleDesc: "Geométrica moderna, trazos circulares limpios y balance contemporáneo",
    fontFamily: "'Outfit', sans-serif",
  },
  {
    id: "montserrat-alternates",
    name: "Montserrat Alternates",
    badge: "Opción 3",
    styleDesc: "Geométrica estilizada con caracteres alternativos modernos",
    fontFamily: "'Montserrat Alternates', 'Montserrat', sans-serif",
  },
  {
    id: "montserrat",
    name: "Montserrat",
    badge: "Opción 4",
    styleDesc: "Geométrica urbana sólida, gran impacto y legibilidad rotunda",
    fontFamily: "'Montserrat', sans-serif",
  },
];

export const PREFERRED_FONT_STORAGE_KEY = "preferred_heading_font";

export function applyStoredHeadingFont(): string {
  let saved = "playfair-display";
  try {
    saved = localStorage.getItem(PREFERRED_FONT_STORAGE_KEY) || "playfair-display";
  } catch {
    // ignore storage errors
  }
  const selected = HEADING_FONT_OPTIONS.find((f) => f.id === saved) || HEADING_FONT_OPTIONS[0];
  document.documentElement.style.setProperty("--font-heading", selected.fontFamily);
  return selected.id;
}

export function setHeadingFontPreference(fontId: string): HeadingFontOption {
  const selected = HEADING_FONT_OPTIONS.find((f) => f.id === fontId) || HEADING_FONT_OPTIONS[0];
  document.documentElement.style.setProperty("--font-heading", selected.fontFamily);
  try {
    localStorage.setItem(PREFERRED_FONT_STORAGE_KEY, selected.id);
  } catch {
    // ignore storage errors
  }
  return selected;
}

export type RegionFilter =
  | "all"
  | "sheet"
  | "nueva_esparta"
  | "barinas"
  | "portuguesa"
  | "maturin"
  | "apure"
  | "trujillo"
  | "guarico"
  | "yaracuy"
  | "cojedes"
  | "caracas"
  | "maracaibo"
  | "valencia"
  | "maracay"
  | "barquisimeto"
  | "eltigre"
  | "pzo";

export const REGION_TAB_DEFS: Array<{ id: RegionFilter; label: string }> = [
  { id: "all", label: "Todos" },
  { id: "sheet", label: "Hoja CSV" },
  { id: "nueva_esparta", label: "Margarita" },
  { id: "barinas", label: "Barinas" },
  { id: "portuguesa", label: "Portuguesa" },
  { id: "maturin", label: "Maturín" },
  { id: "apure", label: "Apure" },
  { id: "cojedes", label: "Cojedes" },
  { id: "trujillo", label: "Trujillo" },
  { id: "guarico", label: "Guárico" },
  { id: "yaracuy", label: "Yaracuy" },
  { id: "caracas", label: "Caracas" },
  { id: "maracaibo", label: "Maracaibo" },
  { id: "valencia", label: "Valencia" },
  { id: "maracay", label: "Maracay" },
  { id: "barquisimeto", label: "Bqto" },
  { id: "eltigre", label: "El Tigre" },
  { id: "pzo", label: "Pto Ordaz" },
];

export function matchesRegion(city: string, source: string | undefined, region: RegionFilter): boolean {
  if (region === "all") return true;
  if (region === "sheet") return source === "sheet";
  const lower = city.toLowerCase();
  switch (region) {
    case "nueva_esparta":
      return (
        lower.includes("nueva esparta") ||
        lower.includes("margarita") ||
        lower.includes("porlamar") ||
        lower.includes("pampatar") ||
        lower.includes("la asunción") ||
        lower.includes("juangriego")
      );
    case "barinas":
      return (
        lower.includes("barinas") ||
        lower.includes("socopó") ||
        lower.includes("barinitas") ||
        lower.includes("santa bárbara") ||
        lower.includes("bum bum")
      );
    case "portuguesa":
      return (
        lower.includes("portuguesa") ||
        lower.includes("acarigua") ||
        lower.includes("araure") ||
        lower.includes("guanare") ||
        lower.includes("píritu") ||
        lower.includes("guanarito") ||
        lower.includes("biscucuy") ||
        lower.includes("villa bruzual") ||
        lower.includes("boconoíto") ||
        lower.includes("esteller") ||
        lower.includes("santa rosalía")
      );
    case "apure":
      return (
        lower.includes("apure") ||
        lower.includes("san fernando de apure") ||
        lower.includes("guasdualito") ||
        lower.includes("achaguas")
      );
    case "trujillo":
      return lower.includes("trujillo") || lower.includes("valera");
    case "guarico":
      return (
        (lower.includes("guárico") ||
          lower.includes("guarico") ||
          lower.includes("san juan de los morros") ||
          lower.includes("calabozo")) &&
        !lower.includes("apure")
      );
    case "yaracuy":
      return lower.includes("yaracuy") || lower.includes("san felipe") || lower.includes("yaritagua");
    case "cojedes":
      return lower.includes("cojedes") || lower.includes("san carlos") || lower.includes("tinaquillo");
    case "caracas":
      return lower.includes("caracas") || lower.includes("distrito capital") || lower.includes("galipán");
    case "maracaibo":
      return lower.includes("maracaibo") || lower.includes("zulia");
    case "valencia":
      return lower.includes("valencia") || lower.includes("naguanagua") || lower.includes("carabobo");
    case "maracay":
      return lower.includes("maracay") || lower.includes("el limón") || lower.includes("aragua");
    case "barquisimeto":
      return lower.includes("barquisimeto") || lower.includes("cabudare") || lower.includes("lara");
    case "eltigre":
      return lower.includes("el tigre") || lower.includes("anzoátegui");
    case "maturin":
      return lower.includes("maturín") || lower.includes("maturin") || lower.includes("monagas");
    case "pzo":
      return lower.includes("bolívar") || lower.includes("puerto ordaz");
  }
}

export function getCityBadge(city: string): string {
  const lower = city.toLowerCase();
  if (
    lower.includes("nueva esparta") ||
    lower.includes("margarita") ||
    lower.includes("porlamar") ||
    lower.includes("pampatar") ||
    lower.includes("la asunción")
  )
    return "NVE";
  if (
    lower.includes("barinas") ||
    lower.includes("socopó") ||
    lower.includes("barinitas") ||
    lower.includes("santa bárbara") ||
    lower.includes("bum bum")
  )
    return "BAR";
  if (
    lower.includes("portuguesa") ||
    lower.includes("acarigua") ||
    lower.includes("araure") ||
    lower.includes("guanare") ||
    lower.includes("píritu") ||
    lower.includes("guanarito") ||
    lower.includes("biscucuy") ||
    lower.includes("villa bruzual") ||
    lower.includes("boconoíto") ||
    lower.includes("esteller") ||
    lower.includes("santa rosalía")
  )
    return "POR";
  if (lower.includes("apure") || lower.includes("guasdualito") || lower.includes("achaguas")) return "APU";
  if (lower.includes("trujillo") || lower.includes("valera")) return "TRJ";
  if (
    lower.includes("guárico") ||
    lower.includes("guarico") ||
    lower.includes("san juan de los morros") ||
    lower.includes("calabozo")
  )
    return "GUA";
  if (lower.includes("yaracuy") || lower.includes("san felipe") || lower.includes("yaritagua")) return "YAR";
  if (lower.includes("cojedes") || lower.includes("san carlos") || lower.includes("tinaquillo")) return "COJ";
  if (lower.includes("caracas") || lower.includes("distrito capital")) return "CCS";
  if (lower.includes("maracaibo")) return "MCBO";
  if (lower.includes("valencia") || lower.includes("naguanagua") || lower.includes("carabobo")) return "VLN";
  if (lower.includes("maracay") || lower.includes("el limón") || lower.includes("aragua")) return "MCY";
  if (lower.includes("barquisimeto") || lower.includes("cabudare") || lower.includes("lara")) return "BQTO";
  if (lower.includes("el tigre") || lower.includes("anzoátegui")) return "TIG";
  if (lower.includes("maturín") || lower.includes("maturin") || lower.includes("monagas")) return "MAT";
  if (lower.includes("bolívar") || lower.includes("puerto ordaz")) return "PZO";
  if (lower.includes("zulia")) return "ZUL";
  if (lower.includes("miranda")) return "MIR";
  return "VE";
}
