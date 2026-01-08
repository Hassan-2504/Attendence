import api from './api';
import { API_ENDPOINTS } from '../config/api';
import type {
  User,
  UserCreateDto,
  UserUpdateDto,
  ClassDto,
  ClassCreateDto,
  ClassUpdateDto,
  AdminStats,
  EnrollmentDto,
  Enrollment,
} from '../types';
import { UserRole } from '../types';

export const adminService = {
  // Users
  getUsers: async (role?: UserRole): Promise<User[]> => {
    const params = role !== undefined ? { role } : {};
    const response = await api.get<User[]>(API_ENDPOINTS.users, { params });
    return response.data;
  },

  getUser: async (id: number): Promise<User> => {
    const response = await api.get<User>(API_ENDPOINTS.user(id));
    return response.data;
  },

  createUser: async (userData: UserCreateDto): Promise<User> => {
    const response = await api.post<User>(API_ENDPOINTS.users, userData);
    return response.data;
  },

  updateUser: async (id: number, userData: UserUpdateDto): Promise<User> => {
    const response = await api.put<User>(API_ENDPOINTS.user(id), userData);
    return response.data;
  },

  deleteUser: async (id: number): Promise<void> => {
    await api.delete(API_ENDPOINTS.user(id));
  },

  // Classes
  getClasses: async (): Promise<ClassDto[]> => {
    const response = await api.get<ClassDto[]>(API_ENDPOINTS.classes);
    return response.data;
  },

  getClass: async (id: number): Promise<ClassDto> => {
    const response = await api.get<ClassDto>(API_ENDPOINTS.class(id));
    return response.data;
  },

  createClass: async (classData: ClassCreateDto): Promise<ClassDto> => {
    const response = await api.post<ClassDto>(API_ENDPOINTS.classes, classData);
    return response.data;
  },

  updateClass: async (id: number, classData: ClassUpdateDto): Promise<ClassDto> => {
    const response = await api.put<ClassDto>(API_ENDPOINTS.class(id), classData);
    return response.data;
  },

  deleteClass: async (id: number): Promise<void> => {
    await api.delete(API_ENDPOINTS.class(id));
  },

  // Enrollments
  getEnrollments: async (): Promise<Enrollment[]> => {
    const response = await api.get<Enrollment[]>(API_ENDPOINTS.enrollments);
    return response.data;
  },

  enrollStudent: async (enrollment: EnrollmentDto): Promise<void> => {
    await api.post(API_ENDPOINTS.enrollments, enrollment);
  },

  deleteEnrollment: async (id: number): Promise<void> => {
    await api.delete(API_ENDPOINTS.enrollment(id));
  },

  // Stats
  getStats: async (): Promise<AdminStats> => {
    const response = await api.get<AdminStats>(API_ENDPOINTS.stats);
    return response.data;
  },
};
