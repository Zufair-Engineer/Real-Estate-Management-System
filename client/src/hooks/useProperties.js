import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import useDebounce from "./useDebounce";
import { properties as allProperties } from "../data/properties";
import { defaultFilters } from "../components/property/FilterSidebar";
import propertyService from "../services/propertyService";

// Build initial filters from the URL (?location=Lahore&type=flat)
const filtersFromParams = (params) => ({
  ...defaultFilters,
  location: params.get("location") || "",
  types: params.get("type") ? [params.get("type")] : [],
});

const sorters = {
  latest: (a, b) => new Date(b.addedOn) - new Date(a.addedOn),
  "price-low": (a, b) => a.price - b.price,
  "price-high": (a, b) => b.price - a.price,
  popular: (a, b) => b.views - a.views,
};

const backendPropertyType = (type) => {
  if (type === "flat") return "apartment";
  if (type === "villa") return "house";
  return type;
};

const useProperties = () => {
  const [searchParams] = useSearchParams();

  const [filters, setFilters] = useState(() => filtersFromParams(searchParams));
  const [view, setView] = useState("grid");
  const [sort, setSort] = useState("latest");
  const [apiProperties, setApiProperties] = useState(null);
  const [loading, setLoading] = useState(false);

  // Re-sync when the URL changes (Home search / category click)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters(filtersFromParams(searchParams));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const params = {
          city: filters.location.trim() || undefined,
          maxPrice: filters.maxPrice < 100000000 ? filters.maxPrice : undefined,
          propertyType: filters.types.length === 1 ? backendPropertyType(filters.types[0]) : undefined,
          sort: sort === "price-low" ? "priceLowToHigh" : sort === "price-high" ? "priceHighToLow" : "newest",
          limit: 50,
        };
        const data = await propertyService.getAll(params);
        if (active) setApiProperties(data);
      } catch {
        if (active) setApiProperties(null);
      } finally {
        if (active) setLoading(false);
      }
    }, 400);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [filters.location, filters.maxPrice, filters.types, sort]);

  const debouncedLocation = useDebounce(filters.location, 400);

  const filtered = useMemo(() => {
    const city = debouncedLocation.trim().toLowerCase();

    const source = apiProperties || allProperties;
    const result = source.filter((p) => {
      if (city && !p.location.toLowerCase().includes(city)) return false;
      if (p.price > filters.maxPrice) return false;
      if (filters.types.length && !filters.types.includes(p.type)) return false;
      if (
        filters.bhk.length &&
        !filters.bhk.some((n) => (n >= 5 ? p.beds >= 5 : p.beds === n))
      )
        return false;
      if (filters.furnishing.length && !filters.furnishing.includes(p.furnishing))
        return false;
      return true;
    });

    return [...result].sort(sorters[sort] || sorters.latest);
  }, [debouncedLocation, filters, sort, apiProperties]);

  const resetFilters = useCallback(() => setFilters(defaultFilters), []);

  return {
    properties: filtered,
    total: filtered.length,
    filters,
    setFilters,
    resetFilters,
    view,
    setView,
    sort,
    setSort,
    loading,
  };
};

export default useProperties;