import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:4000/api',
  timeout: 10000,
});

// Attach token if present in localStorage on startup
const START_TOKEN = localStorage.getItem('auth_token');
if (START_TOKEN) {
  API.defaults.headers.common['Authorization'] = `Bearer ${START_TOKEN}`;
}

export function setAuthToken(token) {
  if (token) {
    API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('auth_token', token);
  } else {
    delete API.defaults.headers.common['Authorization'];
    localStorage.removeItem('auth_token');
  }
}

export function setAdminSecret(secret) {
  if (secret) {
    API.defaults.headers.common['x-admin-secret'] = secret;
  } else {
    delete API.defaults.headers.common['x-admin-secret'];
  }
}

export default API;
