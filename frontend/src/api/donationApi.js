import { api } from './client';

export const donationApi = {
  list: (params) => api.get('/donations', { params }),
  listByCampaign: (campaignId) => api.get(`/campaigns/${campaignId}/donations`),
  createManual: (data) => api.post('/donations/manual', data),
  createCheckout: (slug, data) => api.post(`/public/campaigns/${slug}/create-checkout-session`, data),
  getSessionStatus: (sessionId) => api.get('/public/checkout-session', { params: { session_id: sessionId } }),
  exportCsv: (params) => api.get('/donations/export', { params, responseType: 'blob' }),
};
