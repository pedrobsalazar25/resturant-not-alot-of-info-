import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Check } from "lucide-react";
import type { MenuItem } from "@/data/menuData";
import type { BusinessOffering } from "@/types/business";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useBusiness } from "@/context/BusinessContext";

interface MenuCardProps {
  item: MenuItem | BusinessOffering;
}

export const MenuCardSkeleton = () => (
  <div className="bg-white border border-[#EAE5DC] rounded-2xl overflow-hidden animate-pulse">
    <div className="aspect-[4/3] bg-[#EAE6DC]" />
    <div className="p-3 space-y-2">
      <div className="h-4 bg-[#EAE6DC] rounded w-3/4" />
      <div className="h-3 bg-[#F1EEE7] rounded w-full" />
      <div className="flex items-center justify-between pt-1">
        <div className="h-4 bg-[#EAE6DC] rounded w-14" />
        <div className="w-8 h-8 rounded-full bg-[#EAE6DC]" />
      </div>
    </div>
  </div>
);

const MenuCard = ({ item }: MenuCardProps) => {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { formatDualPrice } = useCurrency();
  const { activeBusiness } = useBusiness();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const destinationPath = `/b/${activeBusiness.slug}/plato/${item.id}`;
  const dual = formatDualPrice(item.price);

  return (
    <div
      className="bg-white border border-[#EAE5DC] rounded-2xl overflow-hidden cursor-pointer group shadow-[0_2px_14px_rgba(28,22,18,0.05)] hover:shadow-[0_8px_24px_rgba(28,22,18,0.1)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
      onClick={() => navigate(destinationPath)}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE6DC]">
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 bg-[#EAE6DC] animate-pulse" />
        )}
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#EAE6DC] to-[#DCD6C8] p-3 text-center">
            <span className="font-heading text-xs text-[#6E6A63] line-clamp-2">{item.name}</span>
          </div>
        ) : (
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
          />
        )}
      </div>

      <div className="p-3 flex flex-col flex-1 justify-between">
        <div>
          <h3 className="font-heading text-[15px] font-semibold text-[#1F1D1A] truncate">
            {item.name}
          </h3>
          <p className="text-[#7A746B] text-[11px] mt-0.5 line-clamp-1 font-body">
            {item.description}
          </p>
        </div>

        <div className="flex items-end justify-between mt-3 gap-2">
          <div className="flex flex-col min-w-0">
            <span className="text-[#1F1D1A] font-body font-bold text-sm sm:text-[15px] leading-tight tabular-nums">
              {dual.primary}
            </span>
            <span className="text-[#8A847B] font-body text-[10px] leading-tight truncate tabular-nums">
              {dual.secondary}
            </span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              addItem(item as MenuItem);
              setJustAdded(true);
              setTimeout(() => setJustAdded(false), 900);
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-90 shrink-0 ${
              justAdded
                ? "bg-[#3E4528] text-white"
                : "bg-[#1C1612] hover:bg-[#3E4528] text-white"
            }`}
            aria-label={`Agregar ${item.name} al carrito`}
          >
            {justAdded ? (
              <Check className="w-4 h-4" strokeWidth={2.5} />
            ) : (
              <Plus className="w-4 h-4" strokeWidth={2.2} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuCard;
