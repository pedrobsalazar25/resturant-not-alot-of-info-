import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Store,
  Plus,
  Copy,
  Check,
  Search,
  Sparkles,
  X,
  Type,
  Layers,
  Wand2,
  RotateCcw,
  Loader2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Compass,
  Coins,
  Download,
  Table2,
  Globe,
} from "lucide-react";
import { toast } from "sonner";
import { useBusiness, type PolishedCopyPatch } from "@/context/BusinessContext";
import { useCurrency } from "@/context/CurrencyContext";
import {
  DEFAULT_PRODUCTION_DOMAIN,
  HEADING_FONT_OPTIONS,
  REGION_TAB_DEFS,
  applyStoredHeadingFont,
  setHeadingFontPreference,
  buildClientMicrositeUrl,
  normalizeBaseDomain,
  matchesRegion,
  getCityBadge,
  type RegionFilter,
} from "@/lib/adminConfig";

const PAGE_SIZE = 30;
const SESSION_STORAGE_TOUR_KEY = "wapedido_welcome_tour_dismissed_v1";

export default function AdminPage() {
  const navigate = useNavigate();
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

  const [selectedSlug, setSelectedSlug] = useState<string>(activeBusiness.slug);
  const [bizSearch, setBizSearch] = useState("");
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [activeFont, setActiveFont] = useState<string>(() => applyStoredHeadingFont());
  const [baseDomain, setBaseDomain] = useState<string>(() => {
    try {
      return localStorage.getItem("wapedido_admin_domain") || DEFAULT_PRODUCTION_DOMAIN;
    } catch {
      return DEFAULT_PRODUCTION_DOMAIN;
    }
  });
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [copiedTable, setCopiedTable] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkUrlsText, setBulkUrlsText] = useState("");

  // Form states for single business creation
  const [gmbUrl, setGmbUrl] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const inspectedBusiness = useMemo(
    () => businesses.find((b) => b.slug === selectedSlug) || activeBusiness,
    [businesses, selectedSlug, activeBusiness]
  );

  const inspectedIsPolished = isBusinessPolished(inspectedBusiness.slug);

  const regionTabs = useMemo(() => {
    return REGION_TAB_DEFS.map((d) => ({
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
        b.email.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q)
      );
    });
  }, [businesses, bizSearch, regionFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredBusinesses.length / PAGE_SIZE));

  useEffect(() => {
    setCurrentPage(1);
  }, [bizSearch, regionFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedBusinesses = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredBusinesses.slice(start, start + PAGE_SIZE);
  }, [filteredBusinesses, currentPage]);

  const sheetTotalCount = useMemo(
    () => businesses.filter((b) => b.source === "sheet").length,
    [businesses]
  );

  const parsedBulkUrls = useMemo(() => {
    return bulkUrlsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(
        (line) =>
          line.length > 5 &&
          (line.startsWith("http") || line.includes("maps") || line.includes("goo.gl"))
      );
  }, [bulkUrlsText]);

  const handleApplyFont = (fontId: string) => {
    const selected = setHeadingFontPreference(fontId);
    setActiveFont(selected.id);
    toast.success(`Fuente de títulos cambiada a: ${selected.name}`, {
      description: selected.styleDesc,
    });
  };

  const handleDomainChange = (next: string) => {
    setBaseDomain(next);
    try {
      localStorage.setItem("wapedido_admin_domain", next);
    } catch {
      // ignore storage errors
    }
  };

  const handleCopyClientLink = (slug: string, name?: string) => {
    const url = buildClientMicrositeUrl(slug, baseDomain);
    navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    toast.success(`Enlace copiado${name ? ` para ${name}` : ""}`, {
      description: url,
    });
    setTimeout(() => {
      setCopiedSlug((prev) => (prev === slug ? null : prev));
    }, 2000);
  };

  const handleDownloadCsv = () => {
    const esc = (val: string) => {
      const clean = String(val ?? "").replace(/\r?\n/g, " ");
      return /[",]/.test(clean) ? `"${clean.replace(/"/g, '""')}"` : clean;
    };
    const header = "Nombre,Ciudad,Teléfono,Categoría,URL";
    const rows = filteredBusinesses.map((b) =>
      [
        b.name,
        b.city,
        b.displayPhone || b.phone,
        b.category,
        buildClientMicrositeUrl(b.slug, baseDomain),
      ]
        .map(esc)
        .join(",")
    );
    const csvContent = "\uFEFF" + [header, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `microsites-${regionFilter}-${filteredBusinesses.length}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`CSV descargado con ${filteredBusinesses.length} microsites`, {
      description: "Importa este archivo directamente en Google Sheets.",
    });
  };

  const handleCopyForGoogleSheets = () => {
    const cleanCell = (val: string) => String(val ?? "").replace(/[\t\r\n]+/g, " ").trim();
    const header = ["Nombre", "Ciudad", "Teléfono", "Categoría", "URL"].join("\t");
    const rows = filteredBusinesses.map((b) =>
      [
        cleanCell(b.name),
        cleanCell(b.city),
        cleanCell(b.displayPhone || b.phone),
        cleanCell(b.category),
        buildClientMicrositeUrl(b.slug, baseDomain),
      ].join("\t")
    );
    navigator.clipboard.writeText([header, ...rows].join("\n"));
    setCopiedTable(true);
    toast.success(`Tabla copiada (${filteredBusinesses.length} filas)`, {
      description: "Abre Google Sheets y presiona Ctrl+V / Cmd+V para pegarla.",
    });
    setTimeout(() => setCopiedTable(false), 2500);
  };

  const handleOpenClientView = (slug: string, resetTour = false) => {
    if (resetTour) {
      try {
        sessionStorage.removeItem(SESSION_STORAGE_TOUR_KEY);
      } catch {
        // ignore storage errors
      }
    }
    selectBusinessBySlug(slug);
  };

  const handlePolishWithAI = async () => {
    if (isPolishing) return;
    setIsPolishing(true);
    try {
      const response = await fetch("/api/polish-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inspectedBusiness.name,
          rawName: inspectedBusiness.rawName || inspectedBusiness.name,
          email: inspectedBusiness.email,
          address: inspectedBusiness.address,
          city: inspectedBusiness.city,
          category: inspectedBusiness.category,
          specialtyTagline: inspectedBusiness.specialtyTagline,
          offeringsCount: inspectedBusiness.offerings.length || 5,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.copy) {
        throw new Error(payload.error || "No se pudo pulir el copy con IA.");
      }

      const patch = payload.copy as PolishedCopyPatch;
      updateBusinessCopy(inspectedBusiness.slug, patch);

      toast.success(`Copy optimizado con IA para ${patch.name || inspectedBusiness.name}`, {
        description: "Titulares, propuesta de valor, menú y reseñas actualizados.",
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Error al conectar con el servicio de IA.";
      toast.error("No se pudo optimizar el copy", { description: msg });
    } finally {
      setIsPolishing(false);
    }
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

    toast.success(`Microsite creado para ${created.name}`, {
      description: `Ruta activa: /b/${created.slug}`,
    });

    setSelectedSlug(created.slug);
    setModalOpen(false);
    setGmbUrl("");
    setBusinessName("");
    setCategory("");
    setSpecialty("");
    setPhone("");
    setAddress("");
  };

  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedBulkUrls.length === 0) {
      toast.error("Por favor ingresa al menos una URL válida de Google Maps");
      return;
    }

    const created = addBulkBusinesses(parsedBulkUrls);
    toast.success(`${created.length} microsites generados exitosamente`, {
      description: `Mostrando ahora: ${created[0]?.name || "Nuevo sitio"}`,
    });

    if (created[0]) {
      setSelectedSlug(created[0].slug);
    }
    setBulkModalOpen(false);
    setBulkUrlsText("");
  };

  const rangeStart = filteredBusinesses.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filteredBusinesses.length);

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#1F1D1A] font-body">
      {/* Top Admin Header (3-Zone Contract) */}
      <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E6E0D4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <span className="text-lg font-bold tracking-tight text-[#1F1D1A] whitespace-nowrap shrink-0">
            Panel de Microsites
          </span>

          {/* Zone 2: Concise stats / nav summary */}
          <div className="hidden md:flex items-center gap-6 text-xs text-[#6B655D] whitespace-nowrap shrink-0">
            <span className="tabular-nums font-medium">
              {businesses.length.toLocaleString("es-VE")} microsites totales
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-medium">
              {sheetTotalCount.toLocaleString("es-VE")} desde CSV
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-medium">
              Tasa BCV: {bcvRate ? bcvRate.toFixed(2) : "75.00"} Bs.
            </span>
          </div>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/b/${inspectedBusiness.slug}`)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#3E4528] hover:bg-[#2E341D] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Ver vista cliente</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Selected Microsite Actions + Global Options */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Active / Inspected Business Panel */}
            <section className="bg-white border border-[#E6E0D4] rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#7A746B]">Negocio seleccionado</p>
                  <h1 className="font-heading text-xl font-semibold text-[#1F1D1A] leading-snug mt-0.5 truncate">
                    {inspectedBusiness.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#6B655D] mt-1">
                    <span className="font-mono">{getCityBadge(inspectedBusiness.city)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{inspectedBusiness.city}</span>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-[#C85A2B] tabular-nums shrink-0">
                  {inspectedBusiness.rating}★
                </span>
              </div>

              <div className="pt-3 border-t border-[#EAE5DC] space-y-1.5 text-xs text-[#4A463F]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#7A746B]">URL de cliente</span>
                  <span className="font-mono text-[#1F1D1A] truncate max-w-[220px]">
                    {buildClientMicrositeUrl(inspectedBusiness.slug, baseDomain)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#7A746B]">WhatsApp</span>
                  <span className="font-mono tabular-nums text-[#1F1D1A]">
                    {inspectedBusiness.displayPhone}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#7A746B]">Categoría</span>
                  <span className="text-right truncate max-w-[210px]">
                    {inspectedBusiness.category}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyClientLink(inspectedBusiness.slug, inspectedBusiness.name)
                  }
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#C85A2B] hover:bg-[#A5451C] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedSlug === inspectedBusiness.slug ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar link</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenClientView(inspectedBusiness.slug)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD6C8] bg-[#FAF8F4] hover:bg-[#EAE6DC] text-[#1F1D1A] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir demo</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePolishWithAI}
                    disabled={isPolishing}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#C85A2B]/35 bg-[#C85A2B]/10 hover:bg-[#C85A2B]/18 text-[#A5451C] text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    {isPolishing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isPolishing
                        ? "Puliendo con IA..."
                        : inspectedIsPolished
                        ? "Repulir copy con IA"
                        : "Pulir copy con IA"}
                    </span>
                  </button>

                  {inspectedIsPolished && !isPolishing && (
                    <button
                      type="button"
                      onClick={() => {
                        resetBusinessCopy(inspectedBusiness.slug);
                        toast.info("Copy restaurado a la inferencia original");
                      }}
                      title="Restaurar copy original inferido"
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-[#DCD6C8] bg-white hover:bg-[#EAE6DC] text-[#4A463F] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Original</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenClientView(inspectedBusiness.slug, true)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6E0D4] bg-white hover:bg-[#FAF8F4] text-[#4A463F] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-[#3E4528]" />
                  <span>Previsualizar con tour de bienvenida</span>
                </button>
              </div>
            </section>

            {/* Create & Bulk Import Actions */}
            <section className="bg-white border border-[#E6E0D4] rounded-xl p-5 space-y-3">
              <div>
                <h2 className="text-sm font-semibold text-[#1F1D1A]">
                  Generar nuevos microsites
                </h2>
                <p className="text-xs text-[#6B655D] mt-0.5">
                  Crea un sitio individual o importa múltiples enlaces de Google Maps.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#3E4528] hover:bg-[#2E341D] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBulkModalOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD6C8] bg-[#FAF8F4] hover:bg-[#EAE6DC] text-[#1F1D1A] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Importar lote</span>
                </button>
              </div>
            </section>

            {/* Currency & Typography Settings */}
            <section className="bg-white border border-[#E6E0D4] rounded-xl p-5 space-y-5">
              {/* Currency Toggle */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-[#C85A2B]" />
                    <h2 className="text-sm font-semibold text-[#1F1D1A]">Moneda predeterminada</h2>
                  </div>
                  <span className="text-xs font-mono text-[#6B655D] tabular-nums">
                    {bcvRate ? bcvRate.toFixed(2) : "75.00"} Bs/USD
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2EFE8] rounded-lg border border-[#E6E0D4]">
                  <button
                    type="button"
                    onClick={() => setCurrency("USD")}
                    className={`py-1.5 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      currency === "USD"
                        ? "bg-white text-[#1F1D1A] shadow-xs"
                        : "text-[#6B655D] hover:text-[#1F1D1A]"
                    }`}
                  >
                    $ USD
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency("VES")}
                    className={`py-1.5 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      currency === "VES"
                        ? "bg-white text-[#1F1D1A] shadow-xs"
                        : "text-[#6B655D] hover:text-[#1F1D1A]"
                    }`}
                  >
                    Bs. VES
                  </button>
                </div>
              </div>

              <div className="border-t border-[#EAE5DC]" />

              {/* Heading Font Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-[#3E4528]" />
                    <h2 className="text-sm font-semibold text-[#1F1D1A]">
                      Tipografía para títulos
                    </h2>
                  </div>
                  <span className="text-xs text-[#7A746B]">Global</span>
                </div>

                <div className="space-y-1.5">
                  {HEADING_FONT_OPTIONS.map((f) => {
                    const isSelected = f.id === activeFont;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => handleApplyFont(f.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#3E4528]/8 border-[#3E4528] text-[#1F1D1A]"
                            : "bg-[#FAF8F4] border-[#E6E0D4] hover:border-[#C85A2B]/50 text-[#4A463F]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-sm font-bold text-[#1F1D1A]"
                            style={{ fontFamily: f.fontFamily }}
                          >
                            {f.name}
                          </span>
                          <span className="text-[11px] font-mono text-[#7A746B] shrink-0">
                            {isSelected ? "Activa" : f.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6B655D] leading-snug mt-0.5">
                          {f.styleDesc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </aside>

          {/* Right Column: Search, Regional Filters & Microsites Directory Table */}
          <section className="lg:col-span-8 bg-white border border-[#E6E0D4] rounded-xl overflow-hidden">
            {/* Directory Toolbar */}
            <div className="p-5 border-b border-[#EAE5DC] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-[#C85A2B]" />
                  <h2 className="text-base font-semibold text-[#1F1D1A]">
                    Tabla para Google Sheets
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#6B655D] font-mono tabular-nums mr-1">
                    {rangeStart}–{rangeEnd} de {filteredBusinesses.length.toLocaleString("es-VE")}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyForGoogleSheets}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCD6C8] bg-[#FAF8F4] hover:bg-[#EAE6DC] text-[#1F1D1A] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedTable ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#3E4528]" />
                        <span>Tabla copiada</span>
                      </>
                    ) : (
                      <>
                        <Table2 className="w-3.5 h-3.5 text-[#3E4528]" />
                        <span>Copiar para Sheets</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C85A2B] hover:bg-[#A5451C] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar CSV ({filteredBusinesses.length})</span>
                  </button>
                </div>
              </div>

              {/* Domain Base Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-[#FAF8F4] border border-[#E6E0D4] rounded-lg px-3 py-2 text-xs">
                <div className="flex items-center gap-1.5 text-[#4A463F] font-medium shrink-0">
                  <Globe className="w-3.5 h-3.5 text-[#3E4528]" />
                  <span>Dominio base:</span>
                </div>
                <input
                  type="text"
                  value={baseDomain}
                  onChange={(e) => handleDomainChange(e.target.value)}
                  className="flex-1 bg-white border border-[#DCD6C8] focus:border-[#3E4528] rounded px-2.5 py-1 font-mono text-xs text-[#1F1D1A] outline-none"
                />
                <span className="text-[11px] text-[#7A746B] font-mono truncate">
                  {normalizeBaseDomain(baseDomain)}/b/&lt;slug&gt;
                </span>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#7A746B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bizSearch}
                  onChange={(e) => setBizSearch(e.target.value)}
                  placeholder="Buscar por nombre, correo, ciudad, teléfono o categoría..."
                  className="w-full bg-[#FAF8F4] border border-[#DCD6C8] focus:border-[#3E4528] rounded-lg pl-10 pr-9 py-2 text-sm text-[#1F1D1A] placeholder-[#8A847B] outline-none transition-colors"
                />
                {bizSearch && (
                  <button
                    type="button"
                    onClick={() => setBizSearch("")}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A746B] hover:text-[#1F1D1A]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Interactive Regional Filter Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {regionTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRegionFilter(tab.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      regionFilter === tab.id
                        ? "bg-[#3E4528] text-white"
                        : "bg-[#F4F1EA] text-[#4A463F] hover:bg-[#EAE5DC] hover:text-[#1F1D1A]"
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </div>
            </div>

            {/* Table Header & Rows */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EAE5DC] bg-[#FAF8F4] text-[11px] font-semibold text-[#6B655D]">
                    <th className="py-2.5 px-4">Nombre</th>
                    <th className="py-2.5 px-3">Ciudad</th>
                    <th className="py-2.5 px-3">Teléfono</th>
                    <th className="py-2.5 px-3 hidden md:table-cell">Categoría</th>
                    <th className="py-2.5 px-3 hidden xl:table-cell">URL</th>
                    <th className="py-2.5 px-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE3] text-xs">
                  {paginatedBusinesses.map((biz) => {
                    const isSelected = biz.slug === inspectedBusiness.slug;
                    const badge = getCityBadge(biz.city);
                    const polished = isBusinessPolished(biz.slug);
                    const isCopied = copiedSlug === biz.slug;
                    const fullUrl = buildClientMicrositeUrl(biz.slug, baseDomain);

                    return (
                      <tr
                        key={biz.slug}
                        onClick={() => setSelectedSlug(biz.slug)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-[#C85A2B]/8" : "hover:bg-[#FAF8F4]"
                        }`}
                      >
                        <td className="py-2.5 px-4 max-w-[200px]">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-semibold text-[#1F1D1A] truncate">
                              {biz.name}
                            </span>
                            {polished && (
                              <span className="text-[11px] font-mono text-[#C85A2B] shrink-0">
                                · IA
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#7A746B] font-mono truncate xl:hidden">
                            /b/{biz.slug}
                          </p>
                        </td>

                        <td className="py-2.5 px-3 max-w-[165px]">
                          <div className="flex items-center gap-1.5 text-[#4A463F]">
                            <span className="font-mono text-[11px] text-[#3E4528] font-semibold shrink-0">
                              {badge}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{biz.city.replace(", Venezuela", "")}</span>
                          </div>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-[#1F1D1A] tabular-nums">
                          {biz.displayPhone || biz.phone}
                        </td>

                        <td className="py-2.5 px-3 hidden md:table-cell max-w-[180px] text-[#6B655D]">
                          <span className="block truncate">{biz.category}</span>
                        </td>

                        <td className="py-2.5 px-3 hidden xl:table-cell max-w-[210px]">
                          <span className="block truncate font-mono text-[11px] text-[#3E4528]">
                            {fullUrl}
                          </span>
                        </td>

                        <td
                          className="py-2.5 px-3 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopyClientLink(biz.slug, biz.name)}
                              title={`Copiar ${fullUrl}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#DCD6C8] bg-white hover:bg-[#FAF8F4] text-[#1F1D1A] text-[11px] font-medium transition-colors cursor-pointer"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-[#3E4528]" />
                                  <span>Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Link</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenClientView(biz.slug)}
                              title="Abrir vista del cliente"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#3E4528] hover:bg-[#2E341D] text-white text-[11px] font-medium transition-colors cursor-pointer"
                            >
                              <span>Abrir</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {paginatedBusinesses.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 px-4 text-center">
                        <p className="text-sm font-medium text-[#1F1D1A]">
                          No se encontraron microsites para "{bizSearch}"
                        </p>
                        <p className="text-xs text-[#6B655D] mt-1">
                          Prueba limpiando el filtro de búsqueda o cambiando la región seleccionada.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setBizSearch("");
                            setRegionFilter("all");
                          }}
                          className="mt-3 px-4 py-2 rounded-lg bg-[#3E4528] text-white text-xs font-semibold hover:bg-[#2E341D] transition-colors cursor-pointer"
                        >
                          Mostrar todos
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {filteredBusinesses.length > PAGE_SIZE && (
              <div className="px-5 py-3.5 border-t border-[#EAE5DC] bg-[#FAF8F4] flex items-center justify-between gap-4 text-xs">
                <span className="text-[#6B655D] tabular-nums">
                  Página {currentPage} de {totalPages}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#DCD6C8] bg-white hover:bg-[#EAE6DC] text-[#1F1D1A] font-medium disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Anterior</span>
                  </button>
                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#DCD6C8] bg-white hover:bg-[#EAE6DC] text-[#1F1D1A] font-medium disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <span>Siguiente</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Modal: Add Single Business */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#14100C]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E6E0D4] rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-fade-up text-[#1F1D1A]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Cerrar"
              className="absolute top-4 right-4 text-[#7A746B] hover:text-[#1F1D1A]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2 text-[#C85A2B]">
              <Sparkles className="w-5 h-5" />
              <h3 className="font-heading text-lg font-bold text-[#1F1D1A]">
                Crear Microsite con Google Maps
              </h3>
            </div>
            <p className="text-xs text-[#6B655D] mb-4 leading-relaxed">
              Pega la URL de Google My Business o ingresa los datos del restaurante para generar su
              microsite con menú, WhatsApp y mapa.
            </p>

            <form onSubmit={handleCreateBusiness} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#4A463F] font-medium mb-1">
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
                    } catch {
                      // ignore invalid partial URL
                    }
                  }}
                  className="w-full bg-[#FAF8F4] border border-[#DCD6C8] focus:border-[#3E4528] rounded-lg px-3 py-2 text-[#1F1D1A] placeholder-[#8A847B] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#4A463F] font-medium mb-1">
                    Nombre de la Empresa *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Parrilla Don José"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#DCD6C8] focus:border-[#3E4528] rounded-lg px-3 py-2 text-[#1F1D1A] placeholder-[#8A847B] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#4A463F] font-medium mb-1">Categoría / Ramo</label>
                  <input
                    type="text"
                    placeholder="Ej. Carnes & Parrilla"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#DCD6C8] focus:border-[#3E4528] rounded-lg px-3 py-2 text-[#1F1D1A] placeholder-[#8A847B] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#4A463F] font-medium mb-1">
                  Especialidad (Extraída de reseñas o info)
                </label>
                <input
                  type="text"
                  placeholder="Ej. Famosos por su bife de chorizo y chimichurri casero"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#DCD6C8] focus:border-[#3E4528] rounded-lg px-3 py-2 text-[#1F1D1A] placeholder-[#8A847B] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#4A463F] font-medium mb-1">
                    WhatsApp / Teléfono
                  </label>
                  <input
                    type="text"
                    placeholder="584121234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#DCD6C8] focus:border-[#3E4528] rounded-lg px-3 py-2 text-[#1F1D1A] placeholder-[#8A847B] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#4A463F] font-medium mb-1">Dirección / Zona</label>
                  <input
                    type="text"
                    placeholder="Ej. Av. Bolívar, Maturín"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#DCD6C8] focus:border-[#3E4528] rounded-lg px-3 py-2 text-[#1F1D1A] placeholder-[#8A847B] outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 bg-[#F2EFE8] hover:bg-[#E6E0D4] text-[#4A463F] py-2.5 rounded-lg font-medium transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#C85A2B] hover:bg-[#A5451C] text-white py-2.5 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generar Microsite</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Bulk Import */}
      {bulkModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#14100C]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E6E0D4] rounded-2xl w-full max-w-lg p-6 shadow-2xl relative animate-fade-up text-[#1F1D1A]">
            <button
              type="button"
              onClick={() => setBulkModalOpen(false)}
              aria-label="Cerrar"
              className="absolute top-4 right-4 text-[#7A746B] hover:text-[#1F1D1A]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2 text-[#3E4528]">
              <Layers className="w-5 h-5" />
              <h3 className="font-heading text-lg font-bold text-[#1F1D1A]">
                Importador por Lotes de Google Maps
              </h3>
            </div>
            <p className="text-xs text-[#6B655D] mb-4 leading-relaxed">
              Pega múltiples enlaces de Google Maps o Google My Business (uno por línea). El sistema
              detectará nombres, categorías, coordenadas y generará un catálogo con WhatsApp para
              cada negocio.
            </p>

            <form onSubmit={handleBulkImport} className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-[#4A463F] font-medium">
                    URLs de Google Maps (1 por línea)
                  </label>
                  <span className="text-xs font-mono text-[#3E4528] tabular-nums">
                    {parsedBulkUrls.length}{" "}
                    {parsedBulkUrls.length === 1 ? "URL detectada" : "URLs detectadas"}
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={bulkUrlsText}
                  onChange={(e) => setBulkUrlsText(e.target.value)}
                  placeholder={`https://maps.google.com/?cid=123456789\nhttps://www.google.com/maps/place/La+Caba%C3%B1a+Parrilla/@9.74,-63.18,17z\nhttps://g.page/r/restaurant-demo`}
                  className="w-full bg-[#FAF8F4] border border-[#DCD6C8] focus:border-[#3E4528] rounded-lg p-3 text-[#1F1D1A] placeholder-[#8A847B] font-mono text-[11px] outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBulkModalOpen(false)}
                  className="flex-1 bg-[#F2EFE8] hover:bg-[#E6E0D4] text-[#4A463F] py-2.5 rounded-lg font-medium transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={parsedBulkUrls.length === 0}
                  className={`flex-1 py-2.5 rounded-lg font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                    parsedBulkUrls.length > 0
                      ? "bg-[#3E4528] hover:bg-[#2E341D] text-white cursor-pointer"
                      : "bg-[#EAE6DC] text-[#8A847B] cursor-not-allowed"
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Procesar lote ({parsedBulkUrls.length})</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
