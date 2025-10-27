import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Créer une instance axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Intercepteur pour ajouter le token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Animes API
export const animesAPI = {
  getAll: (params) => api.get('/animes', { params }),
  getById: (id) => api.get(`/animes/${id}`),
  create: (data) => api.post('/animes', data),
  update: (id, data) => api.put(`/animes/${id}`, data),
  delete: (id) => api.delete(`/animes/${id}`),
  search: (query) => api.get('/animes/search', { params: { q: query } }),
  scrape: (id, data) => api.post(`/animes/${id}/scrape`, data),
};

// Upload API
export const uploadAPI = {
  validateFile: (data) => api.post('/upload/validate', data),
  uploadVideo: (formData, onProgress) => {
    return api.post('/upload/video', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      }
    });
  },
  getUploadStatus: (jobId) => api.get(`/upload/status/${jobId}`),
  getMyUploads: () => api.get('/upload/my-uploads'),
};

// Stream API
export const streamAPI = {
  getVideoUrl: (videoId) => `${API_BASE_URL.replace('/api', '')}/api/stream/video/${videoId}`,
  getThumbnailUrl: (videoId) => `${API_BASE_URL.replace('/api', '')}/api/stream/thumbnail/${videoId}`,
  getVideoInfo: (videoId) => api.get(`/stream/info/${videoId}`),
  updateProgress: (videoId, data) => api.post(`/stream/progress/${videoId}`, data),
  getWatchHistory: () => api.get('/stream/history'),
};

// Categories API
export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  getBySlug: (slug) => api.get(`/categories/${slug}`),
};

export default api;
