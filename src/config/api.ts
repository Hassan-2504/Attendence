export const API_BASE_URL = 'https://localhost:7260/api';

export const API_ENDPOINTS = {
  // Auth
  login: '/Auth/login',
  
  // Admin
  users: '/Admin/users',
  user: (id: number) => `/Admin/users/${id}`,
  classes: '/Admin/classes',
  class: (id: number) => `/Admin/classes/${id}`,
  stats: '/Admin/stats',
  enrollments: '/Admin/enrollments',
  enrollment: (id: number) => `/Admin/enrollments/${id}`,
  
  // Attendance
  markAttendance: '/Attendance/mark',
  markBulkAttendance: '/Attendance/mark-bulk',
  studentAttendance: (id: number) => `/Attendance/student/${id}`,
  classAttendanceReport: (classId: number) => `/Attendance/report/${classId}`,
  classStudentsWithAttendance: (classId: number) => `/Attendance/class/${classId}/students`,
  allAttendance: '/Attendance/all',
  attendance: (id: number) => `/Attendance/${id}`,
};
