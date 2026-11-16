import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShoppingBag, Search, X } from "lucide-react";
import { getItemsByCategory, heroBg, type Category } from "@/data/menuData";
import MenuCard, { MenuCardSkeleton } from "@/components/MenuCard";
import { useBusiness } from "@/context/BusinessContext";
import { useCart } from "@/context/CartContext";

interface MenuCategoryPageProps {
  category: Category;
}

type MenuFilter = "all" | Category;

const MenuCategoryPage = ({ category }: MenuCategoryPageProps) => {
  const navigate = useNavigate();
  const { activeBusiness } = useBusiness();
  const { totalItems } = useCart();
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<MenuFilter>(category);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setActiveFilter(category);
  }, [category]);

  useEffect(() => {
    setSearchQuery("");
  }, [activeBusiness.slug]);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 220);
    return () => clearTimeout(t);
  }, [activeFilter, activeBusiness.slug]);

  const filterTabs: Array<{ id: MenuFilter; label: string }> = [
    { id: "all", label: "Todos" },
    { id: "cocina", label: "Cocina" },
    { id: "postres", label: "Postres" },
    { id: "bebidas", label: "Bebidas" },
  ];

  const baseItems = useMemo(() => {
    if (activeFilter === "all") {
      return activeBusiness.offerings.length > 0
        ? activeBusiness.offerings
        : [
            ...getItemsByCategory("cocina").slice(0, 4),
            ...getItemsByCategory("postres").slice(0, 2),
            ...getItemsByCategory("bebidas").slice(0, 2),
          ];
    }
    const filtered = activeBusiness.offerings.filter((i) => i.category === activeFilter);
    return filtered.length > 0 ? filtered : getItemsByCategory(activeFilter);
  }, [activeBusiness.offerings, activeFilter]);

  const items = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return baseItems;
    return baseItems.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }, [baseItems, searchQuery]);

  const headerTitle =
    activeFilter === "all"
      ? "Nuestro Menú"
      : activeFilter === "cocina"
      ? "Cocina & Platos"
      : activeFilter === "postres"
      ? "Postres & Dulces"
      : "Bebidas";

  return (
    <div className="pb-24 min-h-screen bg-[#F6F4EF] text-[#1F1D1A]">
      {/* Dark Atmospheric Banner */}
      <section className="relative h-64 sm:h-72 overflow-hidden bg-[#1C1612]">
        <img
          src={activeBusiness.heroImage || heroBg}
          alt={activeBusiness.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14100C]/90 via-[#14100C]/55 to-[#14100C]/45" />

        {/* Floating Top Controls */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-16">
          <button
            onClick={() => navigate(`/b/${activeBusiness.slug}`)}
            className="w-10 h-10 rounded-full bg-white text-[#1F1D1A] shadow-md flex items-center justify-center hover:bg-[#F6F4EF] transition-colors"
            aria-label="Volver al inicio"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          </button>

          <button
            onClick={() => navigate(`/b/${activeBusiness.slug}/carrito`)}
            className="relative w-10 h-10 rounded-full bg-white text-[#1F1D1A] shadow-md flex items-center justify-center hover:bg-[#F6F4EF] transition-colors"
            aria-label="Ir al pedido"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#C85A2B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {totalItems}
              </span>
            )}
          </button>
        </div>

        {/* Title & Kicker */}
        <div className="absolute bottom-9 left-5 right-5 z-10">
          <p className="text-[10px] tracking-[0.2em] uppercase text-white/75 font-body font-medium mb-1 truncate">
            Descubre · {activeBusiness.shortName || activeBusiness.name}
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white leading-tight">
            {headerTitle}
          </h1>
        </div>
      </section>

      {/* Overlapping Warm Ivory Sheet */}
      <div className="bg-[#F6F4EF] rounded-t-[28px] -mt-6 relative z-10 px-4 pt-3">
        <div className="w-10 h-1 bg-[#D6D0C4] rounded-full mx-auto mb-4" />

        {/* Dish Search Bar */}
        <div className="relative mb-3">
          <Search className="w-4 h-4 text-[#7A746B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar plato, bebida o ingrediente..."
            aria-label="Buscar plato en el menú"
            className="w-full min-h-[44px] bg-white border border-[#E2DDD2] focus:border-[#3E4528] rounded-full pl-10 pr-10 py-2 text-xs font-body text-[#1F1D1A] placeholder-[#8A847B] shadow-[0_2px_10px_rgba(28,22,18,0.03)] outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#7A746B] hover:text-[#1F1D1A] hover:bg-[#EAE6DC]/60 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Interactive Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {filterTabs.map((tab) => {
            const isSelected = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-body font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? "bg-[#3E4528] text-white shadow-xs"
                    : "bg-[#EAE6DC] text-[#4A463F] hover:bg-[#DFDAD0]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <MenuCardSkeleton key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-6 bg-white border border-[#EAE5DC] rounded-2xl p-6 text-center space-y-3">
            <p className="font-heading text-base font-semibold text-[#1F1D1A]">
              No encontramos "{searchQuery}" en esta categoría
            </p>
            <p className="text-xs font-body text-[#6E6A63]">
              Prueba buscando en todo el menú o limpia el filtro actual.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {activeFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setActiveFilter("all")}
                  className="min-h-[40px] px-4 rounded-full bg-[#3E4528] hover:bg-[#2E341D] text-white font-body font-semibold text-xs transition-colors cursor-pointer"
                >
                  Buscar en todo el menú
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="min-h-[40px] px-4 rounded-full bg-[#EAE6DC] hover:bg-[#DFDAD0] text-[#1F1D1A] font-body font-semibold text-xs transition-colors cursor-pointer"
              >
                Limpiar búsqueda
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {items.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuCategoryPage;
