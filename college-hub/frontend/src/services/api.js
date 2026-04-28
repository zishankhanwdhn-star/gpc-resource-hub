import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || ''

const api = axios.create({ baseURL: BASE_URL })

api.interceptors.request.use(cfg => {
  const t = localStorage.getItem('token')
  if (t) cfg.headers.Authorization = `Bearer ${t}`
  return cfg
})

api.interceptors.response.use(res => res, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
  }
  return Promise.reject(err)
})

export const authAPI = {
  register: d => api.post('/api/auth/register/', d),
  login:    d => api.post('/api/auth/login/', d),
  me:       () => api.get('/api/auth/me/'),
  updateMe: d => api.put('/api/auth/me/', d),
}

export const academicAPI = {
  getBranches:  ()  => api.get('/api/academic/branches/'),
  getSemesters: id  => api.get(`/api/academic/branches/${id}/semesters/`),
  getSubjects:  id  => api.get(`/api/academic/semesters/${id}/subjects/`),
  getSubject:   id  => api.get(`/api/academic/subjects/${id}/`),
  getUnits:     id  => api.get(`/api/academic/subjects/${id}/units/`),
  getUnit:      id  => api.get(`/api/academic/units/${id}/`),
}

export const resourceAPI = {
  upload:      fd   => api.post('/api/resources/upload/', fd),
  getByUnit:   (uid, ct) => api.get(`/api/resources/unit/${uid}/`, { params: ct ? { content_type: ct } : {} }),
  search:      q    => api.get('/api/resources/search/', { params: { q } }),
  myUploads:   ()   => api.get('/api/resources/my/uploads/'),
  logView:     id   => api.post(`/api/resources/${id}/view/`),
  downloadUrl: id   => `${BASE_URL}/api/resources/${id}/download/`,
}

export const adminAPI = {
  stats:           () => api.get('/api/admin/stats/'),
  getPending:      () => api.get('/api/admin/pending/'),
  approve:     (id,d) => api.put(`/api/admin/resources/${id}/approve/`, d),
  allResources: (s)   => api.get('/api/admin/resources/', { params: s ? { status: s } : {} }),
  deleteResource: id  => api.delete(`/api/admin/resources/${id}/`),
  getUsers:    (role) => api.get('/api/admin/users/', { params: role ? { role } : {} }),
  updateUser:  (id,d) => api.put(`/api/admin/users/${id}/`, d),
  topSubjects:     () => api.get('/api/admin/analytics/top-subjects/'),
  topContributors: () => api.get('/api/admin/analytics/top-contributors/'),
  topFiles:        () => api.get('/api/admin/analytics/top-files/'),
  accessLogs:      () => api.get('/api/admin/analytics/access-logs/'),
  createSubject:  d   => api.post('/api/admin/academic/subjects/', d),
  createUnit:     d   => api.post('/api/admin/academic/units/', d),
}

export const notifAPI = {
  getAll:     () => api.get('/api/notifications/'),
  markRead:   id => api.put(`/api/notifications/${id}/read/`),
  markAllRead:() => api.put('/api/notifications/read-all/'),
}

export default api
