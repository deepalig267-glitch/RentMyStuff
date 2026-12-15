import api from './api';

export const adminService = {
  getDashboard: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },
  getUsers: async () => {
    const { data } = await api.get('/admin/users');
    return data;
  },
  getItems: async () => {
    const { data } = await api.get('/admin/items');
    return data;
  },
  getRentals: async () => {
    const { data } = await api.get('/admin/rentals');
    return data;
  },
  deleteUser: async (id) => {
    const { data } = await api.delete(`/admin/users/${id}`);
    return data;
  },
  deleteItem: async (id) => {
    const { data } = await api.delete(`/admin/items/${id}`);
    return data;
  },
};

export const contactService = {
  submitContact: async (payload) => {
    const { data } = await api.post('/contact', payload);
    return data;
  },
};
