import axios from 'axios';

// One client for all requests that need the logged-in user.
const api = axios.create({ baseURL: 'http://localhost:5001/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// The token is missing or expired: clear the session and go to login.
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      ['loggedIn', 'isAdmin', 'userId', 'user', 'token', 'cart'].forEach(key => localStorage.removeItem(key));
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
