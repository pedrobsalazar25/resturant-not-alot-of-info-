import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  UtensilsCrossed,
  Cake,
  Wine,
  MapPin,
  Clock,
  Phone,
  Mail,
  Star,
  ExternalLink,
  ArrowRight,
  CalendarDays,
} from "lucide-react";
import Autoplay from "embla-carousel-autoplay";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { heroBg, eventNight, events } from "@/data/menuData";
import MenuCard from "@/components/MenuCard";
import InstagramFeed from "@/components/InstagramFeed";
import { useBusiness } from "@/context/BusinessContext";

const isOpenNow = () => {
  const now = new Date();
  const hour = now.getHours();
  return hour >= 10 && hour < 22;
};

const HomePage = () => {
  const navigate = useNavigate();
  const { activeBusiness } = useBusiness();
  const open = isOpenNow();
  const [heroApi, setHeroApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  const chefPicks = activeBusiness.offerings.filter((o) => o.isChefRecommendation);
  const featuredOfferings = chefPicks.length > 0 ? chefPicks : activeBusiness.offerings.slice(0, 4);

  useEffect(() => {
    if (!heroApi) return;
    setCount(heroApi.scrollSnapList().length);
    setCurrent(heroApi.selectedScrollSnap());
    heroApi.on("select", () => setCurrent(heroApi.selectedScrollSnap()));
  }, [heroApi]);

  const basePath = `/b/${activeBusiness.slug}`;
  const cityShort = activeBusiness.city.split(",")[0]?.trim() || "Venezuela";

  const quickActions = [
    {
      label: "Cocina",
      icon: UtensilsCrossed,
      active: true,
      onClick: () => navigate(`${basePath}/cocina`),
    },
    {
      label: "Postres",
      icon: Cake,
      active: false,
      onClick: () => navigate(`${basePath}/postres`),
    },
    {
      label: "Bebidas",
      icon: Wine,
      active: false,
      onClick: () => navigate(`${basePath}/bebidas`),
    },
    {
      label: "Ubicar",
      icon: MapPin,
      active: false,
      onClick: () =>
        document.getElementById("contact-section")?.scrollIntoView({ behavior: "smooth" }),
    },
  ];

  const promoEntryCards = [
    {
      title: "Menú",
      description: "Explora nuestros platos insignia",
      image: activeBusiness.offerings[0]?.image || activeBusiness.heroImage || heroBg,
      onClick: () => navigate(`${basePath}/cocina`),
    },
    {
      title: "Eventos y Reservas",
      description: `Noches especiales y atención en ${cityShort}`,
      image: activeBusiness.offerings[1]?.image || eventNight,
      onClick: () => navigate(`${basePath}/eventos`),
    },
  ];

  return (
    <div className="pb-24 bg-[#F6F4EF] text-[#1F1D1A]">
      {/* Hero Section (Atmospheric Dark Frame above Ivory Sheet) */}
      <section className="relative h-[56vh] min-h-[410px] max-h-[520px] overflow-hidden bg-[#1C1612]">
        <Carousel
          opts={{ align: "start", loop: true }}
          plugins={[Autoplay({ delay: 5500, stopOnInteraction: false, stopOnMouseEnter: true })]}
          className="w-full h-full"
          setApi={setHeroApi}
        >
          <CarouselContent className="ml-0 h-full">
            {/* Slide 1 - Brand Editorial Hero */}
            <CarouselItem className="pl-0 relative h-[56vh] min-h-[410px] max-h-[520px] flex items-end">
              <img
                src={activeBusiness.heroImage || heroBg}
                alt={activeBusiness.name}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#14100C]/90 via-[#14100C]/55 to-[#14100C]/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14100C]/85 via-transparent to-[#14100C]/35" />

              <div className="relative z-10 w-full px-5 pb-14 max-w-xl animate-fade-up">
                <p className="text-[10px] tracking-[0.2em] uppercase text-white/75 font-body font-medium mb-2 truncate">
                  {activeBusiness.category}
                </p>

                <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white leading-[1.08] text-balance mb-2.5">
                  {activeBusiness.heroHeadline}
                </h1>

                <p className="text-white/80 font-body text-xs sm:text-sm max-w-sm leading-relaxed line-clamp-2 mb-5">
                  {activeBusiness.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    onClick={() => navigate(`${basePath}/cocina`)}
                    className="inline-flex items-center gap-3 bg-[#C85A2B] hover:bg-[#B24E23] text-white font-body font-semibold text-xs pl-5 pr-1.5 py-1.5 rounded-full shadow-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explorar Menú</span>
                    <span className="w-7 h-7 rounded-full bg-[#1C1612] text-white flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5 text-white/80 text-xs font-body tabular-nums">
                    <Star className="w-3.5 h-3.5 text-[#E59E4D] fill-[#E59E4D]" />
                    <span className="font-semibold text-white">{activeBusiness.rating.toFixed(1)}</span>
                    <span className="text-white/60">({activeBusiness.reviewCount})</span>
                    <span aria-hidden="true" className="text-white/40">·</span>
                    <span>{open ? "Abierto" : "Cerrado"}</span>
                  </div>
                </div>
              </div>
            </CarouselItem>

            {/* Slide 2 - Delivery & Direct Order */}
            <CarouselItem className="pl-0 relative h-[56vh] min-h-[410px] max-h-[520px] flex items-end">
              <img
                src={activeBusiness.offerings[0]?.image || activeBusiness.heroImage || heroBg}
                alt={`Delivery ${activeBusiness.name}`}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#14100C]/92 via-[#14100C]/60 to-[#14100C]/25" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14100C]/85 via-transparent to-[#14100C]/35" />

              <div className="relative z-10 w-full px-5 pb-14 max-w-xl">
                <p className="text-[10px] tracking-[0.2em] uppercase text-white/75 font-body font-medium mb-2">
                  Delivery Directo · {cityShort}
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white leading-[1.08] text-balance mb-2.5">
                  Llevamos {activeBusiness.shortName || activeBusiness.name} a tu mesa
                </h2>
                <p className="text-white/80 font-body text-xs sm:text-sm max-w-sm leading-relaxed line-clamp-2 mb-5">
                  {activeBusiness.specialtyTagline}
                </p>
                <a
                  href={`https://wa.me/${activeBusiness.phone}?text=${encodeURIComponent(`¡Hola ${activeBusiness.name}! Quisiera hacer un pedido para delivery a domicilio.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-[#C85A2B] hover:bg-[#B24E23] text-white font-body font-semibold text-xs pl-5 pr-1.5 py-1.5 rounded-full shadow-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Pedir por WhatsApp</span>
                  <span className="w-7 h-7 rounded-full bg-[#1C1612] text-white flex items-center justify-center">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </a>
              </div>
            </CarouselItem>

            {/* Slide 3 - Chef Signature Dish */}
            <CarouselItem className="pl-0 relative h-[56vh] min-h-[410px] max-h-[520px] flex items-end">
              <img
                src={
                  activeBusiness.offerings[1]?.image ||
                  activeBusiness.offerings[0]?.image ||
                  activeBusiness.heroImage ||
                  heroBg
                }
                alt={activeBusiness.offerings[1]?.name || activeBusiness.name}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#14100C]/90 via-[#14100C]/55 to-[#14100C]/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14100C]/85 via-transparent to-[#14100C]/35" />

              <div className="relative z-10 w-full px-5 pb-14 max-w-xl">
                <p className="text-[10px] tracking-[0.2em] uppercase text-white/75 font-body font-medium mb-2">
                  Especialidad de la Casa
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white leading-[1.08] text-balance mb-2.5">
                  {activeBusiness.offerings[1]?.name || activeBusiness.offerings[0]?.name || activeBusiness.name}
                </h2>
                <p className="text-white/80 font-body text-xs sm:text-sm max-w-sm leading-relaxed line-clamp-2 mb-5">
                  {activeBusiness.offerings[1]?.description || activeBusiness.specialtyTagline}
                </p>
                <button
                  onClick={() => navigate(`${basePath}/cocina`)}
                  className="inline-flex items-center gap-3 bg-[#C85A2B] hover:bg-[#B24E23] text-white font-body font-semibold text-xs pl-5 pr-1.5 py-1.5 rounded-full shadow-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Ver Carta Completa</span>
                  <span className="w-7 h-7 rounded-full bg-[#1C1612] text-white flex items-center justify-center">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>
            </CarouselItem>
          </CarouselContent>

          {/* Subtle Slide Indicators */}
          <div className="absolute bottom-9 right-5 z-20 flex gap-1.5">
            {Array.from({ length: count }).map((_, i) => (
              <button
                key={i}
                onClick={() => heroApi?.scrollTo(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === current ? "bg-white w-5" : "bg-white/40 w-1.5 hover:bg-white/70"
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </Carousel>
      </section>

      {/* Warm Ivory Bottom Sheet Surface */}
      <div className="bg-[#F6F4EF] rounded-t-[28px] -mt-6 relative z-10 px-4 pt-3">
        {/* Centered Sheet Handle */}
        <div className="w-10 h-1 bg-[#D6D0C4] rounded-full mx-auto mb-5" />

        {/* 4 Quick Action Circular Buttons */}
        <section className="grid grid-cols-4 gap-2 max-w-md mx-auto">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={action.onClick}
                className="flex flex-col items-center gap-2 group"
              >
                <span
                  className={`w-13 h-13 rounded-full flex items-center justify-center transition-all duration-200 group-hover:scale-105 ${
                    action.active
                      ? "bg-[#3E4528] text-white shadow-sm"
                      : "bg-[#EAE6DC] text-[#1F1D1A] group-hover:bg-[#DFDAD0]"
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </span>
                <span className="text-[11px] font-body font-medium text-[#3A3731] whitespace-nowrap">
                  {action.label}
                </span>
              </button>
            );
          })}
        </section>

        {/* 2-Column Visual Entry Cards (Menu & Reservations / Events) */}
        <section className="grid grid-cols-2 gap-3 mt-6">
          {promoEntryCards.map((card) => (
            <button
              key={card.title}
              onClick={card.onClick}
              className="bg-white border border-[#EAE5DC] rounded-2xl overflow-hidden text-left shadow-[0_2px_12px_rgba(28,22,18,0.04)] hover:shadow-[0_6px_20px_rgba(28,22,18,0.08)] transition-all group flex flex-col"
            >
              <div className="h-24 sm:h-28 w-full overflow-hidden bg-[#EAE6DC]">
                <img
                  src={card.image}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3 flex items-end justify-between gap-2 flex-1">
                <div className="min-w-0">
                  <h2 className="font-heading text-sm sm:text-base font-semibold text-[#1F1D1A] truncate">
                    {card.title}
                  </h2>
                  <p className="text-[11px] text-[#7A746B] font-body line-clamp-2 mt-0.5 leading-snug">
                    {card.description}
                  </p>
                </div>
                <span className="w-7 h-7 rounded-full border border-[#DCD6C8] text-[#1F1D1A] group-hover:bg-[#3E4528] group-hover:border-[#3E4528] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </section>

        {/* Subtle Unboxed Value Features Row */}
        {activeBusiness.features && activeBusiness.features.length > 0 && (
          <section className="mt-6 border-y border-[#E6E0D4] py-3 grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-1.5 text-center">
            {activeBusiness.features.slice(0, 4).map((feat, idx) => (
              <p key={idx} className="text-[11px] font-body text-[#57524B] truncate">
                <span className="text-[#C85A2B] mr-1" aria-hidden="true">·</span>
                {feat}
              </p>
            ))}
          </section>
        )}

        {/* Featured Menu Highlights */}
        <section className="mt-8">
          <div className="flex items-end justify-between mb-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#7A746B] font-body font-semibold">
                Selección de la Casa
              </p>
              <h2 className="font-heading text-2xl font-semibold text-[#1F1D1A] mt-0.5">
                Especialidades
              </h2>
            </div>
            <button
              onClick={() => navigate(`${basePath}/cocina`)}
              className="text-xs font-body font-semibold text-[#3E4528] hover:text-[#C85A2B] transition-colors flex items-center gap-1 whitespace-nowrap"
            >
              <span>Ver carta</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {featuredOfferings.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* Verified Google Reviews */}
        <section className="mt-10">
          <div className="flex items-end justify-between mb-3.5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-body text-[#6E6A63] tabular-nums">
                <Star className="w-3.5 h-3.5 text-[#C85A2B] fill-[#C85A2B]" />
                <span className="font-semibold text-[#1F1D1A]">{activeBusiness.rating.toFixed(1)}</span>
                <span aria-hidden="true">·</span>
                <span>{activeBusiness.reviewCount} reseñas en Google</span>
              </div>
              <h2 className="font-heading text-2xl font-semibold text-[#1F1D1A] mt-0.5">
                Opiniones de Clientes
              </h2>
            </div>
            <a
              href={activeBusiness.gmbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#3E4528] hover:text-[#C85A2B] text-xs font-body font-semibold flex items-center gap-1 shrink-0 transition-colors"
            >
              <span>Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeBusiness.reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-[#EAE5DC] rounded-2xl p-4 shadow-[0_2px_10px_rgba(28,22,18,0.03)]"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#EAE6DC] text-[#3E4528] font-bold text-xs flex items-center justify-center font-heading shrink-0">
                      {rev.author.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1F1D1A] font-body truncate">
                        {rev.author}
                      </p>
                      <p className="text-[11px] text-[#7A746B] font-body">
                        {rev.relativeTime}
                        {rev.isLocalGuide ? " · Local Guide" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex text-[#C85A2B] shrink-0">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[#4D4842] font-body leading-relaxed">
                  "{rev.text}"
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Events / Promos */}
        <section className="mt-10">
          <div className="flex items-end justify-between mb-3.5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#7A746B] font-body font-semibold">
                Agenda & Promociones
              </p>
              <h2 className="font-heading text-2xl font-semibold text-[#1F1D1A] mt-0.5">
                Noches Especiales
              </h2>
            </div>
            <button
              onClick={() => navigate(`${basePath}/eventos`)}
              className="text-[#3E4528] hover:text-[#C85A2B] text-xs font-body font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Ver todos</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <Carousel
            opts={{ align: "start", loop: true }}
            plugins={[Autoplay({ delay: 3800, stopOnInteraction: false, stopOnMouseEnter: true })]}
            className="w-full"
          >
            <CarouselContent className="-ml-3">
              {events.map((event) => (
                <CarouselItem key={event.id} className="pl-3 basis-[260px] sm:basis-[280px]">
                  <div className="bg-white border border-[#EAE5DC] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(28,22,18,0.04)]">
                    <div className="relative h-32 bg-[#EAE6DC]">
                      <img
                        src={eventNight}
                        alt={event.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-body text-[#C85A2B] font-medium mb-1">
                        <CalendarDays className="w-3.5 h-3.5" />
                        <span>{event.date}</span>
                      </div>
                      <h3 className="font-heading text-sm font-semibold text-[#1F1D1A] truncate">
                        {event.title}
                      </h3>
                      <p className="text-[#6E6A63] text-xs mt-1 line-clamp-2 font-body leading-snug">
                        {event.description}
                      </p>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </section>

        {/* Social Feed */}
        <InstagramFeed />

        {/* Contact & Interactive Map */}
        <section id="contact-section" className="mt-8 mb-4">
          <div className="flex items-end justify-between mb-3.5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#7A746B] font-body font-semibold">
                Visítanos
              </p>
              <h2 className="font-heading text-2xl font-semibold text-[#1F1D1A] mt-0.5">
                Ubicación y Contacto
              </h2>
            </div>
            <a
              href={activeBusiness.googleMapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#3E4528] hover:text-[#C85A2B] text-xs font-body font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Cómo llegar</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="bg-white border border-[#EAE5DC] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_2px_14px_rgba(28,22,18,0.05)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-[#EAE6DC] text-[#3E4528] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-xs font-body font-semibold text-[#1F1D1A]">Dirección</p>
                  <p className="text-xs text-[#6E6A63] font-body leading-snug mt-0.5">
                    {activeBusiness.address
                      ? `${activeBusiness.address}, ${activeBusiness.city}`
                      : activeBusiness.city}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-[#EAE6DC] text-[#3E4528] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-xs font-body font-semibold text-[#1F1D1A]">Teléfono / WhatsApp</p>
                  <a
                    href={`tel:+${activeBusiness.phone}`}
                    className="text-xs text-[#3E4528] font-body hover:text-[#C85A2B] transition-colors tabular-nums mt-0.5 inline-block"
                  >
                    {activeBusiness.displayPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-[#EAE6DC] text-[#3E4528] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-body font-semibold text-[#1F1D1A]">Correo</p>
                  <a
                    href={`mailto:${activeBusiness.email}`}
                    className="text-xs text-[#6E6A63] font-body hover:text-[#C85A2B] transition-colors truncate block mt-0.5"
                  >
                    {activeBusiness.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-full bg-[#EAE6DC] text-[#3E4528] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-xs font-body font-semibold text-[#1F1D1A]">Horario</p>
                  <p className="text-xs text-[#6E6A63] font-body mt-0.5">{activeBusiness.hours}</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-[#EAE5DC] h-48 relative bg-[#EAE6DC]">
              <iframe
                title={`Ubicación de ${activeBusiness.name}`}
                src={activeBusiness.mapEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                allowFullScreen
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;
