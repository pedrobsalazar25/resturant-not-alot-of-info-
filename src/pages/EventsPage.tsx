import { useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { events, eventNight } from "@/data/menuData";
import { useBusiness } from "@/context/BusinessContext";

const EventsPage = () => {
  const navigate = useNavigate();
  const { activeBusiness } = useBusiness();

  return (
    <div className="pb-24 min-h-screen bg-[#F6F4EF] text-[#1F1D1A]">
      {/* Dark Banner */}
      <div className="relative h-64 overflow-hidden bg-[#1C1612]">
        <img
          src={eventNight}
          alt="Eventos y Promociones"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14100C]/90 via-[#14100C]/45 to-[#14100C]/45" />

        <button
          onClick={() => navigate(-1)}
          className="absolute top-16 left-4 w-10 h-10 rounded-full bg-white text-[#1F1D1A] shadow-md flex items-center justify-center hover:bg-[#F6F4EF] transition-colors z-10"
          aria-label="Volver"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <div className="absolute bottom-9 left-5 right-5 z-10">
          <p className="text-[10px] tracking-[0.2em] uppercase text-white/75 font-body font-medium mb-1">
            Agenda · {activeBusiness.shortName || activeBusiness.name}
          </p>
          <h1 className="font-heading text-3xl font-semibold text-white">
            Eventos y Promociones
          </h1>
        </div>
      </div>

      {/* Warm Ivory Sheet */}
      <div className="bg-[#F6F4EF] rounded-t-[28px] -mt-6 relative z-10 px-4 pt-3">
        <div className="w-10 h-1 bg-[#D6D0C4] rounded-full mx-auto mb-5" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {events.map((event) => (
            <div
              key={event.id}
              className="bg-white border border-[#EAE5DC] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(28,22,18,0.04)]"
            >
              <div className="relative h-36 bg-[#EAE6DC]">
                <img
                  src={eventNight}
                  alt={event.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-body font-medium text-[#C85A2B] mb-1">
                  <CalendarDays className="w-3.5 h-3.5" />
                  <span>{event.date}</span>
                </div>
                <h3 className="font-heading text-base font-semibold text-[#1F1D1A]">
                  {event.title}
                </h3>
                <p className="text-[#6E6A63] text-xs mt-1 line-clamp-2 font-body leading-relaxed">
                  {event.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EventsPage;
