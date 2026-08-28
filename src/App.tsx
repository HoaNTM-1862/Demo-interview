import React, { useState } from 'react';
import { StoreProvider } from './context/StoreContext';
import { ToastProvider } from './components/common/Toast';
import { Dashboard } from './features/dashboard/Dashboard';
import { UserList } from './features/users/UserList';
import { RoomList } from './features/rooms/RoomList';
import { CourseList } from './features/courses/CourseList';
import { EnrollmentList } from './features/enrollments/EnrollmentList';
import { LayoutDashboard, Users, Monitor, BookOpen, GraduationCap } from 'lucide-react';

type Tab = 'dashboard' | 'courses' | 'users' | 'rooms' | 'enrollments';

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Tổng quan', icon: <LayoutDashboard className="h-5 w-5" /> },
    { id: 'courses', label: 'Khóa học', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'enrollments', label: 'Ghi danh', icon: <GraduationCap className="h-5 w-5" /> },
    { id: 'users', label: 'Nhân sự', icon: <Users className="h-5 w-5" /> },
    { id: 'rooms', label: 'Phòng học', icon: <Monitor className="h-5 w-5" /> },
  ];

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'courses': return <CourseList />;
      case 'enrollments': return <EnrollmentList />;
      case 'users': return <UserList />;
      case 'rooms': return <RoomList />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Skills Training Center
          </h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 w-full flex-1 flex gap-8">
        <aside className="w-64 shrink-0">
          <nav className="flex flex-col gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <section className="flex-1 min-w-0 bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          {renderTab()}
        </section>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <StoreProvider>
        <AppContent />
      </StoreProvider>
    </ToastProvider>
  );
}
