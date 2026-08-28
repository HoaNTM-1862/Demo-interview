import React from 'react';
import type { CourseStatus, ProfileStatus } from '../../types';

interface BadgeProps {
  status: CourseStatus | ProfileStatus | 'Maintenance';
}

export const Badge: React.FC<BadgeProps> = ({ status }) => {
  const getStyles = () => {
    switch (status) {
      // Course Statuses
      case 'Draft': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Open': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'InProgress': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Completed': return 'bg-green-50 text-green-700 border-green-200';
      case 'Cancelled': return 'bg-red-50 text-red-700 border-red-200';
      
      // Profile / Room Statuses
      case 'Active': return 'bg-green-50 text-green-700 border-green-200';
      case 'Suspended': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Deleted': return 'bg-red-50 text-red-700 border-red-200';
      case 'Maintenance': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getLabel = () => {
    switch (status) {
      case 'Draft': return 'Nháp';
      case 'Open': return 'Đang nhận đăng ký';
      case 'InProgress': return 'Đang diễn ra';
      case 'Completed': return 'Đã kết thúc';
      case 'Cancelled': return 'Đã hủy';
      case 'Active': return 'Đang hoạt động';
      case 'Suspended': return 'Tạm ngưng';
      case 'Deleted': return 'Đã xóa';
      case 'Maintenance': return 'Bảo trì';
      default: return status;
    }
  };

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${getStyles()}`}>
      {getLabel()}
    </span>
  );
};
