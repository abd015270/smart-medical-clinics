import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle auth errors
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

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { password }),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  updatePassword: (data) => api.put('/auth/update-password', data),
  logout: () => api.post('/auth/logout'),
};

// Clinics
export const clinicsAPI = {
  getAll: (params) => api.get('/clinics', { params }),
  getOne: (id) => api.get(`/clinics/${id}`),
  create: (data) => api.post('/clinics', data),
  update: (id, data) => api.put(`/clinics/${id}`, data),
  delete: (id) => api.delete(`/clinics/${id}`),
  getStats: (id) => api.get(`/clinics/${id}/stats`),
};

// Doctors
export const doctorsAPI = {
  getAll: (params) => api.get('/doctors', { params }),
  getOne: (id) => api.get(`/users/doctors/${id}`),
  getMyProfile: () => api.get('/doctors/my-profile'),
  updateProfile: (data) => api.put('/doctors/my-profile', data),
  getDashboard: () => api.get('/doctors/dashboard'),
  getAvailableSlots: (doctorId, date) => api.get(`/appointments/slots/${doctorId}`, { params: { date } }),
};

// Appointments
export const appointmentsAPI = {
  book: (data) => api.post('/appointments', data),
  getMy: (params) => api.get('/appointments/my', { params }),
  getDoctorAppointments: (params) => api.get('/appointments/doctor', { params }),
  getOne: (id) => api.get(`/appointments/${id}`),
  updateStatus: (id, data) => api.put(`/appointments/${id}/status`, data),
  cancel: (id, reason) => api.put(`/appointments/${id}/cancel`, { reason }),
};

// Emergency
export const emergencyAPI = {
  create: (data) => api.post('/emergency', data),
  getMy: () => api.get('/emergency/my'),
  getClinicEmergencies: (clinicId, params) => api.get(`/emergency/clinic/${clinicId}`, { params }),
  updateStatus: (id, data) => api.put(`/emergency/${id}/status`, data),
};

// Payments
export const paymentsAPI = {
  createIntent: (appointmentId) => api.post('/payments/create-intent', { appointmentId }),
  confirm: (data) => api.post('/payments/confirm', data),
  getMy: () => api.get('/payments/my'),
  getInvoice: (id) => api.get(`/payments/${id}/invoice`),
};

// Categories
export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Notifications
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markAllRead: () => api.put('/notifications/mark-all-read'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
};

// Reviews
export const reviewsAPI = {
  getForDoctor: (doctorId) => api.get(`/reviews/doctor/${doctorId}`),
  create: (data) => api.post('/reviews', data),
};

// AI
export const aiAPI = {
  analyzeSymptoms: (data) => api.post('/ai/analyze-symptoms', data),
  chat: (data) => api.post('/ai/chat', data),
};

// Admin
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),
  createDoctor: (data) => api.post('/admin/doctors', data),
};

export default api;
