import api from "./api";

const unwrap = (response) => response.data?.data ?? response.data;

const adminService = {
  getPendingAgents: async () => {
    const response = await api.get("/admin/agents/pending");
    return unwrap(response).agents;
  },

  reviewAgent: async (agentId, status) => {
    const response = await api.patch(`/admin/agents/${agentId}/approval`, {
      status,
    });
    return unwrap(response).user;
  },
};

export default adminService;
