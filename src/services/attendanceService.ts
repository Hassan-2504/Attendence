import api from './api';
import { API_ENDPOINTS } from '../config/api';
import type {
  AttendanceRecord,
  AttendanceInputDto,
  StudentWithAttendance,
} from '../types';

export const attendanceService = {
  markAttendance: async (attendance: AttendanceInputDto): Promise<AttendanceRecord> => {
    const response = await api.post<AttendanceRecord>(API_ENDPOINTS.markAttendance, attendance);
    return response.data;
  },

  markBulkAttendance: async (attendances: AttendanceInputDto[]): Promise<void> => {
    await api.post(API_ENDPOINTS.markBulkAttendance, attendances);
  },

  getStudentAttendance: async (
    studentId: number,
    classId?: number,
    startDate?: string,
    endDate?: string
  ): Promise<AttendanceRecord[]> => {
    const params: Record<string, string | number> = {};
    if (classId) params.classId = classId;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    const response = await api.get<AttendanceRecord[]>(
      API_ENDPOINTS.studentAttendance(studentId),
      { params }
    );
    return response.data;
  },

  getClassAttendanceReport: async (
    classId: number,
    date?: string,
    startDate?: string,
    endDate?: string
  ): Promise<AttendanceRecord[]> => {
    const params: Record<string, string> = {};
    if (date) params.date = date;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    const response = await api.get<AttendanceRecord[]>(
      API_ENDPOINTS.classAttendanceReport(classId),
      { params }
    );
    return response.data;
  },

  getClassStudentsWithAttendance: async (
    classId: number,
    date?: string
  ): Promise<StudentWithAttendance[]> => {
    const params: Record<string, string> = {};
    if (date) params.date = date;

    const response = await api.get<StudentWithAttendance[]>(
      API_ENDPOINTS.classStudentsWithAttendance(classId),
      { params }
    );
    return response.data;
  },

  getAllAttendance: async (
    classId?: number,
    studentId?: number,
    startDate?: string,
    endDate?: string
  ): Promise<AttendanceRecord[]> => {
    const params: Record<string, string | number> = {};
    if (classId) params.classId = classId;
    if (studentId) params.studentId = studentId;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    const response = await api.get<AttendanceRecord[]>(
      API_ENDPOINTS.allAttendance,
      { params }
    );
    return response.data;
  },

  deleteAttendance: async (id: number): Promise<void> => {
    await api.delete(API_ENDPOINTS.attendance(id));
  },
};
