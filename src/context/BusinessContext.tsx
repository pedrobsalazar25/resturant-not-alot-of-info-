import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { BusinessProfile } from "@/types/business";
import { INITIAL_BUSINESSES, ALJ_ANNA_PROFILE, createBusinessFromGmbData } from "@/data/businesses";
import { ALL_VALENCIA_BUSINESSES } from "@/data/allValenciaList";
import { SHEET_BUSINESSES } from "@/data/sheetBusinesses";
import { SECOND_SHEET_BUSINESSES } from "@/data/secondSheetBusinesses";
import { THIRD_SHEET_BUSINESSES } from "@/data/thirdSheetBusinesses";
import { FOURTH_SHEET_BUSINESSES } from "@/data/fourthSheetBusinesses";
import { FIFTH_SHEET_BUSINESSES } from "@/data/fifthSheetBusinesses";
import { SIXTH_SHEET_BUSINESSES } from "@/data/sixthSheetBusinesses";
import { SEVENTH_SHEET_BUSINESSES } from "@/data/seventhSheetBusinesses";
import { EIGHTH_SHEET_BUSINESSES } from "@/data/eighthSheetBusinesses";

const COMBINED_INITIAL_BUSINESSES: BusinessProfile[] = (() => {
  const seen = new Set<string>();
  const list: BusinessProfile[] = [];
  for (const b of [
    ...EIGHTH_SHEET_BUSINESSES,
    ...SEVENTH_SHEET_BUSINESSES,
    ...SIXTH_SHEET_BUSINESSES,
    ...FIFTH_SHEET_BUSINESSES,
    ...FOURTH_SHEET_BUSINESSES,
    ...THIRD_SHEET_BUSINESSES,
    ...SECOND_SHEET_BUSINESSES,
    ...SHEET_BUSINESSES,
    ...INITIAL_BUSINESSES,
    ...ALL_VALENCIA_BUSINESSES,
  ]) {
    if (!seen.has(b.slug)) {
      seen.add(b.slug);
      list.push(b);
    }
  }
  return list;
})();

export interface PolishedCopyPatch {
  name?: string;
  category?: string;
  specialtyTagline?: string;
  heroHeadline?: string;
  heroSubtitle?: string;
  features?: string[];
  offerings?: Array<{
    name: string;
    description: string;
    price: number;
    category: "cocina" | "postres" | "bebidas";
  }>;
  reviews?: Array<{
    author: string;
    text: string;
    relativeTime: string;
  }>;
}

interface BusinessContextType {
  activeBusiness: BusinessProfile;
  businesses: BusinessProfile[];
  selectBusinessBySlug: (slug: string) => void;
  addNewBusiness: (data: Parameters<typeof createBusinessFromGmbData>[0]) => BusinessProfile;
  addBulkBusinesses: (urls: string[]) => BusinessProfile[];
  updateBusinessCopy: (slug: string, patch: PolishedCopyPatch) => void;
  resetBusinessCopy: (slug: string) => void;
  isBusinessPolished: (slug: string) => boolean;
  resetToDefault: () => void;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

const LOCAL_STORAGE_CUSTOM_BIZ_KEY = "custom_businesses_v1";
const LOCAL_STORAGE_POLISHED_COPY_KEY = "polished_copy_overrides_v1";

function applyCopyPatch(base: BusinessProfile, patch: PolishedCopyPatch): BusinessProfile {
  const nextName = patch.name?.trim() || base.name;
  const nextOfferings =
    patch.offerings && patch.offerings.length > 0
      ? patch.offerings.map((item, idx) => {
          const fallbackOffering = base.offerings[idx % Math.max(base.offerings.length, 1)];
          const normalizedCategory: "cocina" | "postres" | "bebidas" =
            item.category === "postres" || item.category === "bebidas" ? item.category : "cocina";
          return {
            id: `${base.slug}-ai-${idx + 1}`,
            name: item.name,
            description: item.description,
            price: Number(item.price) > 0 ? Number(item.price) : fallbackOffering?.price || 8.0,
            category: normalizedCategory,
            image: fallbackOffering?.image || base.heroImage || "",
            isChefRecommendation: idx < 3,
          };
        })
      : base.offerings;

  const nextReviews =
    patch.reviews && patch.reviews.length > 0
      ? patch.reviews.map((rev, idx) => ({
          id: `rev-${base.slug}-ai-${idx + 1}`,
          author: rev.author,
          rating: 5,
          text: rev.text,
          relativeTime: rev.relativeTime || "Hace unos días",
          isLocalGuide: idx === 0,
        }))
      : base.reviews;

  return {
    ...base,
    name: nextName,
    shortName: nextName.split(" ").slice(0, 2).join(" "),
    category: patch.category?.trim() || base.category,
    specialtyTagline: patch.specialtyTagline?.trim() || base.specialtyTagline,
    heroHeadline: patch.heroHeadline?.trim() || base.heroHeadline,
    heroSubtitle: patch.heroSubtitle?.trim() || base.heroSubtitle,
    features: patch.features && patch.features.length > 0 ? patch.features : base.features,
    offerings: nextOfferings,
    reviews: nextReviews,
  };
}

export const BusinessProvider = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Load custom businesses from local storage
  const [baseBusinesses, setBaseBusinesses] = useState<BusinessProfile[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_CUSTOM_BIZ_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const initialSlugs = new Set(COMBINED_INITIAL_BUSINESSES.map((b) => b.slug));
          const filteredCustom = parsed.filter((b) => !initialSlugs.has(b.slug));
          return [...COMBINED_INITIAL_BUSINESSES, ...filteredCustom];
        }
      }
    } catch {
      // ignore
    }
    return COMBINED_INITIAL_BUSINESSES;
  });

  // Load AI-polished copy patches from local storage
  const [polishedOverrides, setPolishedOverrides] = useState<Record<string, PolishedCopyPatch>>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_POLISHED_COPY_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === "object") {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return {};
  });

  const businesses = useMemo(() => {
    return baseBusinesses.map((biz) => {
      const patch = polishedOverrides[biz.slug];
      return patch ? applyCopyPatch(biz, patch) : biz;
    });
  }, [baseBusinesses, polishedOverrides]);

  // Track active slug (defaults to first sheet business when on root)
  const [activeSlug, setActiveSlug] = useState<string>(() => {
    const match = location.pathname.match(/\/b\/([^/]+)/);
    return match ? match[1] : COMBINED_INITIAL_BUSINESSES[0].slug;
  });

  // Keep slug in sync with URL
  useEffect(() => {
    const match = location.pathname.match(/\/b\/([^/]+)/);
    if (match && match[1]) {
      setActiveSlug(match[1]);
    }
  }, [location.pathname]);

  const activeBusiness =
    businesses.find((b) => b.slug === activeSlug) || businesses[0] || ALJ_ANNA_PROFILE;

  const selectBusinessBySlug = useCallback(
    (slug: string) => {
      const exists = businesses.find((b) => b.slug === slug);
      if (exists) {
        setActiveSlug(slug);
        navigate(`/b/${slug}`);
      }
    },
    [businesses, navigate]
  );

  const addNewBusiness = useCallback(
    (data: Parameters<typeof createBusinessFromGmbData>[0]) => {
      const newBiz = createBusinessFromGmbData(data);
      setBaseBusinesses((prev) => {
        const updated = [newBiz, ...prev.filter((b) => b.slug !== newBiz.slug)];
        try {
          const initialSlugs = new Set(COMBINED_INITIAL_BUSINESSES.map((init) => init.slug));
          const customOnly = updated.filter((b) => !initialSlugs.has(b.slug));
          localStorage.setItem(LOCAL_STORAGE_CUSTOM_BIZ_KEY, JSON.stringify(customOnly));
        } catch {
          // ignore
        }
        return updated;
      });
      setActiveSlug(newBiz.slug);
      navigate(`/b/${newBiz.slug}`);
      return newBiz;
    },
    [navigate]
  );

  const addBulkBusinesses = useCallback(
    (urls: string[]) => {
      const createdProfiles: BusinessProfile[] = [];
      for (const rawUrl of urls) {
        const trimmed = rawUrl.trim();
        if (trimmed && (trimmed.startsWith("http") || trimmed.includes("google.com/maps"))) {
          const profile = createBusinessFromGmbData({ url: trimmed });
          createdProfiles.push(profile);
        }
      }

      if (createdProfiles.length === 0) return [];

      setBaseBusinesses((prev) => {
        const createdSlugs = new Set(createdProfiles.map((p) => p.slug));
        const updated = [...createdProfiles, ...prev.filter((b) => !createdSlugs.has(b.slug))];
        try {
          const initialSlugs = new Set(COMBINED_INITIAL_BUSINESSES.map((init) => init.slug));
          const customOnly = updated.filter((b) => !initialSlugs.has(b.slug));
          localStorage.setItem(LOCAL_STORAGE_CUSTOM_BIZ_KEY, JSON.stringify(customOnly));
        } catch {
          // ignore
        }
        return updated;
      });

      if (createdProfiles[0]) {
        setActiveSlug(createdProfiles[0].slug);
        navigate(`/b/${createdProfiles[0].slug}`);
      }

      return createdProfiles;
    },
    [navigate]
  );

  const updateBusinessCopy = useCallback((slug: string, patch: PolishedCopyPatch) => {
    setPolishedOverrides((prev) => {
      const next = { ...prev, [slug]: patch };
      try {
        localStorage.setItem(LOCAL_STORAGE_POLISHED_COPY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const resetBusinessCopy = useCallback((slug: string) => {
    setPolishedOverrides((prev) => {
      const next = { ...prev };
      delete next[slug];
      try {
        localStorage.setItem(LOCAL_STORAGE_POLISHED_COPY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const isBusinessPolished = useCallback(
    (slug: string) => Boolean(polishedOverrides[slug]),
    [polishedOverrides]
  );

  const resetToDefault = useCallback(() => {
    const defaultSlug = COMBINED_INITIAL_BUSINESSES[0].slug;
    setActiveSlug(defaultSlug);
    navigate(`/b/${defaultSlug}`);
  }, [navigate]);

  return (
    <BusinessContext.Provider
      value={{
        activeBusiness,
        businesses,
        selectBusinessBySlug,
        addNewBusiness,
        addBulkBusinesses,
        updateBusinessCopy,
        resetBusinessCopy,
        isBusinessPolished,
        resetToDefault,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
};

export const useBusiness = () => {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error("useBusiness must be used within a BusinessProvider");
  }
  return context;
};
