import React, { useState } from 'react';
import { useStore } from '../../hooks/useStore';
import type { User, ProfileStatus } from '../../types';
import { ProfileService } from '../../services/ProfileService';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { useToast } from '../../components/common/Toast';

interface UserFormProps {
  initialData?: User;
  onSuccess: () => void;
  onCancel: () => void;
}

export const UserForm: React.FC<UserFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const { refreshStore } = useStore();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState<User>(
    initialData || {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      email: '',
      phone: '',
      role: 'Instructor',
      status: 'Active',
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Basic Validation
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Vui lòng nhập họ tên';
    if (!formData.email) newErrors.email = 'Vui lòng nhập email';
    if (!formData.phone) newErrors.phone = 'Vui lòng nhập số điện thoại';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Business Logic Validation (Unique)
    const uniqueError = ProfileService.checkUniqueUserFields(formData.email, formData.phone, initialData ? formData.id : undefined);
    if (uniqueError) {
      showToast(uniqueError, 'error');
      return;
    }

    if (initialData) {
      // Logic for Update (simulated by generic update)
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const updated = users.map((u: User) => u.id === formData.id ? formData : u);
      localStorage.setItem('users', JSON.stringify(updated));
      showToast('Cập nhật nhân sự thành công', 'success');
    } else {
      const res = ProfileService.createUser(formData);
      if (!res.success) {
        showToast(res.error || 'Lỗi', 'error');
        return;
      }
      showToast('Thêm nhân sự thành công', 'success');
    }

    refreshStore();
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Họ và tên"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        error={errors.name}
      />
      <Input
        label="Email"
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        error={errors.email}
      />
      <Input
        label="Số điện thoại"
        value={formData.phone}
        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        error={errors.phone}
      />
      <Select
        label="Vai trò"
        value={formData.role}
        onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
        options={[
          { label: 'Giảng viên', value: 'Instructor' },
          { label: 'Học viên', value: 'Student' },
          { label: 'Quản trị viên', value: 'Admin' },
        ]}
      />
      <Select
        label="Trạng thái"
        value={formData.status}
        onChange={(e) => setFormData({ ...formData, status: e.target.value as ProfileStatus })}
        options={[
          { label: 'Đang hoạt động', value: 'Active' },
          { label: 'Tạm ngưng', value: 'Suspended' },
        ]}
      />
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>Hủy</Button>
        <Button type="submit">Lưu</Button>
      </div>
    </form>
  );
};
