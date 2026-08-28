import React, { useState } from 'react';
import { useStore } from '../../hooks/useStore';
import type { Room } from '../../types';
import { Table } from '../../components/common/Table';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../components/common/Toast';
import { ProfileService } from '../../services/ProfileService';
import { RoomForm } from './RoomForm';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export const RoomList: React.FC = () => {
  const { rooms, refreshStore } = useStore();
  const { showToast } = useToast();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | undefined>();

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa phòng học này?')) {
      const res = ProfileService.deleteRoom(id);
      if (res.success) {
        showToast('Xóa phòng học thành công', 'success');
        refreshStore();
      } else {
        showToast(res.error || 'Lỗi', 'error');
      }
    }
  };

  const columns = [
    { header: 'Tên phòng', accessor: (row: Room) => <span className="font-medium">{row.name}</span> },
    { header: 'Trạng thái', accessor: (row: Room) => <Badge status={row.status} /> },
    {
      header: 'Thao tác',
      accessor: (row: Room) => (
        <div className="flex items-center gap-2">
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
        <h2 className="text-2xl font-bold text-slate-800">Quản lý Phòng học</h2>
        <Button onClick={() => { setEditingRoom(undefined); setIsModalOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" /> Thêm mới
        </Button>
      </div>

      <Table data={rooms} columns={columns} keyExtractor={(row) => row.id} />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingRoom ? 'Chỉnh sửa phòng học' : 'Thêm phòng học mới'}
      >
        <RoomForm
          initialData={editingRoom}
          onSuccess={() => {
            setIsModalOpen(false);
          }}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};
