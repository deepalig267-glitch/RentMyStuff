import api from './api';

export const itemService = {
  getItems: async (params = {}) => {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, val]) => val !== '' && val !== null && val !== undefined)
    );
    const { data } = await api.get('/items', { params: cleaned });
    return data;
  },
  getPublicStats: async () => {
    const { data } = await api.get('/items/stats');
    return data;
  },
  getItemById: async (id) => {
    const { data } = await api.get(`/items/${id}`);
    return data;
  },
  getMyItems: async () => {
    const { data } = await api.get('/items/my-items');
    return data;
  },
  createItem: async (formData) => {
    const { data } = await api.post('/items', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  updateItem: async (id, formData) => {
    const { data } = await api.put(`/items/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  updateAvailability: async (id, payload) => {
    const { data } = await api.patch(`/items/${id}/availability`, payload);
    return data;
  },
  deleteItem: async (id) => {
    const { data } = await api.delete(`/items/${id}`);
    return data;
  },
};
