import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (data: any) => api.post('/auth/register', data),
  verifyOtp: (data: any) => api.post('/auth/verify-otp', data),
  verifyMobileOtp: (data: any) => api.post('/auth/verify-mobile-otp', data),
  resendOtp: (email: string) => api.post('/auth/resend-otp', { email }),
  sendMobileOtp: (email: string) => api.post('/auth/send-mobile-otp', { email }),
  login: (data: any) => api.post('/auth/login', data),
  setup2fa: (email: string) => api.post('/auth/2fa/setup', { email }),
  verify2fa: (email: string, code: string) => api.post('/auth/2fa/verify', { email, code }),
  loginVerify2fa: (email: string, code: string) => api.post('/auth/login/verify-2fa', { email, code }),
  initiatePasswordReset: (email: string) => api.post('/auth/initiate-password-reset', { email }),
  resetPassword: (data: any) => api.post('/auth/reset-password', data),
};


export const profileApi = {
  getProfile: () => api.get('/profile'),
  updateProfile: (data: any) => api.put('/profile', data),
  completeOnboarding: (data: any) => api.put('/profile/onboarding', data),
  getAll: () => api.get('/profile/all'),
  search: (query: string) => api.get(`/profile/search?query=${query}`),
};

export const resumeApi = {
  uploadResume: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      // Important to return raw responses for secure binary streams if needed later
    });
  },
  getMyResumes: () => api.get('/resumes/my-resumes'),
  downloadResume: (id: number) => api.get(`/resumes/download/${id}`, { responseType: 'blob' }),
};

export const jobApi = {
  getRecommendations: (keyword?: string, location?: string) => {
    let url = '/recommendations';
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (location) params.append('location', location);
    if (params.toString()) url += `?${params.toString()}`;
    return api.get(url);
  },
  logInteraction: (jobId: string, type: string) => api.post(`/jobs/${jobId}/interaction?type=${type}`),
};

export const companyApi = {
  getAll: () => api.get('/companies'),
  getById: (id: number) => api.get(`/companies/${id}`),
  getJobs: (id: number) => api.get(`/companies/${id}/jobs`),
  lookupByName: (name: string) => api.get(`/companies/lookup?name=${encodeURIComponent(name)}`),
};

export const publicApi = {
  getProfile: (userId: number) => api.get(`/profile/${userId}`),
};

export const connectionApi = {
  sendRequest: (userId: number) => api.post(`/connections/request/${userId}`),
  acceptRequest: (requestId: number) => api.post(`/connections/accept/${requestId}`),
  getSuggestions: () => api.get('/connections/suggestions'),
  getPending: () => api.get('/connections/pending'),
  getMyNetwork: () => api.get('/connections'),
  getMutualConnections: (otherId: number) => api.get(`/connections/mutual/${otherId}`),
};

export const analyticsApi = {
  recordView: (profileId: number) => api.post(`/profile/analytics/view/${profileId}`),
  getRecentViewers: () => api.get('/profile/analytics/viewers'),
  getViewCount: () => api.get('/profile/analytics/count'),
};

export const adminApi = {
  getUsers: () => api.get('/admin/users'),
  getActivityStream: () => api.get('/admin/activity-stream'),
  getAuditLogs: () => api.get('/admin/audit-logs'),
  requestOtp: () => api.post('/admin/request-otp'),
  suspendUser: (id: number, otp: string) => api.put(`/admin/users/${id}/suspend`, null, { headers: { 'X-Admin-OTP': otp } }),
  deleteUser: (id: number, otp: string) => api.delete(`/admin/users/${id}`, { headers: { 'X-Admin-OTP': otp } }),
  getDatabaseMetadata: () => api.get('/admin/database-metadata'),
};

export default api;
