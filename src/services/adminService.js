import api from './api';
export { contactRequestService } from './contactRequestService';
export { notificationService } from './notificationService';

export const adminService = {
  getDashboardStats: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  getUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  toggleUserSuspension: async (id) => {
    const response = await api.patch(`/admin/users/${id}/suspend`);
    return response.data;
  },

  updateUserRole: async (id, role) => {
    const response = await api.patch(`/admin/users/${id}/role`, { role });
    return response.data;
  },

  getDonors: async (params = {}) => {
    const response = await api.get('/admin/donors', { params });
    return response.data;
  },

  updateDonor: async (id, donorData) => {
    const response = await api.put(`/admin/donors/${id}`, donorData);
    return response.data;
  },

  importDonors: async (payload) => {
    const response = await api.post('/admin/donors/import', payload);
    return response.data;
  },

  getHealth: async () => {
    const response = await api.get('/health');
    return response.data;
  },

  testEmail: async (email) => {
    const response = await api.post('/admin/test-email', { email });
    return response.data;
  },

  downloadCsv: async (type, filename) => {
    const response = await api.get(`/admin/export/${type}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
};
