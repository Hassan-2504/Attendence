// User Types
export const UserRole = {
  Admin: 0,
  Teacher: 1,
  Student: 2,
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const AttendanceStatus = {
  Present: 0,
  Absent: 1,
  Late: 2,
} as const;

export type AttendanceStatus = (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expiration: string;
  user: User;
}

export interface UserCreateDto {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

// Class Types
export interface ClassDto {
  id: number;
  name: string;
  subjectCode: string;
  teacherName: string;
}

export interface ClassCreateDto {
  name: string;
  subjectCode: string;
  teacherId: number;
}

export interface ClassUpdateDto {
  name?: string;
  subjectCode?: string;
  teacherId?: number;
}

export interface UserUpdateDto {
  name?: string;
  email?: string;
  password?: string;
}

// Attendance Types
export interface AttendanceRecord {
  id: number;
  studentId: number;
  studentName: string;
  classId: number;
  className: string;
  date: string;
  status: AttendanceStatus;
}

export interface AttendanceInputDto {
  studentId: number;
  classId: number;
  date: string;
  status: AttendanceStatus;
}

export interface StudentWithAttendance {
  studentId: number;
  studentName: string;
  date: string;
  status: AttendanceStatus | null;
  isMarked: boolean;
}

// Enrollment Types
export interface EnrollmentDto {
  studentId: number;
  classId: number;
}

export interface Enrollment {
  id: number;
  studentId: number;
  studentName: string;
  classId: number;
  className: string;
}

// Admin Stats
export interface AdminStats {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  totalEnrollments: number;
}

// API Response Types
export interface ApiError {
  message: string;
}
