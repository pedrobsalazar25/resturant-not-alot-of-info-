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

export type CountryFilter = "all" | "peru" | "venezuela" | "ecuador" | "sheet";

export const COUNTRY_TAB_DEFS: Array<{ id: CountryFilter; label: string }> = [
  { id: "all", label: "Todos" },
  { id: "peru", label: "Perú" },
  { id: "venezuela", label: "Venezuela" },
  { id: "ecuador", label: "Ecuador" },
  { id: "sheet", label: "Solo CSV" },
];

export function matchesCountry(
  city: string,
  source: string | undefined,
  country: CountryFilter
): boolean {
  if (country === "all") return true;
  if (country === "sheet") return source === "sheet";
  const lower = city.toLowerCase();
  const isPeru = lower.includes("perú") || lower.includes("peru");
  const isEcuador = lower.includes("ecuador");
  if (country === "peru") return isPeru;
  if (country === "ecuador") return isEcuador;
  return !isPeru && !isEcuador;
}

export function isVenezuelanBusiness(business: { city?: string; phone?: string }): boolean {
  const lower = (business.city || "").toLowerCase();
  const isNonVeCity =
    lower.includes("perú") ||
    lower.includes("peru") ||
    lower.includes("ecuador") ||
    lower.includes("colombia") ||
    lower.includes("chile") ||
    lower.includes("argentina") ||
    lower.includes("méxico") ||
    lower.includes("mexico") ||
    lower.includes("panamá") ||
    lower.includes("panama") ||
    lower.includes("españa") ||
    lower.includes("espana");

  if (isNonVeCity) return false;
  if (lower.includes("venezuela")) return true;

  const digits = (business.phone || "").replace(/\D/g, "");
  if (digits.length >= 8 && !digits.startsWith("58")) {
    return false;
  }

  return true;
}

export type CuisineFilter =
  | "all"
  | "cevicheria"
  | "polleria"
  | "chifa"
  | "criollo"
  | "arepas_criollo_ve"
  | "pizza"
  | "grill"
  | "burger"
  | "cafe_bakery"
  | "sushi"
  | "catering_bar"
  | "gourmet";

export const CUISINE_TAB_DEFS: Array<{ id: CuisineFilter; label: string }> = [
  { id: "all", label: "Todas" },
  { id: "cevicheria", label: "Cevichería & Mar" },
  { id: "polleria", label: "Pollería & Brasas" },
  { id: "chifa", label: "Chifa & Wok" },
  { id: "criollo", label: "Criolla & Picantería" },
  { id: "arepas_criollo_ve", label: "Arepas, Cachapas & Sopas" },
  { id: "pizza", label: "Pizzería & Italiana" },
  { id: "grill", label: "Parrilla & Carnes" },
  { id: "burger", label: "Burgers & Urban" },
  { id: "cafe_bakery", label: "Café, Sanguchería & Dulces" },
  { id: "sushi", label: "Sushi & Nikkei" },
  { id: "catering_bar", label: "Buffet, Catering & Bar" },
  { id: "gourmet", label: "Restaurante Gourmet" },
];

export function resolveCuisineGroup(category: string): Exclude<CuisineFilter, "all"> {
  const c = category
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (/\b(sushi|nikkei|poke)\b/.test(c)) return "sushi";
  if (/\b(cevicher\w*|marisquer\w*|paella|cocina marina|frutos del mar|pescados)\b/.test(c)) {
    return "cevicheria";
  }
  if (/\b(chifa|cantonesa|asiatica|wok)\b/.test(c)) return "chifa";
  if (/\b(poller\w*|pollo|broaster|crispy chicken|alitas)\b/.test(c)) return "polleria";
  if (/\b(picanter\w*|criolla peruana|recreo campestre)\b/.test(c)) return "criollo";
  if (/\b(areper\w*|cachap\w*|sopas|hervidos|comida casera|cocina criolla|paisa)\b/.test(c)) {
    return "arepas_criollo_ve";
  }
  if (/\b(pizz\w*|italiana|trattoria|pastas)\b/.test(c)) return "pizza";
  if (/\b(parrill\w*|carnes|steakhouse|churrasqu\w*|smokehouse|anticuchos|brisket)\b/.test(c)) {
    return "grill";
  }
  if (/\b(hamburgues\w*|burger|pepitos|perros calientes|street food|salchipapas|tacos|mexicana)\b/.test(c)) {
    return "burger";
  }
  if (/\b(cafe|sangucher\w*|luncher\w*|boulangerie|panader\w*|pasteler\w*|reposter\w*|helader\w*|churr\w*|chocolat\w*|postres|dulces)\b/.test(c)) {
    return "cafe_bakery";
  }
  if (/\b(buffet|catering|eventos|restobar|gastrobar|tasca|bodegon|arabe|libanesa|shawarmas)\b/.test(c)) {
    return "catering_bar";
  }
  return "gourmet";
}

export function getDistrictName(city: string): string {
  return city.split(",")[0]?.trim() || city;
}

export type RegionFilter =
  | "all"
  | "sheet"
  | "peru"
  | "lima"
  | "arequipa"
  | "lalibertad"
  | "cusco"
  | "piura"
  | "ica"
  | "lambayeque"
  | "junin_pe"
  | "cajamarca"
  | "loreto"
  | "tacna"
  | "peru_regiones"
  | "uio"
  | "gye"
  | "ecuador_otras"
  | "caracas"
  | "miranda"
  | "valencia"
  | "maracaibo"
  | "barquisimeto"
  | "maracay"
  | "tachira"
  | "eltigre"
  | "falcon"
  | "pzo"
  | "sucre"
  | "nueva_esparta"
  | "barinas"
  | "portuguesa"
  | "maturin"
  | "apure"
  | "trujillo"
  | "guarico"
  | "yaracuy"
  | "cojedes"
  | "amazonas"
  | "delta_amacuro";

export interface RegionTabDef {
  id: RegionFilter;
  label: string;
  countryGroup: "global" | "peru" | "venezuela" | "ecuador";
}

export const REGION_TAB_DEFS: RegionTabDef[] = [
  { id: "all", label: "Todas", countryGroup: "global" },
  { id: "lima", label: "Lima / Callao", countryGroup: "peru" },
  { id: "arequipa", label: "Arequipa", countryGroup: "peru" },
  { id: "lalibertad", label: "La Libertad", countryGroup: "peru" },
  { id: "cusco", label: "Cusco", countryGroup: "peru" },
  { id: "piura", label: "Piura", countryGroup: "peru" },
  { id: "ica", label: "Ica", countryGroup: "peru" },
  { id: "lambayeque", label: "Lambayeque", countryGroup: "peru" },
  { id: "junin_pe", label: "Junín", countryGroup: "peru" },
  { id: "cajamarca", label: "Cajamarca", countryGroup: "peru" },
  { id: "loreto", label: "Loreto", countryGroup: "peru" },
  { id: "tacna", label: "Tacna", countryGroup: "peru" },
  { id: "peru_regiones", label: "Otras regiones PE", countryGroup: "peru" },
  { id: "uio", label: "Quito / Pichincha", countryGroup: "ecuador" },
  { id: "gye", label: "Guayaquil / Guayas", countryGroup: "ecuador" },
  { id: "ecuador_otras", label: "Otras EC", countryGroup: "ecuador" },
  { id: "caracas", label: "Caracas", countryGroup: "venezuela" },
  { id: "miranda", label: "Miranda", countryGroup: "venezuela" },
  { id: "valencia", label: "Carabobo", countryGroup: "venezuela" },
  { id: "maracaibo", label: "Zulia", countryGroup: "venezuela" },
  { id: "barquisimeto", label: "Lara", countryGroup: "venezuela" },
  { id: "maracay", label: "Aragua", countryGroup: "venezuela" },
  { id: "tachira", label: "Táchira", countryGroup: "venezuela" },
  { id: "eltigre", label: "Anzoátegui", countryGroup: "venezuela" },
  { id: "falcon", label: "Falcón", countryGroup: "venezuela" },
  { id: "pzo", label: "Bolívar", countryGroup: "venezuela" },
  { id: "sucre", label: "Sucre", countryGroup: "venezuela" },
  { id: "nueva_esparta", label: "Margarita", countryGroup: "venezuela" },
  { id: "barinas", label: "Barinas", countryGroup: "venezuela" },
  { id: "portuguesa", label: "Portuguesa", countryGroup: "venezuela" },
  { id: "maturin", label: "Maturín", countryGroup: "venezuela" },
  { id: "apure", label: "Apure", countryGroup: "venezuela" },
  { id: "cojedes", label: "Cojedes", countryGroup: "venezuela" },
  { id: "trujillo", label: "Trujillo", countryGroup: "venezuela" },
  { id: "guarico", label: "Guárico", countryGroup: "venezuela" },
  { id: "yaracuy", label: "Yaracuy", countryGroup: "venezuela" },
  { id: "amazonas", label: "Amazonas", countryGroup: "venezuela" },
  { id: "delta_amacuro", label: "Delta Amacuro", countryGroup: "venezuela" },
];

export function matchesRegion(city: string, source: string | undefined, region: RegionFilter): boolean {
  if (region === "all") return true;
  if (region === "sheet") return source === "sheet";
  const lower = city.toLowerCase();
  const isPeru = lower.includes("perú") || lower.includes("peru");
  const isEcuador = lower.includes("ecuador");

  if (region === "peru") return isPeru;
  if (region === "lima") return isPeru && (lower.includes("lima") || lower.includes("callao"));
  if (region === "arequipa") return isPeru && lower.includes("arequipa");
  if (region === "lalibertad") return isPeru && (lower.includes("la libertad") || lower.includes("trujillo"));
  if (region === "cusco") return isPeru && lower.includes("cusco");
  if (region === "piura") return isPeru && lower.includes("piura");
  if (region === "ica") return isPeru && lower.includes("ica");
  if (region === "lambayeque") return isPeru && (lower.includes("lambayeque") || lower.includes("chiclayo"));
  if (region === "junin_pe") return isPeru && (lower.includes("junín") || lower.includes("junin") || lower.includes("huancayo"));
  if (region === "cajamarca") return isPeru && lower.includes("cajamarca");
  if (region === "loreto") return isPeru && (lower.includes("loreto") || lower.includes("iquitos"));
  if (region === "tacna") return isPeru && lower.includes("tacna");
  if (region === "peru_regiones") {
    return (
      isPeru &&
      !lower.includes("lima") &&
      !lower.includes("callao") &&
      !lower.includes("arequipa") &&
      !lower.includes("la libertad") &&
      !lower.includes("trujillo") &&
      !lower.includes("cusco") &&
      !lower.includes("piura") &&
      !lower.includes("ica") &&
      !lower.includes("lambayeque") &&
      !lower.includes("chiclayo") &&
      !lower.includes("junín") &&
      !lower.includes("junin") &&
      !lower.includes("huancayo") &&
      !lower.includes("cajamarca") &&
      !lower.includes("loreto") &&
      !lower.includes("iquitos") &&
      !lower.includes("tacna")
    );
  }

  if (region === "uio") return isEcuador && (lower.includes("quito") || lower.includes("cumbay") || lower.includes("pichincha"));
  if (region === "gye") return isEcuador && (lower.includes("guayaquil") || lower.includes("guayas"));
  if (region === "ecuador_otras") {
    return (
      isEcuador &&
      !lower.includes("quito") &&
      !lower.includes("cumbay") &&
      !lower.includes("pichincha") &&
      !lower.includes("guayaquil") &&
      !lower.includes("guayas")
    );
  }

  // Exclude Peru/Ecuador records from Venezuelan state filters (prevents Trujillo/Amazonas/Sucre collisions)
  if (isPeru || isEcuador) return false;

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
        (lower.includes("santa bárbara") && !lower.includes("zulia")) ||
        lower.includes("bum bum")
      );
    case "portuguesa":
      return (
        lower.includes("portuguesa") ||
        lower.includes("acarigua") ||
        lower.includes("araure") ||
        lower.includes("guanare") ||
        (lower.includes("píritu") && !lower.includes("anzoátegui")) ||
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
      return (
        (lower.includes("yaracuy") || lower.includes("san felipe") || lower.includes("yaritagua")) &&
        !lower.includes("falcón")
      );
    case "cojedes":
      return lower.includes("cojedes") || lower.includes("san carlos") || lower.includes("tinaquillo");
    case "caracas":
      return (
        lower.includes("caracas") ||
        lower.includes("distrito capital") ||
        lower.includes("galipán") ||
        lower.includes("el junquito")
      );
    case "miranda":
      return (
        lower.includes("estado miranda") ||
        lower.includes("los teques") ||
        lower.includes("san antonio de los altos") ||
        lower.includes("charallave") ||
        lower.includes("cúa") ||
        lower.includes("ocumare del tuy") ||
        lower.includes("guarenas") ||
        lower.includes("guatire") ||
        lower.includes("santa teresa") ||
        lower.includes("santa lucía") ||
        lower.includes("caucagua") ||
        lower.includes("carrizal") ||
        lower.includes("paracotos")
      );
    case "maracaibo":
      return (
        lower.includes("maracaibo") ||
        lower.includes("zulia") ||
        lower.includes("cabimas") ||
        lower.includes("ciudad ojeda") ||
        lower.includes("machiques") ||
        lower.includes("lagunillas") ||
        lower.includes("villa del rosario") ||
        lower.includes("bachaquero")
      );
    case "valencia":
      return (
        lower.includes("valencia") ||
        lower.includes("naguanagua") ||
        lower.includes("carabobo") ||
        lower.includes("san diego") ||
        lower.includes("guacara") ||
        lower.includes("puerto cabello") ||
        lower.includes("los guayos") ||
        lower.includes("mariara") ||
        lower.includes("tocuyito") ||
        lower.includes("bejuma") ||
        lower.includes("güigüe")
      );
    case "maracay":
      return (
        lower.includes("maracay") ||
        lower.includes("el limón") ||
        lower.includes("aragua") ||
        lower.includes("cagua") ||
        lower.includes("turmero") ||
        lower.includes("la victoria") ||
        lower.includes("colonia tovar") ||
        lower.includes("villa de cura") ||
        lower.includes("palo negro")
      );
    case "barquisimeto":
      return (
        lower.includes("barquisimeto") ||
        lower.includes("cabudare") ||
        lower.includes("lara") ||
        lower.includes("carora") ||
        lower.includes("quíbor") ||
        lower.includes("el tocuyo") ||
        lower.includes("duaca")
      );
    case "eltigre":
      return (
        lower.includes("el tigre") ||
        lower.includes("anzoátegui") ||
        lower.includes("lechería") ||
        lower.includes("lecheria") ||
        lower.includes("puerto la cruz") ||
        lower.includes("barcelona") ||
        lower.includes("anaco") ||
        lower.includes("cantaura") ||
        lower.includes("puerto píritu")
      );
    case "maturin":
      return lower.includes("maturín") || lower.includes("maturin") || lower.includes("monagas");
    case "pzo":
      return (
        lower.includes("bolívar") ||
        lower.includes("puerto ordaz") ||
        lower.includes("ciudad guayana") ||
        lower.includes("upata") ||
        lower.includes("santa elena") ||
        lower.includes("caicara")
      );
    case "tachira":
      return (
        lower.includes("táchira") ||
        lower.includes("tachira") ||
        lower.includes("san cristóbal") ||
        lower.includes("san cristobal") ||
        lower.includes("táriba") ||
        lower.includes("rubio") ||
        lower.includes("peribeca") ||
        lower.includes("la grita") ||
        lower.includes("ureña") ||
        lower.includes("la fría") ||
        lower.includes("coloncito") ||
        lower.includes("san juan de colón") ||
        lower.includes("cordero")
      );
    case "falcon":
      return (
        lower.includes("falcón") ||
        lower.includes("falcon") ||
        lower.includes("punto fijo") ||
        lower.includes("coro") ||
        lower.includes("tucacas") ||
        lower.includes("chichiriviche") ||
        lower.includes("punta cardón") ||
        lower.includes("judibana") ||
        lower.includes("carirubana") ||
        lower.includes("dabajuro")
      );
    case "sucre":
      return (
        lower.includes("sucre") ||
        lower.includes("cumaná") ||
        lower.includes("cumana") ||
        lower.includes("carúpano") ||
        lower.includes("cariaco")
      );
    case "amazonas":
      return lower.includes("amazonas") || lower.includes("puerto ayacucho");
    case "delta_amacuro":
      return lower.includes("delta amacuro") || lower.includes("tucupita");
  }
}

export function getCityBadge(city: string): string {
  const lower = city.toLowerCase();
  if (lower.includes("ecuador")) {
    if (lower.includes("quito") || lower.includes("cumbay") || lower.includes("pichincha")) return "UIO";
    if (lower.includes("guayaquil") || lower.includes("guayas")) return "GYE";
    return "EC";
  }
  if (lower.includes("perú") || lower.includes("peru")) {
    if (lower.includes("callao")) return "CAL";
    if (lower.includes("lima")) return "LIM";
    if (lower.includes("arequipa")) return "AQP";
    if (lower.includes("cusco")) return "CUS";
    if (lower.includes("la libertad") || lower.includes("trujillo")) return "TRU";
    if (lower.includes("piura")) return "PIU";
    if (lower.includes("ica")) return "ICA";
    if (lower.includes("lambayeque") || lower.includes("chiclayo")) return "CIX";
    if (lower.includes("junín") || lower.includes("junin") || lower.includes("huancayo")) return "HYO";
    if (lower.includes("cajamarca")) return "CJA";
    if (lower.includes("loreto") || lower.includes("iquitos")) return "IQT";
    if (lower.includes("tacna")) return "TCQ";
    if (lower.includes("huánuco") || lower.includes("huanuco")) return "HUU";
    if (lower.includes("áncash") || lower.includes("ancash") || lower.includes("chimbote")) return "ANC";
    if (lower.includes("moquegua")) return "MOQ";
    if (lower.includes("puno")) return "PUN";
    if (lower.includes("ucayali") || lower.includes("pucallpa")) return "PCL";
    return "PE";
  }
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
    (lower.includes("santa bárbara") && !lower.includes("zulia")) ||
    lower.includes("bum bum")
  )
    return "BAR";
  if (
    lower.includes("portuguesa") ||
    lower.includes("acarigua") ||
    lower.includes("araure") ||
    lower.includes("guanare") ||
    (lower.includes("píritu") && !lower.includes("anzoátegui")) ||
    lower.includes("guanarito") ||
    lower.includes("biscucuy") ||
    lower.includes("villa bruzual") ||
    lower.includes("boconoíto") ||
    lower.includes("esteller") ||
    lower.includes("santa rosalía")
  )
    return "POR";
  if (lower.includes("táchira") || lower.includes("tachira") || lower.includes("san cristóbal") || lower.includes("peribeca"))
    return "TAC";
  if (lower.includes("falcón") || lower.includes("falcon") || lower.includes("punto fijo") || lower.includes("coro") || lower.includes("tucacas") || lower.includes("chichiriviche"))
    return "FAL";
  if (lower.includes("sucre") || lower.includes("cumaná") || lower.includes("carúpano"))
    return "SUC";
  if (lower.includes("amazonas") || lower.includes("puerto ayacucho")) return "AMZ";
  if (lower.includes("delta amacuro") || lower.includes("tucupita")) return "DEL";
  if (lower.includes("apure") || lower.includes("guasdualito") || lower.includes("achaguas")) return "APU";
  if (lower.includes("trujillo") || lower.includes("valera")) return "TRJ";
  if (
    lower.includes("guárico") ||
    lower.includes("guarico") ||
    lower.includes("san juan de los morros") ||
    lower.includes("calabozo")
  )
    return "GUA";
  if ((lower.includes("yaracuy") || lower.includes("san felipe") || lower.includes("yaritagua")) && !lower.includes("falcón"))
    return "YAR";
  if (lower.includes("cojedes") || lower.includes("san carlos") || lower.includes("tinaquillo")) return "COJ";
  if (lower.includes("caracas") || lower.includes("distrito capital")) return "CCS";
  if (lower.includes("maracaibo")) return "MCBO";
  if (lower.includes("zulia")) return "ZUL";
  if (lower.includes("valencia") || lower.includes("naguanagua") || lower.includes("carabobo")) return "VLN";
  if (lower.includes("maracay") || lower.includes("el limón") || lower.includes("aragua")) return "MCY";
  if (lower.includes("barquisimeto") || lower.includes("cabudare") || lower.includes("lara")) return "BQTO";
  if (lower.includes("lechería") || lower.includes("lecheria") || lower.includes("puerto la cruz") || lower.includes("barcelona") || lower.includes("anaco"))
    return "ANZ";
  if (lower.includes("el tigre") || lower.includes("anzoátegui")) return "TIG";
  if (lower.includes("maturín") || lower.includes("maturin") || lower.includes("monagas")) return "MAT";
  if (lower.includes("bolívar") || lower.includes("puerto ordaz")) return "PZO";
  if (lower.includes("miranda")) return "MIR";
  return "VE";
}
