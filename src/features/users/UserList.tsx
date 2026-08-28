import React, { useState } from 'react';
import { useStore } from '../../hooks/useStore';
import type { User } from '../../types';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../components/common/Toast';
import { ProfileService } from '../../services/ProfileService';
import { UserForm } from './UserForm';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export const UserList: React.FC = () => {
  const { users, refreshStore } = useStore();
  const { showToast } = useToast();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | undefined>();

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa nhân sự này?')) {
      const res = ProfileService.deleteUser(id);
      if (res.success) {
        showToast('Xóa nhân sự thành công', 'success');
        refreshStore();
      } else {
        showToast(res.error || 'Lỗi', 'error');
      }
    }
  };

  const getRoleLabel = (role: string) => {
    if (role === 'Instructor') return 'Giảng viên';
    if (role === 'Student') return 'Học viên';
    return 'Admin';
  };

  const columns = [
    { header: 'Họ và tên', accessor: (row: User) => <span className="font-medium">{row.name}</span> },
    { header: 'Vai trò', accessor: (row: User) => getRoleLabel(row.role) },
    { header: 'Email', accessor: 'email' as keyof User },
    { header: 'Điện thoại', accessor: 'phone' as keyof User },
    { header: 'Trạng thái', accessor: (row: User) => <Badge status={row.status} /> },
    {
      header: 'Thao tác',
      accessor: (row: User) => (
        <div className="flex items-center gap-2">
          {row.role === 'Instructor' && (
            <button title="Xuất lịch dạy" onClick={() => {
              import('../../services/ExportService').then(m => m.ExportService.exportInstructorSchedule(row.id, row.name));
            }} className="text-green-600 hover:text-green-800">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            </button>
          )}
          <button onClick={() => handleEdit(row)} className="text-blue-600 hover:text-blue-800">
            <Edit2 className="h-4 w-4" />
          </button>
          <button onClick={() => handleDelete(row.id)} className="text-red-600 hover:text-red-800">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Quản lý Nhân sự</h2>
        <Button onClick={() => { setEditingUser(undefined); setIsModalOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" /> Thêm mới
        </Button>
      </div>

      <Table data={users} columns={columns} keyExtractor={(row) => row.id} />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? 'Chỉnh sửa nhân sự' : 'Thêm nhân sự mới'}
      >
        <UserForm
          initialData={editingUser}
          onSuccess={() => {
            setIsModalOpen(false);
          }}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};
