import api from './api';

export const rentalService = {
  createRental: async (payload) => {
    const { data } = await api.post('/rentals', payload);
    return data;
  },
  getMyRequests: async (status) => {
    const { data } = await api.get('/rentals/my-requests', {
      params: status && status !== 'All' ? { status } : {},
    });
    return data;
  },
  getReceivedRequests: async (status) => {
    const { data } = await api.get('/rentals/received', {
      params: status && status !== 'All' ? { status } : {},
    });
    return data;
  },
  getRentalById: async (id) => {
    const { data } = await api.get(`/rentals/${id}`);
    return data;
  },
  acceptRental: async (id) => {
    const { data } = await api.put(`/rentals/${id}/accept`);
    return data;
  },
  rejectRental: async (id) => {
    const { data } = await api.put(`/rentals/${id}/reject`);
    return data;
  },
  cancelRental: async (id) => {
    const { data } = await api.put(`/rentals/${id}/cancel`);
    return data;
  },
  markAsRented: async (id) => {
    const { data } = await api.put(`/rentals/${id}/mark-rented`);
    return data;
  },
  completeRental: async (id) => {
    const { data } = await api.put(`/rentals/${id}/complete`);
    return data;
  },
};
