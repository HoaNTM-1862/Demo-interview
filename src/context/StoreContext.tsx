import React, { createContext, useState, useEffect, type ReactNode } from 'react';
import type { User, Room, Course, Enrollment } from '../types';
import { StorageService } from '../services/StorageService';
import { CourseService } from '../services/CourseService';
import { SeedService } from '../services/SeedService';

interface StoreState {
  users: User[];
  rooms: Room[];
  courses: Course[];
  enrollments: Enrollment[];
  refreshStore: () => void;
}

export const StoreContext = createContext<StoreState | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  const refreshStore = () => {
    // Ensure initial data is seeded if empty
    SeedService.seedInitialData();

    // Run auto-cancel logic first
    CourseService.autoCancelUnderEnrolledCourses();

    setUsers(StorageService.get<User>('users'));
    setRooms(StorageService.get<Room>('rooms'));
    setCourses(StorageService.get<Course>('courses'));
    setEnrollments(StorageService.get<Enrollment>('enrollments'));
  };

  useEffect(() => {
    refreshStore();
  }, []);

  return (
    <StoreContext.Provider value={{ users, rooms, courses, enrollments, refreshStore }}>
      {children}
    </StoreContext.Provider>
  );
};
