import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
console.log('authService: API_BASE_URL =', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const registerUser = async (payload) => api.post('/register', payload);
export const loginUser = async (payload) => api.post('/login', payload);
export const fetchProfile = async (token) => api.get('/profile', {
  headers: { Authorization: `Bearer ${token}` },
});

export default api;
