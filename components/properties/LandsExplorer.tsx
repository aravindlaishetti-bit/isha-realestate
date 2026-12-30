"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { Property, PropertyStatus } from "@/lib/properties";
import { AVAILABILITY_OPTIONS } from "@/lib/properties";
import { BUDGET_OPTIONS } from "@/lib/constants";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export interface InitialLandFilters {
  q?: string;
  location?: string;
  budget?: string;
  type?: string;
  availability?: string;
  sort?: string;
  page?: string;
}

type SortKey = "newest" | "price-asc" | "price-desc" | "title-asc";

const PAGE_SIZE = 9;

function validBudget(v: string | undefined): string {
  return BUDGET_OPTIONS.some((b) => b.value === v) ? String(v) : "all";
}

function validSort(v: string | undefined): SortKey {
  return v === "price-asc" || v === "price-desc" || v === "title-asc" ? v : "newest";
}

interface LandsExplorerProps {
  properties: Property[];
  unavailable?: boolean;
  unavailableMessage?: string;
  initialFilters?: InitialLandFilters;
  showAvailabilityFilter?: boolean;
  defaultAvailability?: "all" | PropertyStatus;
  syncUrl?: boolean;
  idPrefix?: string;
}

export function LandsExplorer({
  properties,
  unavailable = false,
  unavailableMessage,
  initialFilters = {},
  showAvailabilityFilter = true,
  defaultAvailability = "all",
  syncUrl = true,
  idPrefix = "lands",
}: LandsExplorerProps) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const resultsRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState(initialFilters.q ?? "");
  const [location, setLocation] = useState(initialFilters.location ?? "all");
  const [budget, setBudget] = useState(validBudget(initialFilters.budget));
  const [landType, setLandType] = useState(initialFilters.type ?? "all");
  const [availability, setAvailability] = useState<string>(
    showAvailabilityFilter ? initialFilters.availability ?? defaultAvailability : defaultAvailability
  );
  const [sort, setSort] = useState<SortKey>(validSort(initialFilters.sort));
  const [page, setPage] = useState<number>(() => {
    const n = Number(initialFilters.page ?? "1");
    return Number.isInteger(n) && n > 0 ? n : 1;
  });
  const [isFiltering, setIsFiltering] = useState(false);
  const firstRenderRef = useRef(true);

  const locations = useMemo(() => {
    const set = new Set<string>();
    properties.forEach((p) => {
      if (p.location?.trim()) set.add(p.location.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [properties]);

  const landTypes = useMemo(() => {
    const set = new Set<string>();
    properties.forEach((p) => {
      const t = (p.landType || p.type || "").trim();
      if (t) set.add(t);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [properties]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const budgetOpt = BUDGET_OPTIONS.find((b) => b.value === budget) ?? BUDGET_OPTIONS[0];

    const list = properties.filter((p) => {
      if (availability !== "all" && p.status !== availability) return false;

      if (location !== "all" && p.location.toLowerCase() !== location.toLowerCase()) {
        return false;
      }

      if (landType !== "all") {
        const t = (p.landType || p.type || "").toLowerCase();
        if (t !== landType.toLowerCase()) return false;
      }

      if (budgetOpt.value !== "all") {
        const price = p.priceValue ?? null;
        if (price === null) {
          // Keep listings without a published price visible rather than hiding them silently.
        } else {
          if (budgetOpt.min !== null && price < budgetOpt.min) return false;
          if (budgetOpt.max !== null && price > budgetOpt.max) return false;
        }
      }

      if (q) {
        const haystack = [
          p.title,
          p.location,
          p.address ?? "",
          p.landType ?? p.type,
          p.description,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc": {
          const pa = a.priceValue ?? Number.MAX_SAFE_INTEGER;
          const pb = b.priceValue ?? Number.MAX_SAFE_INTEGER;
          return pa - pb;
        }
        case "price-desc": {
          const pa = a.priceValue ?? -1;
          const pb = b.priceValue ?? -1;
          return pb - pa;
        }
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "newest":
        default:
          return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
      }
    });
  }, [properties, search, location, budget, landType, availability, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);

  // Brief loading indicator when filters change (debounced) for responsive feedback.
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    setIsFiltering(true);
    const timer = setTimeout(() => setIsFiltering(false), 200);
    return () => clearTimeout(timer);
  }, [search, location, budget, landType, availability, sort, safePage]);

  // Reflect filters in the address bar (replaceState — no server round-trip).
  useEffect(() => {
    if (!syncUrl) return;
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (location !== "all") params.set("location", location);
    if (budget !== "all") params.set("budget", budget);
    if (landType !== "all") params.set("type", landType);
    if (showAvailabilityFilter && availability !== "all") params.set("availability", availability);
    if (sort !== "newest") params.set("sort", sort);
    if (safePage > 1) params.set("page", String(safePage));
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [search, location, budget, landType, availability, sort, safePage, showAvailabilityFilter, syncUrl]);

  const resetFilters = () => {
    setSearch("");
    setLocation("all");
    setBudget("all");
    setLandType("all");
    setAvailability(defaultAvailability);
    setSort("newest");
    setPage(1);
  };

  const goToPage = (next: number) => {
    setPage(next);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    location !== "all" ||
    budget !== "all" ||
    landType !== "all" ||
    sort !== "newest" ||
    (showAvailabilityFilter && availability !== defaultAvailability);

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const start = Math.max(1, Math.min(safePage - 2, totalPages - 4));
    const end = Math.min(totalPages, Math.max(safePage + 2, 5));
    for (let p = start; p <= end; p++) pages.push(p);
    return pages;
  }, [safePage, totalPages]);

  if (unavailable && properties.length === 0) {
    return (
      <div className="border border-line bg-surface p-8 sm:p-12 text-center max-w-3xl mx-auto">
        <AlertTriangle className="w-10 h-10 text-gold-text mx-auto mb-5" aria-hidden="true" />
        <h3 className="font-serif-display text-3xl sm:text-4xl text-charcoal">
          Listings are temporarily unavailable
        </h3>
        <p className="mt-4 text-[0.95rem] leading-[1.85] text-muted max-w-xl mx-auto">
          {unavailableMessage ||
            "We could not load property listings right now. Please try again or contact us directly on WhatsApp for current availability."}
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => startRefresh(() => router.refresh())}
            disabled={isRefreshing}
            className="btn-secondary"
          >
            {isRefreshing ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            )}
            Try Again
          </button>
          <WhatsAppButton label="Enquire on WhatsApp" message={WHATSAPP_MESSAGES.default} />
        </div>
      </div>
    );
  }

  return (
    <div ref={resultsRef} className="scroll-mt-28">
      {/* Filter bar */}
      <div className="bg-surface border border-line p-5 sm:p-7 mb-10">
        <div className="flex items-center justify-between gap-4 mb-6">
          <p className="flex items-center gap-2 text-[0.72rem] font-semibold tracking-[0.16em] uppercase text-navy">
            <SlidersHorizontal className="w-4 h-4 text-gold-text" aria-hidden="true" />
            Search &amp; Filters
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-[0.1em] uppercase text-navy hover:text-gold-text transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset All
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div className={showAvailabilityFilter ? "sm:col-span-2 lg:col-span-3 xl:col-span-2" : "sm:col-span-2"}>
            <label htmlFor={`${idPrefix}-search`} className="field-label">
              Search
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id={`${idPrefix}-search`}
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Title, area, mandal, keyword..."
                className="field-input !pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-location`} className="field-label">
              Location
            </label>
            <select
              id={`${idPrefix}-location`}
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              className="field-input field-select"
            >
              <option value="all">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-budget`} className="field-label">
              Budget
            </label>
            <select
              id={`${idPrefix}-budget`}
              value={budget}
              onChange={(e) => {
                setBudget(e.target.value);
                setPage(1);
              }}
              className="field-input field-select"
            >
              {BUDGET_OPTIONS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-type`} className="field-label">
              Land Type
            </label>
            <select
              id={`${idPrefix}-type`}
              value={landType}
              onChange={(e) => {
                setLandType(e.target.value);
                setPage(1);
              }}
              className="field-input field-select"
            >
              <option value="all">All Land Types</option>
              {landTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {showAvailabilityFilter && (
            <div>
              <label htmlFor={`${idPrefix}-availability`} className="field-label">
                Availability
              </label>
              <select
                id={`${idPrefix}-availability`}
                value={availability}
                onChange={(e) => {
                  setAvailability(e.target.value);
                  setPage(1);
                }}
                className="field-input field-select"
              >
                <option value="all">All Statuses</option>
                {AVAILABILITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={showAvailabilityFilter ? "sm:col-span-2 lg:col-span-3 xl:col-span-1" : ""}>
            <label htmlFor={`${idPrefix}-sort`} className="field-label">
              Sort By
            </label>
            <select
              id={`${idPrefix}-sort`}
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="field-input field-select"
            >
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="title-asc">Title: A to Z</option>
            </select>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[0.82rem] text-muted" aria-live="polite">
          <p>
            {properties.length === 0
              ? "No published properties yet."
              : filtered.length === 0
                ? "No properties match your current filters."
                : `Showing ${startIndex + 1}–${Math.min(startIndex + PAGE_SIZE, filtered.length)} of ${filtered.length} propert${filtered.length === 1 ? "y" : "ies"}`}
            {isFiltering && (
              <span className="inline-flex items-center gap-1.5 ml-3 text-navy">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                Updating
              </span>
            )}
          </p>
          <Link href="/contact" className="text-navy font-medium hover:text-gold-text transition-colors">
            Can&apos;t find what you need? Share your requirement →
          </Link>
        </div>
      </div>

      {/* Results */}
      {unavailable && (
        <div className="mb-8 flex items-start gap-3 p-4 border border-gold/50 bg-gold-soft/50 text-[0.86rem] text-navy" role="status">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-gold-text" aria-hidden="true" />
          <p>{unavailableMessage || "Live listing updates are temporarily unavailable. Showing the most recent cached results."}</p>
        </div>
      )}

      {isFiltering ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8" aria-label="Loading properties">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="border border-line bg-white overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-surface" />
              <div className="p-6 space-y-3">
                <div className="h-3 w-24 bg-surface" />
                <div className="h-6 w-3/4 bg-surface" />
                <div className="h-3 w-1/2 bg-surface" />
                <div className="pt-4 border-t border-line h-4 w-full bg-surface" />
              </div>
            </div>
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="border border-line bg-white p-8 sm:p-12 lg:p-16 text-center">
          <h3 className="font-serif-display text-3xl sm:text-4xl text-charcoal">
            Listings are being curated.
          </h3>
          <p className="mt-4 text-[0.98rem] leading-[1.85] text-muted max-w-xl mx-auto">
            Verified properties will appear here automatically once published by our team. Share your preferred location, size and budget now to receive current options directly.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <WhatsAppButton label="Enquire on WhatsApp" message={WHATSAPP_MESSAGES.buyLand} />
            <Link href="/buy-land#buy-enquiry" className="btn-outline">
              Send Buying Enquiry
            </Link>
          </div>
        </div>
      ) : pageItems.length === 0 ? (
        <div className="border border-line bg-white p-8 sm:p-12 text-center">
          <h3 className="font-serif-display text-3xl text-charcoal">
            No properties match your filters.
          </h3>
          <p className="mt-3 text-[0.95rem] text-muted max-w-lg mx-auto">
            Try broadening your budget, location, or land type — or reset filters to see all published properties.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button type="button" onClick={resetFilters} className="btn-outline">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset Filters
            </button>
            <WhatsAppButton label="Ask on WhatsApp" message={WHATSAPP_MESSAGES.buyLand} variant="outline" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
          {pageItems.map((property) => (
            <PropertyCard key={property.slug} property={property} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isFiltering && totalPages > 1 && (
        <nav
          className="mt-12 flex flex-wrap items-center justify-center gap-2"
          aria-label="Property listing pages"
        >
          <button
            type="button"
            onClick={() => goToPage(safePage - 1)}
            disabled={safePage <= 1}
            aria-label="Previous page"
            className="inline-flex items-center gap-1 px-4 py-3 border border-line bg-white text-[0.76rem] font-semibold tracking-[0.1em] uppercase text-navy hover:border-navy disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Prev
          </button>
          {pageNumbers.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => goToPage(p)}
              aria-current={p === safePage ? "page" : undefined}
              className={`min-w-11 px-4 py-3 border text-[0.78rem] font-semibold transition-colors ${
                p === safePage
                  ? "bg-navy text-white border-navy"
                  : "bg-white text-navy border-line hover:border-navy"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={() => goToPage(safePage + 1)}
            disabled={safePage >= totalPages}
            aria-label="Next page"
            className="inline-flex items-center gap-1 px-4 py-3 border border-line bg-white text-[0.76rem] font-semibold tracking-[0.1em] uppercase text-navy hover:border-navy disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            Next
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}
