export type CourseStatus = 'Draft' | 'Open' | 'InProgress' | 'Completed' | 'Cancelled';
export type ProfileStatus = 'Active' | 'Suspended' | 'Deleted';
export type Role = 'Instructor' | 'Student' | 'Admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: ProfileStatus;
}

export interface Room {
  id: string;
  name: string;
  status: 'Active' | 'Maintenance' | 'Deleted';
}

export interface Schedule {
  id: string;
  courseId: string;
  dayOfWeek: string; // e.g. "Monday", "Tuesday"
  startTime: string; // e.g. "08:00"
  endTime: string;   // e.g. "11:30"
}

export interface Course {
  id: string;
  name: string;
  instructorId: string;
  roomId: string;
  startDate: string; // YYYY-MM-DD
  minEnrollment: number;
  status: CourseStatus;
  schedules: Schedule[]; // Attached schedules during creation
}

export interface Enrollment {
  id: string;
  courseId: string;
  studentId: string;
  enrollmentDate: string;
}

export interface ServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
