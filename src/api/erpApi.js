import { api } from './apiClient';

export const authApi = {
  login: (identifier, password) =>
    api.post('/auth/login', { identifier, password }, { skipAuth: true }),
  logout: (refreshToken) => api.post('/auth/logout', refreshToken ? { refreshToken } : {}),
  me: () => api.get('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    api.post('/auth/change-password', { currentPassword, newPassword }),
};

export const dashboardApi = {
  admin: () => api.get('/dashboard/admin'),
  teacher: () => api.get('/dashboard/teacher'),
  parent: () => api.get('/dashboard/parent'),
};

export const academicsApi = {
  classes: (params) => api.get('/academics/classes', params),
  subjects: () => api.get('/academics/subjects'),
};

export const studentsApi = {
  list: (params) => api.get('/students', params),
  myChildren: () => api.get('/students/my-children'),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.patch(`/students/${id}`, data),
  remove: (id) => api.delete(`/students/${id}`),
};

export const teachersApi = {
  list: (params) => api.get('/teachers', params),
  create: (data) => api.post('/teachers', data),
  update: (id, data) => api.patch(`/teachers/${id}`, data),
  remove: (id) => api.delete(`/teachers/${id}`),
};

export const attendanceApi = {
  getRegister: (params) => api.get('/attendance', params),
  saveBulk: (data) => api.post('/attendance/bulk', data),
  getAlerts: () => api.get('/attendance/alerts'),
  getStudentSummary: (studentId) => api.get(`/attendance/student/${studentId}`),
};

export const examsApi = {
  list: (params) => api.get('/exams', params),
  create: (data) => api.post('/exams', data),
  publish: (id) => api.patch(`/exams/${id}/publish`),
  saveMarks: (id, marks) => api.post(`/exams/${id}/marks`, { marks }),
  getReportCard: (examId, studentId) => api.get(`/exams/${examId}/report-card/${studentId}`),
};

export const feesApi = {
  summary: () => api.get('/fees/summary'),
  list: (params) => api.get('/fees', params),
  create: (data) => api.post('/fees', data),
  pay: (id, data) => api.post(`/fees/${id}/pay`, data),
  getReceipt: (receiptNumber) => api.get(`/fees/receipts/${receiptNumber}`),
};

export const timetableApi = {
  get: (params) => api.get('/timetable', params),
  getTeacherRoutine: (teacherId) => api.get(`/timetable/teacher/${teacherId}`),
};

export const noticesApi = {
  list: (params) => api.get('/notices', params),
  create: (data) => api.post('/notices', data),
  remove: (id) => api.delete(`/notices/${id}`),
};
