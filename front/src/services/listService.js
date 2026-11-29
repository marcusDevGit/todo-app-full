import api from "./api";

export const listService = {
  createList: (name) => api.post("/lists", { name }),
  getLists: () => api.get("/lists"),
  updateList: (id, name) => api.put(`/lists/${id}`, { name }),
  deleteList: (id) => api.delete(`/lists/${id}`),
};
