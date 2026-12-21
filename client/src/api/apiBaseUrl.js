const API_PATH = "/api/v1";

export const getApiBaseUrl = (configuredUrl = import.meta.env.VITE_API_URL) => {
  const baseUrl = (configuredUrl || "http://localhost:3000").replace(/\/+$/, "");

  return baseUrl.endsWith(API_PATH) ? baseUrl : `${baseUrl}${API_PATH}`;
};
