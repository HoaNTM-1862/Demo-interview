import React, { useMemo } from 'react';
import { useStore } from '../../hooks/useStore';
import { CourseService } from '../../services/CourseService';
import { useToast } from '../../components/common/Toast';
import { Button } from '../../components/common/Button';
import { BookOpen, Users, AlertTriangle, RefreshCw, Calendar, TrendingUp, UserCheck, AlertOctagon } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { courses, users, enrollments, refreshStore } = useStore();
  const { showToast } = useToast();

  const activeCourses = courses.filter(c => c.status === 'InProgress' || c.status === 'Open').length;
  const totalStudents = users.filter(u => u.role === 'Student').length;
  const draftCourses = courses.filter(c => c.status === 'Draft').length;

  const handleScanCourses = () => {
    const cancelled = CourseService.autoCancelUnderEnrolledCourses();
    refreshStore();
    if (cancelled.length > 0) {
      showToast(`Đã tự động hủy ${cancelled.length} khóa học: ${cancelled.join(', ')}`, 'success');
    } else {
      showToast('Không có khóa học nào bị hủy do thiếu học viên', 'success');
    }
  };

  // --- New Reports Data ---
  const todayStr = new Date().toISOString().split('T')[0];
  const todayDate = new Date(todayStr);

  // 1. Các khóa sắp khai giảng
  const upcomingCourses = courses.filter(c => 
    (c.status === 'Open' || c.status === 'Draft') && c.startDate >= todayStr
  );

  // 2. Các khóa có nguy cơ hủy (khai giảng trong 7 ngày tới nhưng chưa đủ người)
  const atRiskCourses = upcomingCourses.filter(c => {
    const start = new Date(c.startDate);
    const diffDays = (start.getTime() - todayDate.getTime()) / (1000 * 3600 * 24);
    if (diffDays <= 7 && diffDays >= 0) {
      const enrolled = enrollments.filter(e => e.courseId === c.id).length;
      return enrolled < c.minEnrollment;
    }
    return false;
  });

  // 3. Tỉ lệ đăng ký hiện tại (So sánh học viên đã đk / Số lượng cần tối thiểu của các lớp Open/InProgress)
  const targetCourses = courses.filter(c => c.status === 'Open' || c.status === 'InProgress');
  const totalMinRequired = targetCourses.reduce((acc, c) => acc + c.minEnrollment, 0);
  const totalEnrolledInTarget = enrollments.filter(e => targetCourses.some(c => c.id === e.courseId)).length;
  const enrollmentRate = totalMinRequired > 0 ? Math.round((totalEnrolledInTarget / totalMinRequired) * 100) : 0;

  // 4. Giảng viên có nhiều lịch dạy nhất
  const instructorCounts = users.filter(u => u.role === 'Instructor').map(inst => {
    const instCourses = courses.filter(c => c.instructorId === inst.id && (c.status === 'Open' || c.status === 'InProgress'));
    const scheduleCount = instCourses.reduce((acc, c) => acc + c.schedules.length, 0);
    return { name: inst.name, scheduleCount };
  });
  instructorCounts.sort((a, b) => b.scheduleCount - a.scheduleCount);
  const busiestInstructor = instructorCounts[0]?.scheduleCount > 0 
    ? `${instructorCounts[0].name} (${instructorCounts[0].scheduleCount} ca/tuần)`
    : 'Chưa có dữ liệu';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Tổng quan hệ thống</h2>
        <Button variant="secondary" onClick={handleScanCourses}>
          <RefreshCw className="mr-2 h-4 w-4" /> Quét chuẩn hóa khóa học
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Khóa học đang diễn ra/mở</p>
            <p className="text-2xl font-bold text-slate-800">{activeCourses}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-lg text-green-600">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Tổng số Học viên</p>
            <p className="text-2xl font-bold text-slate-800">{totalStudents}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="bg-orange-100 p-3 rounded-lg text-orange-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Khóa học Bản nháp</p>
            <p className="text-2xl font-bold text-slate-800">{draftCourses}</p>
          </div>
        </div>
      </div>

      {/* New Reports Section */}
      <h3 className="text-lg font-bold text-slate-800 mt-8 mb-4">Báo cáo & Phân tích</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Upcoming Courses */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="h-5 w-5 text-indigo-600" />
            <h4 className="font-semibold text-slate-700">Sắp khai giảng</h4>
          </div>
          <p className="text-3xl font-bold text-indigo-700">{upcomingCourses.length}</p>
          <p className="text-sm text-slate-500 mt-1 mb-2">khóa học</p>
          {upcomingCourses.length > 0 && (
            <div className="mt-auto pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold">Gồm: </span>
              {upcomingCourses.map(c => c.name).join(', ')}
            </div>
          )}
        </div>

        {/* Enrollment Rate */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="h-5 w-5 text-teal-600" />
            <h4 className="font-semibold text-slate-700">Tỉ lệ đăng ký</h4>
          </div>
          <p className="text-3xl font-bold text-teal-700">{enrollmentRate}%</p>
          <p className="text-sm text-slate-500 mt-1">so với chỉ tiêu tối thiểu</p>
        </div>

        {/* At Risk Courses */}
        <div className="bg-white p-5 rounded-xl border-red-200 bg-red-50 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <AlertOctagon className="h-5 w-5 text-red-600" />
            <h4 className="font-semibold text-red-800">Nguy cơ bị hủy</h4>
          </div>
          <p className="text-3xl font-bold text-red-700">{atRiskCourses.length}</p>
          <p className="text-sm text-red-600 mt-1 mb-2">chưa đủ học viên (7 ngày tới)</p>
          {atRiskCourses.length > 0 && (
            <div className="mt-auto pt-3 border-t border-red-200/50 text-xs text-red-700 leading-relaxed">
              <span className="font-semibold">Gồm: </span>
              {atRiskCourses.map(c => c.name).join(', ')}
            </div>
          )}
        </div>

        {/* Busiest Instructor */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <UserCheck className="h-5 w-5 text-purple-600" />
            <h4 className="font-semibold text-slate-700">Giảng viên bận nhất</h4>
          </div>
          <div className="mt-auto">
            <p className="text-lg font-bold text-purple-700 leading-snug break-words">
              {busiestInstructor}
            </p>
            <p className="text-sm text-slate-500 mt-1">dựa trên lịch giảng dạy</p>
          </div>
        </div>
      </div>

    </div>
  );
};
