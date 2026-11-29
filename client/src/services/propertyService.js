import api from "./api";

const propertyTypeToUi = (propertyType) => {
  if (propertyType === "apartment") return "flat";
  if (propertyType === "house") return "house";
  if (propertyType === "commercial") return "commercial";
  if (propertyType === "plot") return "plot";
  return propertyType;
};

export const normalizeProperty = (p) => {
  const id = p._id || p.id;
  return {
    ...p,
    id: String(id),
    type: propertyTypeToUi(p.propertyType || p.type),
    location: p.location?.city
      ? [p.location.area, p.location.city].filter(Boolean).join(", ")
      : p.location,
    beds: p.bedrooms ?? p.beds ?? 0,
    baths: p.bathrooms ?? p.baths ?? 0,
    sqft: p.areaSize?.value ?? p.sqft ?? 0,
    image: p.images?.[0]?.url || p.image || "",
    status: p.status || "available",
    isNew: p.createdAt ? Date.now() - new Date(p.createdAt).getTime() < 7 * 86400000 : p.isNew,
    isVerified: p.owner?.isVerified ?? p.isVerified ?? true,
    views: p.views ?? 0,
    amenities: p.amenities || [],
    seller: p.owner ? { name: p.owner.fullName, verified: true } : p.seller,
  };
};

const unwrap = (res) => res.data?.data ?? res.data;

const propertyService = {
  // params: { location, type, minPrice, maxPrice, bhk, furnishing, sort, page, limit }
  getAll: async (params = {}) => {
    const res = await api.get("/property", { params });
    const list = unwrap(res);
    return (Array.isArray(list) ? list : list.properties || []).map(normalizeProperty);
  },

  getById: async (id, { trackView = false } = {}) => {
    const config = trackView ? { params: { trackView: true } } : undefined;
    const res = await api.get(`/property/${id}`, config);
    return normalizeProperty(unwrap(res));
  },

  create: async (formData) => {
    const res = await api.post("/property/create", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return normalizeProperty(unwrap(res));
  },

  getFeatured: async (limit = 3) => {
    const res = await api.get("/property", {
      params: { limit, sort: "latest" },
    });
    const list = unwrap(res);
    return (Array.isArray(list) ? list : list.properties || []).map(normalizeProperty);
  },
};

export default propertyService;