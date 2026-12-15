import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('rms_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const hadToken = Boolean(localStorage.getItem('rms_token'));
      if (hadToken) {
        localStorage.removeItem('rms_token');
        localStorage.removeItem('rms_user');
      }
    }
    return Promise.reject(error);
  }
);

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const responseData = error?.response?.data;

  if (responseData && typeof responseData === 'object') {
    if (typeof responseData.message === 'string' && responseData.message.trim()) {
      return responseData.message;
    }
    if (Array.isArray(responseData.errors) && responseData.errors.length > 0) {
      const firstError = responseData.errors[0];
      const detail = firstError?.message || firstError?.msg;
      if (typeof detail === 'string' && detail.trim()) {
        return detail;
      }
    }
  }

  if (typeof responseData === 'string' && responseData.trim() && !responseData.trim().startsWith('<')) {
    return responseData.trim();
  }

  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please ensure the backend server is running and try again.';
  }

  if (!error?.response) {
    return 'Unable to reach the server. Please ensure the backend server is running on port 5000 and try again.';
  }

  return error?.message || fallback;
};

export default api;
