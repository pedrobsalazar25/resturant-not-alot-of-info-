import { useState, useEffect, useMemo } from "react";
import { useBusiness, type PolishedCopyPatch } from "@/context/BusinessContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Store, Plus, Copy, Check, ChevronDown, Sparkles, X, Type, Layers, Wand2, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const HEADING_FONT_OPTIONS = [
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

type RegionFilter =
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

function matchesRegion(city: string, source: string | undefined, region: RegionFilter): boolean {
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
      return lower.includes("barinas") || lower.includes("socopó") || lower.includes("barinitas") || lower.includes("santa bárbara") || lower.includes("bum bum");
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
      return lower.includes("apure") || lower.includes("san fernando de apure") || lower.includes("guasdualito") || lower.includes("achaguas");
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

function getCityBadge(city: string): string {
  const lower = city.toLowerCase();
  if (lower.includes("nueva esparta") || lower.includes("margarita") || lower.includes("porlamar") || lower.includes("pampatar") || lower.includes("la asunción")) return "NVE";
  if (lower.includes("barinas") || lower.includes("socopó") || lower.includes("barinitas") || lower.includes("santa bárbara") || lower.includes("bum bum")) return "BAR";
  if (lower.includes("portuguesa") || lower.includes("acarigua") || lower.includes("araure") || lower.includes("guanare") || lower.includes("píritu") || lower.includes("guanarito") || lower.includes("biscucuy") || lower.includes("villa bruzual") || lower.includes("boconoíto") || lower.includes("esteller") || lower.includes("santa rosalía")) return "POR";
  if (lower.includes("apure") || lower.includes("guasdualito") || lower.includes("achaguas")) return "APU";
  if (lower.includes("trujillo") || lower.includes("valera")) return "TRJ";
  if (lower.includes("guárico") || lower.includes("guarico") || lower.includes("san juan de los morros") || lower.includes("calabozo")) return "GUA";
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

export const DemoSwitcher = () => {
  const {
    activeBusiness,
    businesses,
    selectBusinessBySlug,
    addNewBusiness,
    addBulkBusinesses,
    updateBusinessCopy,
    resetBusinessCopy,
    isBusinessPolished,
  } = useBusiness();
  const { currency, setCurrency, bcvRate } = useCurrency();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [fontDropdownOpen, setFontDropdownOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkUrlsText, setBulkUrlsText] = useState("");
  const [copied, setCopied] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);

  const [activeFont, setActiveFont] = useState<string>(() => {
    return localStorage.getItem("preferred_heading_font") || "playfair-display";
  });

  const [bizSearch, setBizSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("all");

  const activeIsPolished = isBusinessPolished(activeBusiness.slug);

  const regionTabs: Array<{ id: RegionFilter; label: string; count: number }> = useMemo(() => {
    const defs: Array<{ id: RegionFilter; label: string }> = [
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
    return defs.map((d) => ({
      ...d,
      count: businesses.filter((b) => matchesRegion(b.city, b.source, d.id)).length,
    }));
  }, [businesses]);

  const filteredBusinesses = useMemo(() => {
    const q = bizSearch.trim().toLowerCase();
    return businesses.filter((b) => {
      if (!matchesRegion(b.city, b.source, regionFilter)) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        (b.rawName && b.rawName.toLowerCase().includes(q)) ||
        b.category.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q)
      );
    });
  }, [businesses, bizSearch, regionFilter]);

  const applyHeadingFont = (fontId: string) => {
    const selected = HEADING_FONT_OPTIONS.find((f) => f.id === fontId) || HEADING_FONT_OPTIONS[0];
    document.documentElement.style.setProperty("--font-heading", selected.fontFamily);
    localStorage.setItem("preferred_heading_font", fontId);
    setActiveFont(fontId);
    toast.success(`Fuente de títulos cambiada a: ${selected.name}`, {
      description: selected.styleDesc,
    });
  };

  useEffect(() => {
    const saved = localStorage.getItem("preferred_heading_font") || "playfair-display";
    const selected = HEADING_FONT_OPTIONS.find((f) => f.id === saved) || HEADING_FONT_OPTIONS[0];
    document.documentElement.style.setProperty("--font-heading", selected.fontFamily);
  }, []);

  // Form states for manual or GMB URL generation
  const [gmbUrl, setGmbUrl] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // Extracted URLs from bulk input
  const parsedBulkUrls = useMemo(() => {
    return bulkUrlsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 5 && (line.startsWith("http") || line.includes("maps") || line.includes("goo.gl")));
  }, [bulkUrlsText]);

  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedBulkUrls.length === 0) {
      toast.error("Por favor ingresa al menos una URL válida de Google Maps");
      return;
    }

    const created = addBulkBusinesses(parsedBulkUrls);
    toast.success(`¡${created.length} microsites generados exitosamente!`, {
      description: `Mostrando ahora: ${created[0]?.name || "Nuevo sitio"}`,
    });

    setBulkModalOpen(false);
    setBulkUrlsText("");
  };

  const handlePolishWithAI = async () => {
    if (isPolishing) return;
    setIsPolishing(true);
    try {
      const response = await fetch("/api/polish-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: activeBusiness.name,
          rawName: activeBusiness.rawName || activeBusiness.name,
          email: activeBusiness.email,
          address: activeBusiness.address,
          city: activeBusiness.city,
          category: activeBusiness.category,
          specialtyTagline: activeBusiness.specialtyTagline,
          offeringsCount: activeBusiness.offerings.length || 5,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.copy) {
        throw new Error(payload.error || "No se pudo pulir el copy con IA.");
      }

      const patch = payload.copy as PolishedCopyPatch;
      updateBusinessCopy(activeBusiness.slug, patch);

      toast.success(`Copy optimizado con IA para ${patch.name || activeBusiness.name}`, {
        description: "Titulares, propuesta de valor, menú y reseñas actualizados.",
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Error al conectar con el servicio de IA.";
      toast.error("No se pudo optimizar el copy", { description: msg });
    } finally {
      setIsPolishing(false);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/b/${activeBusiness.slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Enlace del microsite copiado al portapapeles", {
      description: url,
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() && !gmbUrl.trim()) {
      toast.error("Por favor ingresa al menos el Nombre o la URL de Google Maps");
      return;
    }

    const created = addNewBusiness({
      url: gmbUrl || `https://maps.google.com/?q=${encodeURIComponent(businessName)}`,
      name: businessName,
      category: category || "Restaurante & Gastronomía",
      specialty: specialty || "Especialidades seleccionadas",
      phone: phone || "584249147877",
      address: address || "Zona Comercial Principal",
    });

    toast.success(`Microsite creado para ${created.name}!`, {
      description: `Ruta activa: /b/${created.slug}`,
    });

    setModalOpen(false);
    setGmbUrl("");
    setBusinessName("");
    setCategory("");
    setSpecialty("");
    setPhone("");
    setAddress("");
  };

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        className="fixed top-2 right-2 z-50 bg-black/80 backdrop-blur-md border border-gold/40 text-gold text-xs px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1.5 hover:bg-black transition-colors"
      >
        <Store className="w-3.5 h-3.5" />
        <span className="font-medium truncate max-w-[120px]">{activeBusiness.name}</span>
        <ChevronDown className="w-3 h-3" />
      </button>
    );
  }

  return (
    <>
      {/* Top Demo Bar */}
      <div className="bg-[#16120F] border-b border-white/10 text-white text-xs px-3 py-1.5 flex items-center justify-between relative z-50 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {/* Business Selector Button */}
          <div className="relative">
            <button
              onClick={() => {
                setDropdownOpen(!dropdownOpen);
                setFontDropdownOpen(false);
              }}
              className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-700 hover:border-gold/50 px-2.5 py-1 rounded-md text-white font-medium transition-all whitespace-nowrap shrink-0"
            >
              <Store className="w-3.5 h-3.5 text-gold shrink-0" />
              <span className="truncate max-w-[130px] sm:max-w-[190px]">{activeBusiness.name}</span>
              <span className="text-gold/80 text-[10px] font-mono tabular-nums">({activeBusiness.rating}★)</span>
              <ChevronDown className="w-3 h-3 text-neutral-400 shrink-0" />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div
                className="absolute left-0 mt-1 w-80 sm:w-96 bg-neutral-950 border border-gold/40 rounded-xl shadow-2xl p-2.5 z-50 space-y-2 animate-fade-up max-h-[82vh] flex flex-col"
                onMouseLeave={() => setDropdownOpen(false)}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="text-[11px] font-semibold text-gold uppercase tracking-wider flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5" />
                    <span>Microsites ({businesses.length})</span>
                  </div>
                  <span className="text-[10px] text-neutral-400 font-mono tabular-nums">
                    {filteredBusinesses.length} visibles
                  </span>
                </div>

                {/* Regional Filter Tabs */}
                <div className="flex flex-wrap gap-1 p-1 bg-neutral-900 rounded-lg text-[10px] font-semibold">
                  {regionTabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setRegionFilter(tab.id)}
                      className={`px-2 py-1 rounded transition-colors whitespace-nowrap shrink-0 ${
                        regionFilter === tab.id
                          ? "bg-gold text-black font-bold shadow"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      {tab.label} ({tab.count})
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div>
                  <input
                    type="text"
                    value={bizSearch}
                    onChange={(e) => setBizSearch(e.target.value)}
                    placeholder="Buscar por nombre, correo, ciudad o ramo..."
                    className="w-full bg-neutral-900 border border-neutral-700 focus:border-gold rounded-md px-2.5 py-1.5 text-xs text-white placeholder-neutral-500 outline-none"
                  />
                </div>

                {/* Scrollable list */}
                <div className="overflow-y-auto max-h-64 space-y-1 pr-1 custom-scrollbar">
                  {filteredBusinesses.map((biz) => {
                    const badge = getCityBadge(biz.city);
                    const polished = isBusinessPolished(biz.slug);
                    return (
                      <button
                        key={biz.slug}
                        onClick={() => {
                          selectBusinessBySlug(biz.slug);
                          setDropdownOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-md flex items-center justify-between transition-colors ${
                          biz.slug === activeBusiness.slug
                            ? "bg-gold/20 text-gold border border-gold/40 font-semibold"
                            : "text-neutral-200 hover:bg-neutral-800"
                        }`}
                      >
                        <div className="truncate pr-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs truncate font-medium">{biz.name}</span>
                            <span className="text-[10px] text-neutral-400 font-mono shrink-0">
                              {badge}
                            </span>
                            {polished && (
                              <span className="text-[10px] text-gold font-mono shrink-0">
                                · IA
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-neutral-400 truncate">
                            {biz.category}
                            {biz.rawName ? ` · ${biz.rawName}` : ""}
                          </p>
                        </div>
                        <span className="text-[10px] text-gold shrink-0 tabular-nums">{biz.rating}★</span>
                      </button>
                    );
                  })}
                  {filteredBusinesses.length === 0 && (
                    <div className="py-4 text-center text-xs text-neutral-500">
                      No se encontraron resultados para "{bizSearch}"
                    </div>
                  )}
                </div>

                <div className="border-t border-neutral-800 pt-1.5 mt-1">
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      setModalOpen(true);
                    }}
                    className="w-full text-center py-1 text-gold hover:text-gold-light text-xs font-medium flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Añadir otro negocio (URL)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Heading Font Selector */}
          <div className="relative hidden md:block">
            <button
              onClick={() => {
                setFontDropdownOpen(!fontDropdownOpen);
                setDropdownOpen(false);
              }}
              className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-700 hover:border-gold/50 px-2 py-1 rounded-md text-white font-medium transition-all whitespace-nowrap shrink-0"
              title="Cambiar tipografía de los títulos"
            >
              <Type className="w-3.5 h-3.5 text-gold" />
              <span className="text-white font-semibold text-xs">
                {HEADING_FONT_OPTIONS.find((f) => f.id === activeFont)?.name || "Montserrat Alternates"}
              </span>
              <ChevronDown className="w-3 h-3 text-neutral-400" />
            </button>

            {fontDropdownOpen && (
              <div
                className="absolute left-0 mt-1 w-72 bg-neutral-950 border border-gold/40 rounded-lg shadow-2xl p-2 z-50 space-y-1.5 animate-fade-up"
                onMouseLeave={() => setFontDropdownOpen(false)}
              >
                <div className="px-2 py-1 text-[10px] font-semibold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Tipografía para Títulos</span>
                  <span className="text-gold text-[10px] font-normal">Previsualización en vivo</span>
                </div>
                {HEADING_FONT_OPTIONS.map((f) => {
                  const isSelected = f.id === activeFont;
                  return (
                    <button
                      key={f.id}
                      onClick={() => {
                        applyHeadingFont(f.id);
                        setFontDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-md transition-all ${
                        isSelected
                          ? "bg-gold/20 text-gold border border-gold/50 shadow-md"
                          : "text-neutral-200 hover:bg-neutral-900 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span
                          className="text-base font-bold text-cream"
                          style={{ fontFamily: f.fontFamily }}
                        >
                          {f.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-800 text-gold font-mono font-medium">
                          {f.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-neutral-400 leading-tight">
                        {f.styleDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* AI Copy Polish Button */}
          <button
            onClick={handlePolishWithAI}
            disabled={isPolishing}
            className="flex items-center gap-1 bg-gold hover:bg-gold-light text-black text-[11px] font-bold px-2.5 py-1 rounded transition-all shadow-sm whitespace-nowrap shrink-0 disabled:opacity-60"
            title="Refinar titulares, propuesta y menú de este negocio con Gemini IA"
          >
            {isPolishing ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Wand2 className="w-3 h-3" />
            )}
            <span>{isPolishing ? "Puliendo..." : activeIsPolished ? "Repulir IA" : "Pulir Copy IA"}</span>
          </button>

          {activeIsPolished && !isPolishing && (
            <button
              onClick={() => {
                resetBusinessCopy(activeBusiness.slug);
                toast.info("Copy restaurado a la inferencia original");
              }}
              title="Restaurar copy original inferido"
              className="flex items-center gap-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-700 px-2 py-1 rounded text-[11px] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden sm:inline">Original</span>
            </button>
          )}

          {/* Currency Toggle */}
          <button
            onClick={() => setCurrency(currency === "USD" ? "VES" : "USD")}
            className="flex items-center gap-1 bg-gold/15 hover:bg-gold/25 border border-gold/40 text-gold text-[11px] font-bold px-2 py-1 rounded transition-all shadow-sm whitespace-nowrap shrink-0"
            title={`Alternar moneda principal ($ USD / Bs. VES). Tasa BCV: ${bcvRate ? bcvRate.toFixed(2) : "75.00"} Bs.`}
          >
            <span>{currency === "USD" ? "$ USD" : "Bs. VES"}</span>
          </button>

          <button
            onClick={() => setBulkModalOpen(true)}
            className="hidden sm:flex items-center gap-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0"
            title="Importar múltiples URLs de Google Maps a la vez"
          >
            <Layers className="w-3 h-3" />
            <span>+ Lote</span>
          </button>

          <button
            onClick={handleCopyLink}
            title="Copiar enlace directo"
            className="flex items-center gap-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-2 py-1 rounded text-[11px] transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
            <span className="hidden sm:inline">Compartir</span>
          </button>

          <button
            onClick={() => setIsMinimized(true)}
            title="Minimizar barra demo"
            className="text-neutral-400 hover:text-white p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Modal to add a business from Google My Business */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-950 border border-gold/40 rounded-2xl w-full max-w-md p-5 shadow-2xl relative animate-fade-up text-white">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2 text-gold">
              <Sparkles className="w-5 h-5" />
              <h3 className="font-heading text-lg font-bold">Crear Microsite con Google Maps</h3>
            </div>
            <p className="text-xs text-neutral-400 mb-4 font-body">
              Pega la URL de la ficha de Google My Business o ingresa los datos de la empresa para autogenerar su sitio con menú y mapa interactivo.
            </p>

            <form onSubmit={handleCreateBusiness} className="space-y-3 font-body text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  URL de Google My Business / Google Maps
                </label>
                <input
                  type="text"
                  placeholder="https://maps.google.com/?cid=... o https://g.page/..."
                  value={gmbUrl}
                  onChange={(e) => {
                    setGmbUrl(e.target.value);
                    try {
                      const u = new URL(e.target.value);
                      if (u.pathname.includes("/place/")) {
                        const place = u.pathname.split("/place/")[1]?.split("/")[0];
                        if (place && !businessName) {
                          setBusinessName(decodeURIComponent(place).replace(/\+/g, " "));
                        }
                      }
                    } catch {}
                  }}
                  className="w-full bg-neutral-900 border border-neutral-700 focus:border-gold rounded-lg px-3 py-2 text-white placeholder-neutral-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Nombre de la Empresa *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Parrilla Don José"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-700 focus:border-gold rounded-lg px-3 py-2 text-white placeholder-neutral-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Categoría / Ramo</label>
                  <input
                    type="text"
                    placeholder="Ej. Carnes & Parrilla"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-700 focus:border-gold rounded-lg px-3 py-2 text-white placeholder-neutral-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">Especialidad (Extraída de reseñas o info)</label>
                <input
                  type="text"
                  placeholder="Ej. Famosos por su bife de chorizo y chimichurri casero"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-700 focus:border-gold rounded-lg px-3 py-2 text-white placeholder-neutral-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">WhatsApp / Teléfono</label>
                  <input
                    type="text"
                    placeholder="584121234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-700 focus:border-gold rounded-lg px-3 py-2 text-white placeholder-neutral-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Dirección / Zona</label>
                  <input
                    type="text"
                    placeholder="Ej. Av. Bolívar, Maturín"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-700 focus:border-gold rounded-lg px-3 py-2 text-white placeholder-neutral-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 py-2 rounded-lg font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gold hover:bg-gold-light text-black py-2 rounded-lg font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" /> Generar Microsite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Modal for pasting multiple Google Maps URLs */}
      {bulkModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-950 border border-gold/40 rounded-2xl w-full max-w-lg p-5 shadow-2xl relative animate-fade-up text-white">
            <button
              onClick={() => setBulkModalOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2 text-gold">
              <Layers className="w-5 h-5" />
              <h3 className="font-heading text-lg font-bold">Importador por Lotes de Google Maps</h3>
            </div>
            <p className="text-xs text-neutral-300 mb-3 font-body leading-relaxed">
              Pega múltiples enlaces de Google Maps o Google My Business (uno por línea). El sistema detectará automáticamente nombres, categorías, coordenadas y generará un catálogo completo con WhatsApp para cada uno.
            </p>

            <form onSubmit={handleBulkImport} className="space-y-3 font-body text-xs">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-neutral-300 font-medium">
                    URLs de Google Maps (1 por línea)
                  </label>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                    parsedBulkUrls.length > 0 ? "bg-gold/20 text-gold font-bold" : "text-neutral-500"
                  }`}>
                    {parsedBulkUrls.length} {parsedBulkUrls.length === 1 ? "URL detectada" : "URLs detectadas"}
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={bulkUrlsText}
                  onChange={(e) => setBulkUrlsText(e.target.value)}
                  placeholder={`https://maps.google.com/?cid=123456789\nhttps://www.google.com/maps/place/La+Caba%C3%B1a+Parrilla/@9.74,-63.18,17z\nhttps://g.page/r/restaurant-demo`}
                  className="w-full bg-neutral-900 border border-neutral-700 focus:border-gold rounded-lg p-3 text-white placeholder-neutral-500 font-mono text-[11px] outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBulkModalOpen(false)}
                  className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 py-2.5 rounded-lg font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={parsedBulkUrls.length === 0}
                  className={`flex-1 py-2.5 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 ${
                    parsedBulkUrls.length > 0
                      ? "bg-gold hover:bg-gold-light text-black shadow-lg cursor-pointer hover:scale-[1.01]"
                      : "bg-neutral-800 text-neutral-500 cursor-not-allowed"
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Procesar Lote ({parsedBulkUrls.length})</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
