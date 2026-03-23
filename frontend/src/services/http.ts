import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message || error?.message || 'Unexpected network error occurred';
    return Promise.reject(new Error(message));
  }
);
