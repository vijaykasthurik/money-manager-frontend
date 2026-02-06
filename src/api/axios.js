import axios from 'axios';

// Use environment variable if available, otherwise fallback to the deployed production URL
// Use 'http://localhost:5000/api' for local development if needed
const baseURL = import.meta.env.VITE_API_URL || 'https://money-manager-backend-38xm.onrender.com/api';

const api = axios.create({
    baseURL: baseURL
});

// Add a request interceptor to attach the token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
