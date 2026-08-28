import type { User, Room, ServiceResponse, Course } from '../types';
import { StorageService } from './StorageService';

export class ProfileService {
  static USERS_KEY = 'users';
  static ROOMS_KEY = 'rooms';
  static COURSES_KEY = 'courses'; // Needed to check cascade rules

  /**
   * Validiate Unique fields for User
   */
  static checkUniqueUserFields(email: string, phone: string, excludeId?: string): string | null {
    const users = StorageService.get<User>(this.USERS_KEY);
    const existing = users.find(
      (u) => (u.email === email || u.phone === phone) && u.id !== excludeId
    );
    if (existing) {
      return 'Dữ liệu đã tồn tại trong hệ thống'; // "Data already exists in system"
    }
    return null;
  }

  static createUser(user: User): ServiceResponse<User> {
    const error = this.checkUniqueUserFields(user.email, user.phone);
    if (error) return { success: false, error };

    StorageService.insert(this.USERS_KEY, user);
    return { success: true, data: user };
  }

  /**
   * Cascade Delete Check for User (Instructor)
   * Cannot delete if assigned to a course that is NOT completed or cancelled.
   */
  static canDeleteUser(userId: string): ServiceResponse<boolean> {
    const courses = StorageService.get<Course>(this.COURSES_KEY);
    const activeCoursesCount = courses.filter(
      (c) =>
        c.instructorId === userId &&
        (c.status === 'Draft' || c.status === 'Open' || c.status === 'InProgress')
    ).length;

    if (activeCoursesCount > 0) {
      return {
        success: false,
        error: `Không thể xóa hồ sơ do giảng viên này đang được gán vào ${activeCoursesCount} khóa học chưa kết thúc. Vui lòng hủy hoặc hoàn thành khóa học trước`,
      };
    }

    return { success: true, data: true };
  }

  static deleteUser(userId: string): ServiceResponse<void> {
    const check = this.canDeleteUser(userId);
    if (!check.success) return { success: false, error: check.error };

    StorageService.remove(this.USERS_KEY, userId);
    return { success: true };
  }

  /**
   * Cascade Delete Check for Room
   */
  static canDeleteRoom(roomId: string): ServiceResponse<boolean> {
    const courses = StorageService.get<Course>(this.COURSES_KEY);
    const activeCoursesCount = courses.filter(
      (c) =>
        c.roomId === roomId &&
        (c.status === 'Draft' || c.status === 'Open' || c.status === 'InProgress')
    ).length;

    if (activeCoursesCount > 0) {
      return {
        success: false,
        error: `Không thể xóa hồ sơ do phòng học này đang được gán vào ${activeCoursesCount} khóa học chưa kết thúc. Vui lòng hủy hoặc hoàn thành khóa học trước`,
      };
    }

    return { success: true, data: true };
  }

  static deleteRoom(roomId: string): ServiceResponse<void> {
    const check = this.canDeleteRoom(roomId);
    if (!check.success) return { success: false, error: check.error };

    StorageService.remove(this.ROOMS_KEY, roomId);
    return { success: true };
  }
}
