import React, { useState } from 'react';
import { useStore } from '../../hooks/useStore';
import type { Course, Enrollment, User } from '../../types';
import { StorageService } from '../../services/StorageService';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Select } from '../../components/common/Select';
import { useToast } from '../../components/common/Toast';
import { UserPlus, Trash2 } from 'lucide-react';

export const EnrollmentList: React.FC = () => {
  const { enrollments, courses, users, refreshStore } = useStore();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');

  const openCourses = courses.filter((c) => c.status === 'Open' || c.status === 'Draft');
  const students = users.filter((u) => u.role === 'Student' && u.status === 'Active');

  const handleEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !selectedStudentId) {
      showToast('Vui lòng chọn khóa học và học viên', 'error');
      return;
    }

    const course = courses.find((c) => c.id === selectedCourseId);
    if (!course || (course.status !== 'Draft' && course.status !== 'Open')) {
      showToast('Khóa học này không nhận đăng ký', 'error');
      return;
    }

    const exists = enrollments.find(
      (en) => en.courseId === selectedCourseId && en.studentId === selectedStudentId
    );
    if (exists) {
      showToast('Học viên đã đăng ký khóa học này', 'error');
      return;
    }

    const newEnrollment: Enrollment = {
      id: Math.random().toString(36).substr(2, 9),
      courseId: selectedCourseId,
      studentId: selectedStudentId,
      enrollmentDate: new Date().toISOString().split('T')[0],
    };

    StorageService.insert('enrollments', newEnrollment);
    showToast('Đăng ký thành công', 'success');
    refreshStore();
    setIsModalOpen(false);
  };

  const handleCancelEnrollment = (id: string, courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (course && course.status !== 'Draft' && course.status !== 'Open') {
      showToast('Không thể hủy vì khóa học đã diễn ra hoặc kết thúc', 'error');
      return;
    }

    if (confirm('Bạn có chắc chắn muốn hủy đăng ký này?')) {
      StorageService.remove('enrollments', id);
      showToast('Đã hủy đăng ký', 'success');
      refreshStore();
    }
  };

  const columns = [
    { 
      header: 'Khóa học', 
      accessor: (row: Enrollment) => <span className="font-medium text-slate-800">{courses.find((c) => c.id === row.courseId)?.name || 'N/A'}</span> 
    },
    { 
      header: 'Học viên', 
      accessor: (row: Enrollment) => users.find((u) => u.id === row.studentId)?.name || 'N/A' 
    },
    { header: 'Ngày đăng ký', accessor: 'enrollmentDate' as keyof Enrollment },
    {
      header: 'Thao tác',
      accessor: (row: Enrollment) => {
        const course = courses.find((c) => c.id === row.courseId);
        const canCancel = course && (course.status === 'Draft' || course.status === 'Open');
        return (
          <button 
            onClick={() => handleCancelEnrollment(row.id, row.courseId)} 
            className={`${canCancel ? 'text-red-600 hover:text-red-800' : 'text-slate-300 cursor-not-allowed'}`}
            disabled={!canCancel}
            title={canCancel ? 'Hủy đăng ký' : 'Không thể hủy lúc này'}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Quản lý Ghi danh</h2>
        <Button onClick={() => setIsModalOpen(true)}>
          <UserPlus className="mr-2 h-4 w-4" /> Đăng ký học
        </Button>
      </div>

      <Table data={enrollments} columns={columns} keyExtractor={(row) => row.id} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Đăng ký khóa học">
        <form onSubmit={handleEnroll} className="space-y-4">
          <Select
            label="Khóa học (Nháp / Đang mở)"
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            options={openCourses.map((c) => ({ label: c.name, value: c.id }))}
          />
          <Select
            label="Học viên"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            options={students.map((s) => ({ label: `${s.name} (${s.email})`, value: s.id }))}
          />
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button type="submit">Xác nhận</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
