import { lazy, Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/context/CartContext";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { BusinessProvider } from "@/context/BusinessContext";
import BottomNav from "@/components/BottomNav";
import TopNav from "@/components/TopNav";
import WhatsAppBubble from "@/components/WhatsAppBubble";
import ScrollToTop from "@/components/ScrollToTop";
import PullToRefresh from "@/components/PullToRefresh";
import WelcomeTourModal from "@/components/WelcomeTourModal";
import TawkToChat from "@/components/TawkToChat";
import { applyStoredHeadingFont } from "@/lib/adminConfig";

const HomePage = lazy(() => import("@/pages/HomePage"));
const MenuCategoryPage = lazy(() => import("@/pages/MenuCategoryPage"));
const ProductPage = lazy(() => import("@/pages/ProductPage"));
const CartPage = lazy(() => import("@/pages/CartPage"));
const PagoMovilPage = lazy(() => import("@/pages/PagoMovilPage"));
const PaymentDetailsPage = lazy(() => import("@/pages/PaymentDetailsPage"));
const EventsPage = lazy(() => import("@/pages/EventsPage"));
const AdminPage = lazy(() => import("@/pages/AdminPage"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const queryClient = new QueryClient();

const AppContent = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname === "/admin" || location.pathname.startsWith("/admin/");

  useEffect(() => {
    applyStoredHeadingFont();
  }, []);

  if (isAdminRoute) {
    return (
      <>
        <TawkToChat />
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#F6F4EF]">
              <div className="w-8 h-8 border-2 border-[#3E4528]/25 border-t-[#3E4528] rounded-full animate-spin" />
            </div>
          }
        >
          <Routes>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/*" element={<AdminPage />} />
          </Routes>
        </Suspense>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#3D3025]">
      <TawkToChat />
      <WelcomeTourModal />

      <div className="max-w-lg md:max-w-2xl lg:max-w-4xl mx-auto relative min-h-screen bg-[#F6F4EF] text-[#1F1D1A] shadow-[0_24px_80px_rgba(0,0,0,0.45)] overflow-x-clip">
        <ScrollToTop />
        <TopNav />
        <PullToRefresh>
          <div>
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#F6F4EF]">
                  <div className="w-8 h-8 border-2 border-[#3E4528]/25 border-t-[#3E4528] rounded-full animate-spin" />
                </div>
              }
            >
              <Routes>
                {/* Dynamic business routes */}
                <Route path="/b/:slug" element={<HomePage />} />
                <Route path="/b/:slug/cocina" element={<MenuCategoryPage category="cocina" />} />
                <Route path="/b/:slug/postres" element={<MenuCategoryPage category="postres" />} />
                <Route path="/b/:slug/bebidas" element={<MenuCategoryPage category="bebidas" />} />
                <Route path="/b/:slug/plato/:id" element={<ProductPage />} />
                <Route path="/b/:slug/carrito" element={<CartPage />} />
                <Route path="/b/:slug/pago-movil" element={<PagoMovilPage />} />
                <Route
                  path="/b/:slug/transferencia"
                  element={<PaymentDetailsPage method="transferencia" />}
                />
                <Route path="/b/:slug/zelle" element={<PaymentDetailsPage method="zelle" />} />
                <Route path="/b/:slug/eventos" element={<EventsPage />} />

                {/* Root & fallback routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/cocina" element={<MenuCategoryPage category="cocina" />} />
                <Route path="/postres" element={<MenuCategoryPage category="postres" />} />
                <Route path="/bebidas" element={<MenuCategoryPage category="bebidas" />} />
                <Route path="/plato/:id" element={<ProductPage />} />
                <Route path="/carrito" element={<CartPage />} />
                <Route path="/pago-movil" element={<PagoMovilPage />} />
                <Route
                  path="/transferencia"
                  element={<PaymentDetailsPage method="transferencia" />}
                />
                <Route path="/zelle" element={<PaymentDetailsPage method="zelle" />} />
                <Route path="/eventos" element={<EventsPage />} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </div>
        </PullToRefresh>
        <WhatsAppBubble />
        <BottomNav />
      </div>
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CurrencyProvider>
        <CartProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <BusinessProvider>
              <AppContent />
            </BusinessProvider>
          </BrowserRouter>
        </CartProvider>
      </CurrencyProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
