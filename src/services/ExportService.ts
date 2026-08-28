import * as XLSX from 'xlsx';
import type { Course, User, Enrollment, Schedule, Room } from '../types';
import { StorageService } from './StorageService';

export class ExportService {
  /**
   * Xuất danh sách học viên của một khóa học
   */
  static exportCourseStudents(courseId: string, courseName: string) {
    const enrollments = StorageService.get<Enrollment>('enrollments');
    const users = StorageService.get<User>('users');

    const courseEnrollments = enrollments.filter((e) => e.courseId === courseId);
    const studentsData = courseEnrollments.map((en, index) => {
      const student = users.find((u) => u.id === en.studentId);
      return {
        STT: index + 1,
        'Họ và tên': student?.name || 'N/A',
        'Email': student?.email || 'N/A',
        'Số điện thoại': student?.phone || 'N/A',
        'Ngày đăng ký': en.enrollmentDate,
      };
    });

    if (studentsData.length === 0) {
      alert('Không có học viên nào trong khóa học này.');
      return;
    }

    const ws = XLSX.utils.json_to_sheet(studentsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Danh sách học viên');
    XLSX.writeFile(wb, `Danh_sach_hoc_vien_${courseName.replace(/\s+/g, '_')}.xlsx`);
  }

  /**
   * Xuất lịch giảng dạy của một giảng viên
   */
  static exportInstructorSchedule(instructorId: string, instructorName: string) {
    const courses = StorageService.get<Course>('courses');
    const rooms = StorageService.get<Room>('rooms');
    
    // Tìm các khóa học mà giảng viên này đang dạy (Active/InProgress/Open/Draft)
    const instructorCourses = courses.filter((c) => c.instructorId === instructorId && c.status !== 'Cancelled');
    
    const scheduleData: any[] = [];
    let stt = 1;

    instructorCourses.forEach((course) => {
      const room = rooms.find((r) => r.id === course.roomId);
      course.schedules.forEach((sch) => {
        scheduleData.push({
          STT: stt++,
          'Khóa học': course.name,
          'Trạng thái khóa học': course.status,
          'Thứ': sch.dayOfWeek,
          'Thời gian bắt đầu': sch.startTime,
          'Thời gian kết thúc': sch.endTime,
          'Phòng học': room?.name || 'N/A',
        });
      });
    });

    if (scheduleData.length === 0) {
      alert('Giảng viên này chưa có lịch dạy nào.');
      return;
    }

    const ws = XLSX.utils.json_to_sheet(scheduleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Lịch giảng dạy');
    XLSX.writeFile(wb, `Lich_giang_day_${instructorName.replace(/\s+/g, '_')}.xlsx`);
  }
}
