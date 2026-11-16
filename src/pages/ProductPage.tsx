import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  ChevronRight,
  Share2,
  Star,
  Clock,
  Sparkles,
  MessageSquarePlus,
} from "lucide-react";
import { useState, useEffect } from "react";
import Autoplay from "embla-carousel-autoplay";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { getItemById, getPairsWellWith, getItemsByCategory } from "@/data/menuData";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useBusiness } from "@/context/BusinessContext";
import MenuCard from "@/components/MenuCard";
import { toast } from "sonner";

const ProductPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { formatDualPrice } = useCurrency();
  const { activeBusiness } = useBusiness();
  const [quantity, setQuantity] = useState(1);
  const [itemNote, setItemNote] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [heroLoaded, setHeroLoaded] = useState<Record<number, boolean>>({});
  const [heroApi, setHeroApi] = useState<CarouselApi>();
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    if (!heroApi) return;
    const onSelect = () => setHeroIndex(heroApi.selectedScrollSnap());
    heroApi.on("select", onSelect);
    onSelect();
    return () => {
      heroApi.off("select", onSelect);
    };
  }, [heroApi]);

  const item =
    (activeBusiness.offerings.find((o) => o.id === id) as any) || getItemById(id || "");

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F4EF] text-[#6E6A63]">
        <p className="font-body text-sm">Plato no encontrado</p>
      </div>
    );
  }

  const basePath = `/b/${activeBusiness.slug}`;
  const heroImages = item.images && item.images.length > 0 ? item.images : [item.image];
  const hasMultipleImages = heroImages.length > 1;

  const businessPeers = activeBusiness.offerings.filter((o) => o.id !== item.id);
  const pairs =
    businessPeers.length > 0 ? businessPeers.slice(0, 5) : getPairsWellWith(item);
  const moreFromCategory =
    businessPeers.filter((o) => o.category === item.category).length > 0
      ? businessPeers.filter((o) => o.category === item.category).slice(0, 4)
      : getItemsByCategory(item.category)
          .filter((i) => i.id !== item.id)
          .slice(0, 4);

  const categoryLabels: Record<string, string> = {
    cocina: "Cocina",
    postres: "Postres",
    bebidas: "Bebidas",
  };

  const quickNoteSuggestions =
    item.category === "bebidas"
      ? ["Sin hielo", "Poco hielo", "Bien fría", "Sin azúcar"]
      : item.category === "postres"
        ? ["Sin sirope", "Poco dulce", "Para regalo", "Cubiertos aparte"]
        : ["Sin cebolla", "Salsa aparte", "Bien cocido", "Sin picante"];

  const toggleSuggestion = (tag: string) => {
    const parts = itemNote
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = parts.some((p) => p.toLowerCase() === tag.toLowerCase());
    if (exists) {
      setItemNote(parts.filter((p) => p.toLowerCase() !== tag.toLowerCase()).join(", "));
    } else {
      setItemNote([...parts, tag].join(", "));
    }
  };

  const handleAddToCart = () => {
    addItem(item, quantity, itemNote);
    toast.success(`${item.name} agregado al pedido`);
    navigate(-1);
  };

  const totalDual = formatDualPrice(item.price * quantity);
  const dualPrice = formatDualPrice(item.price);
  const shareText = `¡Mira este plato de ${activeBusiness.name}! ${item.name} - ${dualPrice.full}\n${item.description}`;
  const shareUrl = window.location.href;

  const handleShareInstagram = () => {
    navigator.clipboard?.writeText(`${item.name} - ${activeBusiness.name} · ${shareUrl}`);
    toast.success("Enlace copiado para compartir");
    setShareOpen(false);
  };

  return (
    <div className="pb-24 min-h-screen bg-[#F6F4EF] text-[#1F1D1A]">
      {/* Hero Image Gallery */}
      <div className="relative h-[44vh] min-h-[320px] max-h-[420px] bg-[#EAE6DC] rounded-b-[28px] overflow-hidden">
        {hasMultipleImages ? (
          <Carousel
            opts={{ align: "start", loop: true }}
            setApi={setHeroApi}
            className="w-full h-full"
          >
            <CarouselContent className="-ml-0 h-full">
              {heroImages.map((img: string, idx: number) => (
                <CarouselItem key={idx} className="pl-0 h-full">
                  <div className="relative w-full h-full">
                    {!heroLoaded[idx] && (
                      <div className="absolute inset-0 bg-[#EAE6DC] animate-pulse" />
                    )}
                    <img
                      src={img}
                      alt={`${item.name} - foto ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover transition-opacity duration-300 ${
                        heroLoaded[idx] ? "opacity-100" : "opacity-0"
                      }`}
                      onLoad={() => setHeroLoaded((prev) => ({ ...prev, [idx]: true }))}
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
              {heroImages.map((_: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => heroApi?.scrollTo(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === heroIndex ? "bg-white w-5" : "bg-white/60 w-1.5"
                  }`}
                  aria-label={`Imagen ${idx + 1}`}
                />
              ))}
            </div>
          </Carousel>
        ) : (
          <>
            {!heroLoaded[0] && <div className="absolute inset-0 bg-[#EAE6DC] animate-pulse" />}
            <img
              src={heroImages[0]}
              alt={item.name}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                heroLoaded[0] ? "opacity-100" : "opacity-0"
              }`}
              onLoad={() => setHeroLoaded((prev) => ({ ...prev, 0: true }))}
            />
          </>
        )}

        {/* Floating White Circular Controls */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white text-[#1F1D1A] shadow-md flex items-center justify-center z-10 hover:bg-[#F6F4EF] transition-colors"
          aria-label="Volver"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <button
          onClick={() => setShareOpen(!shareOpen)}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white text-[#1F1D1A] shadow-md flex items-center justify-center z-10 hover:bg-[#F6F4EF] transition-colors"
          aria-label="Compartir plato"
        >
          <Share2 className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Share Popover Bar */}
      {shareOpen && (
        <div className="px-5 pt-3 flex flex-wrap gap-2 animate-fade-up">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#E6E0D4] text-xs font-body font-medium text-[#1F1D1A] hover:border-[#3E4528]"
          >
            WhatsApp
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(shareText)}&u=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#E6E0D4] text-xs font-body font-medium text-[#1F1D1A] hover:border-[#3E4528]"
          >
            Facebook
          </a>
          <button
            onClick={handleShareInstagram}
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#E6E0D4] text-xs font-body font-medium text-[#1F1D1A] hover:border-[#3E4528]"
          >
            Copiar enlace
          </button>
        </div>
      )}

      {/* Dish Title & Metadata */}
      <div className="px-5 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[#1F1D1A] leading-tight">
              {item.name}
            </h1>
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#7A746B] font-body font-medium mt-1">
              {categoryLabels[item.category] || "Especialidad"}
              {item.isChefRecommendation ? " · Recomendación del Chef" : ""}
            </p>
          </div>
        </div>

        {/* Bold Price + Dual Rate */}
        <div className="mt-3 flex items-baseline gap-2.5">
          <span className="font-body text-2xl font-bold text-[#1F1D1A] tabular-nums">
            {dualPrice.primary}
          </span>
          <span className="font-body text-xs text-[#7A746B] tabular-nums">
            · {dualPrice.secondary}
          </span>
        </div>

        {/* Unboxed Metadata Row */}
        <div className="mt-3 pt-3 border-t border-[#E6E0D4] flex flex-wrap items-center gap-3 text-xs font-body text-[#4D4842] tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-[#C85A2B] fill-[#C85A2B]" />
            <strong className="font-semibold text-[#1F1D1A]">
              {activeBusiness.rating.toFixed(1)}
            </strong>{" "}
            ({activeBusiness.reviewCount}+)
          </span>
          <span className="text-[#CFC9BD]" aria-hidden="true">|</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#6E6A63]" />
            20–30 min
          </span>
          <span className="text-[#CFC9BD]" aria-hidden="true">|</span>
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#C85A2B]" />
            Preparación fresca
          </span>
        </div>

        {/* Editorial Description */}
        <p className="mt-4 text-sm text-[#4D4842] font-body leading-relaxed">
          {item.description}
        </p>

        {/* Quick Kitchen Note */}
        <div className="mt-5 bg-white border border-[#EAE5DC] rounded-2xl p-3.5 space-y-2.5 shadow-[0_2px_10px_rgba(28,22,18,0.03)]">
          <label
            htmlFor="dish-quick-note"
            className="flex items-center gap-1.5 text-xs font-body font-semibold text-[#1F1D1A]"
          >
            <MessageSquarePlus className="w-3.5 h-3.5 text-[#C85A2B]" />
            <span>Nota rápida para este plato (opcional)</span>
          </label>

          <div className="flex flex-wrap gap-1.5">
            {quickNoteSuggestions.map((tag) => {
              const active = itemNote
                .split(",")
                .map((s) => s.trim().toLowerCase())
                .includes(tag.toLowerCase());
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleSuggestion(tag)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-body font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#3E4528] text-white"
                      : "bg-[#FAF8F4] border border-[#E2DDD2] text-[#4D4842] hover:border-[#3E4528]/40"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <input
            id="dish-quick-note"
            type="text"
            maxLength={120}
            value={itemNote}
            onChange={(e) => setItemNote(e.target.value)}
            placeholder="Ej. Sin cebolla, salsa aparte, extra servilletas..."
            className="w-full min-h-[42px] bg-[#FAF8F4] border border-[#E2DDD2] focus:border-[#3E4528] rounded-xl px-3 py-2 text-xs font-body text-[#1F1D1A] placeholder-[#9A948B] outline-none"
          />
        </div>

        {/* Contiguous Purchase Module */}
        <div className="mt-5 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-[#E5DFD3] rounded-full px-2 h-12 shrink-0 shadow-xs">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#1F1D1A] hover:bg-[#EAE6DC] transition-colors"
              aria-label="Disminuir cantidad"
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <span className="text-sm font-body font-bold w-5 text-center text-[#1F1D1A] tabular-nums">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#1F1D1A] hover:bg-[#EAE6DC] transition-colors"
              aria-label="Aumentar cantidad"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <button
            onClick={handleAddToCart}
            className="flex-1 h-12 rounded-full bg-[#3E4528] hover:bg-[#2E341D] text-white font-body font-semibold text-sm px-5 flex items-center justify-between shadow-md active:scale-[0.99] transition-all"
          >
            <span>Agregar al pedido</span>
            <span className="tabular-nums font-bold border-l border-white/25 pl-3">
              {totalDual.primary}
            </span>
          </button>
        </div>
      </div>

      {/* Pairs Well With (Circular Thumbnails Row matching Screen 2) */}
      {pairs.length > 0 && (
        <section className="px-5 mt-8">
          <h2 className="font-heading text-lg font-semibold text-[#1F1D1A] mb-3">
            Combina Bien Con
          </h2>
          <Carousel
            opts={{ align: "start", loop: true }}
            plugins={[Autoplay({ delay: 3200, stopOnInteraction: false, stopOnMouseEnter: true })]}
            className="w-full"
          >
            <CarouselContent className="-ml-3">
              {pairs.map((p) => (
                <CarouselItem key={p.id} className="pl-3 basis-1/4 sm:basis-1/5">
                  <button
                    onClick={() => navigate(`${basePath}/plato/${p.id}`)}
                    className="flex flex-col items-center gap-1.5 text-center w-full group"
                  >
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-white border border-[#EAE5DC] p-1 shadow-xs">
                      <img
                        src={p.image}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <span className="text-[11px] font-body text-[#4D4842] line-clamp-1 w-full">
                      {p.name}
                    </span>
                  </button>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </section>
      )}

      {/* More from Category */}
      {moreFromCategory.length > 0 && (
        <section className="px-5 mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading text-lg font-semibold text-[#1F1D1A]">
              Más de {categoryLabels[item.category]}
            </h2>
            <Link
              to={`${basePath}/${item.category}`}
              className="flex items-center gap-1 text-[#3E4528] hover:text-[#C85A2B] font-body text-xs font-semibold transition-colors"
            >
              <span>Ver todo</span>
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {moreFromCategory.map((p) => (
              <MenuCard key={p.id} item={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductPage;