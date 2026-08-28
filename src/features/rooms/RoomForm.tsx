import React, { useState } from 'react';
import { useStore } from '../../hooks/useStore';
import type { Room } from '../../types';
import { StorageService } from '../../services/StorageService';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { useToast } from '../../components/common/Toast';

interface RoomFormProps {
  initialData?: Room;
  onSuccess: () => void;
  onCancel: () => void;
}

export const RoomForm: React.FC<RoomFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const { refreshStore } = useStore();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState<Room>(
    initialData || {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      status: 'Active',
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!formData.name) {
      setErrors({ name: 'Vui lòng nhập tên phòng' });
      return;
    }

    if (initialData) {
      StorageService.update('rooms', formData);
      showToast('Cập nhật phòng học thành công', 'success');
    } else {
      StorageService.insert('rooms', formData);
      showToast('Thêm phòng học thành công', 'success');
    }

    refreshStore();
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Tên phòng học"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        error={errors.name}
      />
      <Select
        label="Trạng thái"
        value={formData.status}
        onChange={(e) => setFormData({ ...formData, status: e.target.value as Room['status'] })}
        options={[
          { label: 'Đang hoạt động', value: 'Active' },
          { label: 'Đang bảo trì', value: 'Maintenance' },
        ]}
      />
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>Hủy</Button>
        <Button type="submit">Lưu</Button>
      </div>
    </form>
  );
};
