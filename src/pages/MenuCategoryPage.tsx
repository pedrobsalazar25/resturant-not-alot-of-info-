import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShoppingBag } from "lucide-react";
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

  useEffect(() => {
    setActiveFilter(category);
  }, [category]);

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

  const items = useMemo(() => {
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

        {/* Interactive Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {filterTabs.map((tab) => {
            const isSelected = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-body font-medium transition-colors whitespace-nowrap shrink-0 ${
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
        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <MenuCardSkeleton key={i} />)
            : items.map((item) => <MenuCard key={item.id} item={item} />)}
        </div>
      </div>
    </div>
  );
};

export default MenuCategoryPage;
