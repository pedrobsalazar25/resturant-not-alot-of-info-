import { Instagram } from "lucide-react";
import { useBusiness } from "@/context/BusinessContext";

const InstagramFeed = () => {
  const { activeBusiness } = useBusiness();

  const handle = `@${activeBusiness.slug.replace(/-/g, ".")}`;
  const instagramUrl =
    activeBusiness.socialLinks?.instagram ||
    `https://www.instagram.com/${activeBusiness.slug.replace(/-/g, "_")}/`;

  const galleryPosts = activeBusiness.offerings
    .filter((o) => Boolean(o.image))
    .slice(0, 6);

  const likesPalette = [124, 98, 215, 176, 302, 143];

  if (galleryPosts.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="flex items-end justify-between mb-3.5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#7A746B] font-body font-semibold">
            Galería Social
          </p>
          <h2 className="font-heading text-2xl font-semibold text-[#1F1D1A] mt-0.5">
            Síguenos en Instagram
          </h2>
        </div>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-[#3E4528] hover:text-[#C85A2B] font-body text-xs font-semibold transition-colors"
        >
          <Instagram className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>{handle}</span>
        </a>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-2xl overflow-hidden">
        {galleryPosts.map((post, idx) => (
          <a
            key={post.id}
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative aspect-square group overflow-hidden rounded-xl bg-[#EAE6DC]"
          >
            <img
              src={post.image}
              alt={post.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-[#1C1612]/0 group-hover:bg-[#1C1612]/40 transition-colors duration-300 flex items-center justify-center">
              <span className="text-white text-xs font-body font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300 tabular-nums">
                ♥ {likesPalette[idx % likesPalette.length]}
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};

export default InstagramFeed;
