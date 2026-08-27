import { api } from './client';

export const campaignApi = {
  list: (params) => api.get('/campaigns', { params }),
  get: (id) => api.get(`/campaigns/${id}`),
  create: (data) => api.post('/campaigns', data),
  update: (id, data) => api.put(`/campaigns/${id}`, data),
  remove: (id) => api.delete(`/campaigns/${id}`),
  publish: (id) => api.post(`/campaigns/${id}/publish`),
  archive: (id) => api.post(`/campaigns/${id}/archive`),
  getPublic: (slug) => api.get(`/public/campaigns/${slug}`),
  checkSlug: (slug, excludeId) => api.get('/campaigns/check-slug', { params: { slug, excludeId } }),
  dashboardStats: () => api.get('/dashboard/stats'),
};
