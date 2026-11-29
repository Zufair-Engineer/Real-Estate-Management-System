import api from "./api";

const unwrap = (response) => response.data?.data ?? response.data;

const purchaseService = {
  startCheckout: async (propertyId) => {
    const response = await api.post(`/purchases/${propertyId}/checkout`);
    return unwrap(response);
  },

  getStatus: async (purchaseId) => {
    const response = await api.get(`/purchases/${purchaseId}/status`);
    return unwrap(response);
  },

  getMine: async () => {
    const response = await api.get("/purchases/mine");
    return unwrap(response);
  },
};

export default purchaseService;
