import type { Course, Room, Schedule, User, ServiceResponse } from '../types';
import { StorageService } from './StorageService';

export class CourseService {
  static COURSES_KEY = 'courses';
  static USERS_KEY = 'users';
  static ROOMS_KEY = 'rooms';

  /**
   * Helper to parse HH:MM to minutes for overlap calculation
   */
  private static parseTime(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Validate Course Fields
   */
  static validateCourseData(course: Course, isEdit: boolean = false): string | null {
    if (!course.name || course.name.trim().length === 0 || course.name.length > 150) {
      return 'Tên khóa học không được để trống và tối đa 150 ký tự';
    }

    if (!course.instructorId) {
      return 'Vui lòng chọn giảng viên';
    }
    const instructor = StorageService.getById<User>(this.USERS_KEY, course.instructorId);
    if (!instructor || instructor.status !== 'Active') {
      return 'Vui lòng chọn giảng viên (Giảng viên phải đang hoạt động)';
    }

    if (!course.roomId) {
      return 'Vui lòng chọn phòng học';
    }
    const room = StorageService.getById<Room>(this.ROOMS_KEY, course.roomId);
    if (!room) {
      return 'Phòng học không tồn tại';
    }
    if (room.status === 'Maintenance') {
      return 'Phòng học đang bảo trì';
    }

    if (!course.startDate) {
      return 'Vui lòng chọn ngày khai giảng';
    }

    if (!isEdit) {
      const today = new Date().toISOString().split('T')[0];
      if (course.startDate < today) {
        return 'Ngày khai giảng phải lớn hơn hoặc bằng ngày hiện tại';
      }
    }

    if (course.minEnrollment === undefined || course.minEnrollment <= 0) {
      return 'Số lượng tối thiểu phải lớn hơn hoặc bằng 1';
    }

    return null;
  }

  /**
   * Check for schedule overlaps among Instructor and Room
   */
  static checkOverlaps(
    schedules: Schedule[],
    instructorId: string,
    roomId: string,
    excludeCourseId?: string
  ): string | null {
    const allCourses = StorageService.get<Course>(this.COURSES_KEY);
    const activeCourses = allCourses.filter(
      (c) => c.status !== 'Cancelled' && c.status !== 'Completed' && c.id !== excludeCourseId
    );

    const instructor = StorageService.getById<User>(this.USERS_KEY, instructorId);
    const room = StorageService.getById<Room>(this.ROOMS_KEY, roomId);

    for (const newSchedule of schedules) {
      const newStart = this.parseTime(newSchedule.startTime);
      const newEnd = this.parseTime(newSchedule.endTime);

      for (const existingCourse of activeCourses) {
        // Only check if instructor or room is the same
        const sameInstructor = existingCourse.instructorId === instructorId;
        const sameRoom = existingCourse.roomId === roomId;

        if (!sameInstructor && !sameRoom) continue;

        for (const existingSchedule of existingCourse.schedules) {
          if (newSchedule.dayOfWeek === existingSchedule.dayOfWeek) {
            const existingStart = this.parseTime(existingSchedule.startTime);
            const existingEnd = this.parseTime(existingSchedule.endTime);

            // Interval Overlap Formula: Start1 < End2 AND End1 > Start2
            if (newStart < existingEnd && newEnd > existingStart) {
              const conflictEntity = sameInstructor 
                ? `Giảng viên ${instructor?.name || instructorId}` 
                : `Phòng ${room?.name || roomId}`;
              
              return `Trùng lịch! ${conflictEntity} đã có lịch dạy tại Khóa học ${existingCourse.name} vào ${newSchedule.dayOfWeek} (${existingSchedule.startTime} - ${existingSchedule.endTime})`;
            }
          }
        }
      }
    }

    return null;
  }

  /**
   * Create Course Action
   */
  static createCourse(course: Course): ServiceResponse<Course> {
    const validationError = this.validateCourseData(course);
    if (validationError) return { success: false, error: validationError };

    const overlapError = this.checkOverlaps(course.schedules, course.instructorId, course.roomId);
    if (overlapError) return { success: false, error: overlapError };

    // Valid -> Write to localStorage
    StorageService.insert(this.COURSES_KEY, course);
    return { success: true, data: course };
  }

  /**
   * Update Course Action
   */
  static updateCourse(course: Course): ServiceResponse<Course> {
    const existing = StorageService.getById<Course>(this.COURSES_KEY, course.id);
    if (!existing) return { success: false, error: 'Khóa học không tồn tại' };

    // Draft / Open allow edit
    if (existing.status !== 'Draft' && existing.status !== 'Open') {
      return { success: false, error: 'Chỉ được phép chỉnh sửa khóa học ở trạng thái Nháp hoặc Đang nhận đăng ký' };
    }

    const validationError = this.validateCourseData(course, true);
    if (validationError) return { success: false, error: validationError };

    const overlapError = this.checkOverlaps(course.schedules, course.instructorId, course.roomId, course.id);
    if (overlapError) return { success: false, error: overlapError };

    StorageService.update(this.COURSES_KEY, course);
    return { success: true, data: course };
  }

  /**
   * Delete Course Action
   */
  static deleteCourse(courseId: string): ServiceResponse<void> {
    const existing = StorageService.getById<Course>(this.COURSES_KEY, courseId);
    if (!existing) return { success: false, error: 'Khóa học không tồn tại' };

    if (existing.status !== 'Draft' && existing.status !== 'Open') {
      return { success: false, error: 'Chỉ được phép xóa khóa học ở trạng thái Nháp hoặc Đang nhận đăng ký' };
    }

    StorageService.remove(this.COURSES_KEY, courseId);
    return { success: true };
  }

  /**
   * Check and auto-cancel courses that don't meet minimum enrollment on start date.
   * Can be triggered periodically or on Dashboard load.
   */
  static autoCancelUnderEnrolledCourses(): string[] {
    const courses = StorageService.get<Course>(this.COURSES_KEY);
    const today = new Date().toISOString().split('T')[0];
    const cancelledCourseNames: string[] = [];

    const updatedCourses = courses.map((course) => {
      // If course is in Draft or Open, and today is on or past the start date
      if ((course.status === 'Draft' || course.status === 'Open') && course.startDate <= today) {
        // Need to check enrollments
        // Since we are not importing Enrollment logic here to prevent circular deps, 
        // we can fetch enrollments from StorageService directly
        const enrollments = StorageService.get<{ courseId: string }>('enrollments');
        const courseEnrollments = enrollments.filter(e => e.courseId === course.id);

        if (courseEnrollments.length < course.minEnrollment) {
          course.status = 'Cancelled';
          cancelledCourseNames.push(course.name);
        } else {
          // Progress to InProgress if enough enrollments and it's the start date
          course.status = 'InProgress';
        }
      }
      return course;
    });

    if (cancelledCourseNames.length > 0) {
      StorageService.save(this.COURSES_KEY, updatedCourses);
    }

    return cancelledCourseNames;
  }
}
