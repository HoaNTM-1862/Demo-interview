import React, { useState } from 'react';
import { useStore } from '../../hooks/useStore';
import type { Course } from '../../types';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../components/common/Toast';
import { CourseService } from '../../services/CourseService';
import { StorageService } from '../../services/StorageService';
import { CourseForm } from './CourseForm';
import { Plus, Edit2, Trash2, Play, Users } from 'lucide-react';

export const CourseList: React.FC = () => {
  const { courses, users, rooms, refreshStore } = useStore();
  const { showToast } = useToast();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | undefined>();

  const handleEdit = (course: Course) => {
    if (course.status !== 'Draft' && course.status !== 'Open') {
      showToast('Chỉ có thể sửa khóa học Nháp hoặc Đang mở đăng ký', 'error');
      return;
    }
    setEditingCourse(course);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa khóa học này?')) {
      const res = CourseService.deleteCourse(id);
      if (res.success) {
        showToast('Xóa khóa học thành công', 'success');
        refreshStore();
      } else {
        showToast(res.error || 'Lỗi', 'error');
      }
    }
  };

  const handleOpenRegistration = (course: Course) => {
    if (course.status !== 'Draft') return;
    course.status = 'Open';
    StorageService.update('courses', course);
    refreshStore();
    showToast(`Đã mở đăng ký cho khóa ${course.name}`, 'success');
  };

  const columns = [
    { header: 'Tên khóa học', accessor: (row: Course) => <span className="font-semibold text-slate-800">{row.name}</span> },
    { 
      header: 'Giảng viên', 
      accessor: (row: Course) => users.find(u => u.id === row.instructorId)?.name || 'N/A' 
    },
    { 
      header: 'Phòng học', 
      accessor: (row: Course) => rooms.find(r => r.id === row.roomId)?.name || 'N/A' 
    },
    { header: 'Ngày khai giảng', accessor: 'startDate' as keyof Course },
    { header: 'Trạng thái', accessor: (row: Course) => <Badge status={row.status} /> },
    {
      header: 'Thao tác',
      accessor: (row: Course) => (
        <div className="flex items-center gap-2">
          {row.status !== 'Draft' && row.status !== 'Cancelled' && (
            <button title="Xuất danh sách học viên" onClick={() => {
              import('../../services/ExportService').then(m => m.ExportService.exportCourseStudents(row.id, row.name));
            }} className="text-green-600 hover:text-green-800">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            </button>
          )}
          {row.status === 'Draft' && (
            <button title="Mở đăng ký" onClick={() => handleOpenRegistration(row)} className="text-green-600 hover:text-green-800">
              <Play className="h-4 w-4" />
            </button>
          )}
          <button 
            onClick={() => handleEdit(row)} 
            className={`${row.status === 'Draft' || row.status === 'Open' ? 'text-blue-600 hover:text-blue-800' : 'text-slate-300 cursor-not-allowed'}`}
            disabled={row.status !== 'Draft' && row.status !== 'Open'}
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button 
            onClick={() => handleDelete(row.id)} 
            className={`${row.status === 'Draft' || row.status === 'Open' ? 'text-red-600 hover:text-red-800' : 'text-slate-300 cursor-not-allowed'}`}
            disabled={row.status !== 'Draft' && row.status !== 'Open'}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Quản lý Khóa học</h2>
        <Button onClick={() => { setEditingCourse(undefined); setIsModalOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" /> Thêm khóa học
        </Button>
      </div>

      <Table data={courses} columns={columns} keyExtractor={(row) => row.id} />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCourse ? 'Chỉnh sửa khóa học' : 'Tạo khóa học mới'}
      >
        <CourseForm
          initialData={editingCourse}
          onSuccess={() => {
            setIsModalOpen(false);
          }}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};
