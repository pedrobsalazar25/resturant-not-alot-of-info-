import { useLocation, useNavigate } from "react-router-dom";
import { Home, UtensilsCrossed, Cake, Wine, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useBusiness } from "@/context/BusinessContext";

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const { activeBusiness } = useBusiness();

  const basePath = `/b/${activeBusiness.slug}`;

  const navItems = [
    { path: basePath, subPath: "", icon: Home, label: "Inicio" },
    { path: `${basePath}/cocina`, subPath: "cocina", icon: UtensilsCrossed, label: "Menú" },
    { path: `${basePath}/carrito`, subPath: "carrito", icon: ShoppingCart, label: "Pedido", isCart: true },
    { path: `${basePath}/postres`, subPath: "postres", icon: Cake, label: "Postres" },
    { path: `${basePath}/bebidas`, subPath: "bebidas", icon: Wine, label: "Bebidas" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none">
      <div className="max-w-lg md:max-w-2xl lg:max-w-4xl mx-auto pointer-events-auto">
        <div className="bg-[#FAF8F4]/95 backdrop-blur-md border-t border-[#E4DEC9] shadow-[0_-6px_24px_rgba(28,22,18,0.08)] grid grid-cols-5 items-center h-16 px-2">
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.subPath === "" &&
                (location.pathname === "/" || location.pathname === basePath));
            const Icon = item.icon;

            if (item.isCart) {
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 group"
                >
                  <div
                    className={`relative w-10 h-10 -mt-3 rounded-full flex items-center justify-center shadow-md transition-colors ${
                      isActive
                        ? "bg-[#C85A2B] text-white"
                        : "bg-[#3E4528] text-white group-hover:bg-[#2E341D]"
                    }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2} />
                    {totalItems > 0 && (
                      <span className="absolute -top-1 -right-1 bg-[#C85A2B] border-2 border-[#FAF8F4] text-white text-[9px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center tabular-nums">
                        {totalItems}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-body font-medium whitespace-nowrap ${
                      isActive ? "text-[#C85A2B] font-semibold" : "text-[#4A463F]"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center gap-1 py-2 transition-colors min-h-[44px] ${
                  isActive
                    ? "text-[#3E4528] font-semibold"
                    : "text-[#7A746B] hover:text-[#1F1D1A]"
                }`}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.1 : 1.65} />
                <span className="text-[10px] font-body whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
