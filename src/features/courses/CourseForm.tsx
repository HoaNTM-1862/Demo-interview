import React, { useState, useEffect } from 'react';
import { useStore } from '../../hooks/useStore';
import type { Course, Schedule } from '../../types';
import { CourseService } from '../../services/CourseService';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { useToast } from '../../components/common/Toast';
import { Plus, Trash2 } from 'lucide-react';

interface CourseFormProps {
  initialData?: Course;
  onSuccess: () => void;
  onCancel: () => void;
}

export const CourseForm: React.FC<CourseFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const { users, rooms, refreshStore } = useStore();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState<Course>(
    initialData || {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      instructorId: '',
      roomId: '',
      startDate: '',
      minEnrollment: 1,
      status: 'Draft',
      schedules: [],
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const instructors = users.filter((u) => u.role === 'Instructor' && u.status === 'Active');
  const availableRooms = rooms.filter((r) => r.status === 'Active');

  const addSchedule = () => {
    setFormData((prev) => ({
      ...prev,
      schedules: [
        ...prev.schedules,
        {
          id: Math.random().toString(36).substr(2, 9),
          courseId: prev.id,
          dayOfWeek: 'Thứ Hai',
          startTime: '08:00',
          endTime: '11:30',
        },
      ],
    }));
  };

  const removeSchedule = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((s) => s.id !== id),
    }));
  };

  const updateSchedule = (id: string, field: keyof Schedule, value: string) => {
    setFormData((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (formData.schedules.length === 0) {
      showToast('Khóa học phải có ít nhất 1 buổi học', 'error');
      return;
    }

    const res = initialData 
      ? CourseService.updateCourse(formData)
      : CourseService.createCourse(formData);

    if (!res.success) {
      showToast(res.error || 'Lỗi hệ thống', 'error');
      return;
    }

    showToast(initialData ? 'Cập nhật thành công' : 'Tạo khóa học thành công', 'success');
    refreshStore();
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Tên khóa học"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Giảng viên"
          value={formData.instructorId}
          onChange={(e) => setFormData({ ...formData, instructorId: e.target.value })}
          options={instructors.map((i) => ({ label: i.name, value: i.id }))}
        />
        <Select
          label="Phòng học"
          value={formData.roomId}
          onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
          options={availableRooms.map((r) => ({ label: r.name, value: r.id }))}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Ngày khai giảng"
          type="date"
          value={formData.startDate}
          onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
        />
        <Input
          label="Sĩ số tối thiểu"
          type="number"
          min="1"
          value={formData.minEnrollment}
          onChange={(e) => setFormData({ ...formData, minEnrollment: Number(e.target.value) })}
        />
      </div>

      <div className="pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-800">Lịch học ({formData.schedules.length})</h3>
          <Button type="button" variant="secondary" size="sm" onClick={addSchedule}>
            <Plus className="mr-2 h-4 w-4" /> Thêm lịch
          </Button>
        </div>
        
        {formData.schedules.length === 0 ? (
          <p className="text-sm text-slate-500 italic">Chưa có lịch học nào.</p>
        ) : (
          <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
            {formData.schedules.map((sch) => (
              <div key={sch.id} className="flex items-end gap-2 bg-slate-50 p-2 rounded-lg border">
                <Select
                  value={sch.dayOfWeek}
                  onChange={(e) => updateSchedule(sch.id, 'dayOfWeek', e.target.value)}
                  options={[
                    { label: 'Thứ Hai', value: 'Thứ Hai' },
                    { label: 'Thứ Ba', value: 'Thứ Ba' },
                    { label: 'Thứ Tư', value: 'Thứ Tư' },
                    { label: 'Thứ Năm', value: 'Thứ Năm' },
                    { label: 'Thứ Sáu', value: 'Thứ Sáu' },
                    { label: 'Thứ Bảy', value: 'Thứ Bảy' },
                    { label: 'Chủ Nhật', value: 'Chủ Nhật' },
                  ]}
                />
                <Input
                  type="time"
                  value={sch.startTime}
                  onChange={(e) => updateSchedule(sch.id, 'startTime', e.target.value)}
                />
                <Input
                  type="time"
                  value={sch.endTime}
                  onChange={(e) => updateSchedule(sch.id, 'endTime', e.target.value)}
                />
                <Button type="button" variant="danger" onClick={() => removeSchedule(sch.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>Hủy</Button>
        <Button type="submit">Lưu</Button>
      </div>
    </form>
  );
};
