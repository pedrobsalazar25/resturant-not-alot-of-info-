import { useState, useMemo, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  Search,
  X,
  Home,
  UtensilsCrossed,
  Cake,
  Wine,
  ShoppingCart,
  CalendarDays,
  Phone,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useBusiness } from "@/context/BusinessContext";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const TopNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItems } = useCart();
  const { currency, setCurrency, bcvRate, formatCurrency } = useCurrency();
  const { activeBusiness } = useBusiness();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const basePath = `/b/${activeBusiness.slug}`;
  const isLightTop =
    location.pathname.includes("/plato/") || location.pathname.includes("/carrito");

  const menuLinks = [
    { path: basePath, icon: Home, label: "Inicio" },
    { path: `${basePath}/eventos`, icon: CalendarDays, label: "Eventos y Promociones" },
    { path: `${basePath}/cocina`, icon: UtensilsCrossed, label: "Cocina & Especialidades" },
    { path: `${basePath}/postres`, icon: Cake, label: "Postres" },
    { path: `${basePath}/bebidas`, icon: Wine, label: "Bebidas" },
    { path: `${basePath}/carrito`, icon: ShoppingCart, label: "Carrito" },
  ];

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return activeBusiness.offerings
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [searchQuery, activeBusiness.offerings]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setSearchQuery("");
      }
    };
    if (searchOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [searchOpen]);

  return (
    <nav
      className={`sticky top-0 z-40 transition-colors ${
        isLightTop
          ? "bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E6E0D4] text-[#1F1D1A]"
          : "-mb-14 bg-transparent text-white"
      }`}
    >
      <div
        className={`flex items-center justify-between px-4 ${
          isLightTop
            ? "h-14"
            : "h-16 pb-2 bg-gradient-to-b from-[#14100C] via-[#14100C]/70 to-transparent"
        }`}
      >
        {/* Menu Trigger */}
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <button
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                isLightTop
                  ? "bg-white border border-[#E6E0D4] text-[#1F1D1A] hover:border-[#3E4528]/40 shadow-xs"
                  : "bg-white/12 text-white hover:bg-white/20"
              }`}
              aria-label="Abrir menú"
            >
              <Menu className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="bg-[#FAF8F4] border-r border-[#E6E0D4] w-72 p-0 text-[#1F1D1A]"
          >
            <SheetHeader className="p-5 pb-3 border-b border-[#EAE5DC]">
              <SheetTitle className="flex items-center gap-3 text-left">
                {activeBusiness.logoImage ? (
                  <img
                    src={activeBusiness.logoImage}
                    alt={activeBusiness.name}
                    referrerPolicy="no-referrer"
                    className="h-9 object-contain"
                  />
                ) : (
                  <span className="font-heading text-xl font-semibold text-[#1F1D1A] tracking-tight">
                    {activeBusiness.name}
                  </span>
                )}
              </SheetTitle>
            </SheetHeader>

            <div className="flex flex-col py-2">
              {menuLinks.map(({ path, icon: Icon, label }) => (
                <button
                  key={path}
                  onClick={() => {
                    navigate(path);
                    setSheetOpen(false);
                  }}
                  className="flex items-center gap-3.5 px-6 py-3 text-[#4A463F] hover:text-[#1F1D1A] hover:bg-[#EAE6DC]/60 transition-colors font-body text-sm font-medium text-left"
                >
                  <Icon className="w-4 h-4 text-[#3E4528] shrink-0" strokeWidth={1.75} />
                  <span>{label}</span>
                  {path.includes("/carrito") && totalItems > 0 && (
                    <span className="ml-auto bg-[#C85A2B] text-white text-[10px] font-bold rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center tabular-nums">
                      {totalItems}
                    </span>
                  )}
                </button>
              ))}

              <button
                onClick={() => {
                  const el = document.getElementById("contact-section");
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth" });
                  } else {
                    navigate(basePath);
                    setTimeout(
                      () =>
                        document
                          .getElementById("contact-section")
                          ?.scrollIntoView({ behavior: "smooth" }),
                      300
                    );
                  }
                  setSheetOpen(false);
                }}
                className="flex items-center gap-3.5 px-6 py-3 text-[#4A463F] hover:text-[#1F1D1A] hover:bg-[#EAE6DC]/60 transition-colors font-body text-sm font-medium text-left"
              >
                <Phone className="w-4 h-4 text-[#3E4528] shrink-0" strokeWidth={1.75} />
                <span>Ubicación y Contacto</span>
              </button>

              <div className="my-3 mx-6 border-t border-[#E6E0D4]" />
              <p className="px-6 text-[10px] uppercase tracking-widest text-[#7A746B] font-body font-semibold mb-1">
                Moneda
              </p>
              {bcvRate && (
                <p className="px-6 text-[11px] text-[#3E4528] font-body mb-2 tabular-nums">
                  Tasa BCV: 1 USD ={" "}
                  {bcvRate.toLocaleString("es-VE", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  Bs.
                </p>
              )}
              <div className="flex px-6 gap-2">
                <button
                  onClick={() => setCurrency("USD")}
                  className={`px-3.5 py-1.5 text-xs rounded-full font-body font-semibold transition-colors ${
                    currency === "USD"
                      ? "bg-[#3E4528] text-white"
                      : "text-[#4A463F] bg-[#EAE6DC] hover:bg-[#DFDAD0]"
                  }`}
                >
                  USD ($)
                </button>
                <button
                  onClick={() => setCurrency("VES")}
                  className={`px-3.5 py-1.5 text-xs rounded-full font-body font-semibold transition-colors ${
                    currency === "VES"
                      ? "bg-[#3E4528] text-white"
                      : "text-[#4A463F] bg-[#EAE6DC] hover:bg-[#DFDAD0]"
                  }`}
                >
                  VES (Bs.)
                </button>
              </div>

              <div className="my-3 mx-6 border-t border-[#E6E0D4]" />
              <p className="px-6 text-[10px] uppercase tracking-widest text-[#7A746B] font-body font-semibold mb-2">
                Redes Sociales
              </p>
              <div className="flex px-6 gap-2.5">
                <a
                  href={activeBusiness.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#EAE6DC] text-[#1F1D1A] hover:bg-[#3E4528] hover:text-white flex items-center justify-center transition-colors"
                  aria-label="Instagram"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </a>
                <a
                  href={activeBusiness.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#EAE6DC] text-[#1F1D1A] hover:bg-[#3E4528] hover:text-white flex items-center justify-center transition-colors"
                  aria-label="Facebook"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Brand Wordmark */}
        <button
          onClick={() => navigate(basePath)}
          className="flex items-center gap-2 hover:opacity-85 transition-opacity min-w-0"
        >
          {activeBusiness.logoImage ? (
            <img
              src={activeBusiness.logoImage}
              alt={activeBusiness.name}
              referrerPolicy="no-referrer"
              className="h-8 object-contain"
            />
          ) : (
            <span
              className={`font-heading text-lg sm:text-xl font-semibold tracking-tight truncate max-w-[170px] sm:max-w-[260px] ${
                isLightTop ? "text-[#1F1D1A]" : "text-white"
              }`}
            >
              {activeBusiness.shortName || activeBusiness.name}
            </span>
          )}
        </button>

        {/* Right Actions: Currency Toggle Switch + Search */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={currency === "VES"}
            aria-label="Cambiar moneda entre USD y Bolívares"
            onClick={() => setCurrency(currency === "USD" ? "VES" : "USD")}
            className={`relative inline-flex items-center h-8 w-[88px] rounded-full p-0.5 transition-colors shadow-xs shrink-0 ${
              isLightTop
                ? "bg-[#EAE6DC] border border-[#DCD6C8] hover:border-[#3E4528]/50"
                : "bg-black/45 border border-white/25 hover:border-white/50"
            }`}
            title={`Cambiar moneda (Tasa BCV: ${bcvRate ? bcvRate.toFixed(2) : "75.00"} Bs.)`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-0.5 left-0.5 h-[26px] w-[41px] rounded-full shadow-xs transition-transform duration-200 ease-out ${
                isLightTop ? "bg-[#3E4528]" : "bg-[#C85A2B]"
              } ${currency === "VES" ? "translate-x-[41px]" : "translate-x-0"}`}
            />
            <span className="relative z-10 grid grid-cols-2 w-full text-[10px] font-body font-bold tracking-tight whitespace-nowrap">
              <span
                className={`text-center transition-colors duration-200 ${
                  currency === "USD"
                    ? "text-white"
                    : isLightTop
                    ? "text-[#4A463F]"
                    : "text-white/75"
                }`}
              >
                USD
              </span>
              <span
                className={`text-center transition-colors duration-200 ${
                  currency === "VES"
                    ? "text-white"
                    : isLightTop
                    ? "text-[#4A463F]"
                    : "text-white/75"
                }`}
              >
                Bs.
              </span>
            </span>
          </button>

          <button
            onClick={() => setSearchOpen(true)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0 ${
              isLightTop
                ? "bg-white border border-[#E6E0D4] text-[#1F1D1A] hover:border-[#3E4528]/40 shadow-xs"
                : "bg-white text-[#1F1D1A] hover:bg-[#F6F4EF] shadow-xs"
            }`}
            aria-label="Buscar en el menú"
          >
            <Search className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          ref={searchRef}
          className="absolute top-14 left-0 right-0 bg-[#FAF8F4] border-b border-[#E6E0D4] p-4 shadow-xl animate-fade-up text-[#1F1D1A]"
        >
          <div className="relative max-w-lg mx-auto">
            <input
              type="text"
              placeholder={`Buscar en ${activeBusiness.name}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="w-full bg-white border border-[#DED8CC] rounded-full py-2.5 pl-10 pr-10 text-[#1F1D1A] placeholder-[#8A847B] font-body text-sm focus:outline-none focus:border-[#3E4528]"
            />
            <Search className="w-4 h-4 text-[#3E4528] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <button
              onClick={() => {
                setSearchOpen(false);
                setSearchQuery("");
              }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7A746B] hover:text-[#1F1D1A]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {searchQuery.trim() && (
            <div className="max-w-lg mx-auto mt-3 max-h-60 overflow-y-auto space-y-1.5 no-scrollbar">
              {searchResults.length === 0 ? (
                <p className="text-center text-[#7A746B] text-xs py-4 font-body">
                  No se encontraron platos
                </p>
              ) : (
                searchResults.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      navigate(`${basePath}/plato/${item.id}`);
                      setSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#EAE6DC]/60 cursor-pointer transition-colors"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-xl object-cover bg-[#EAE6DC]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[#1F1D1A] text-xs font-semibold font-body truncate">
                        {item.name}
                      </p>
                      <p className="text-[#3E4528] text-xs font-bold font-body tabular-nums">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default TopNav;
