
import React, { useState } from 'react';
import Header from './Header';
import Calendar from './Calendar';
import AvailabilityList from './AvailabilityList';
import UserManagement from './UserManagement';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

const Dashboard: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'calendar' | 'users'>('calendar');
  const { user } = useAuth();

  const handleSetView = (newView: 'calendar' | 'users') => {
    if (user?.role === UserRole.ADMIN) {
      setView(newView);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header currentView={view} setView={handleSetView} />
      <main className="flex-grow p-4 sm:p-6 lg:p-8">
        {view === 'calendar' ? (
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Calendar currentDate={currentDate} setCurrentDate={setCurrentDate} />
            </div>
            <div>
              <AvailabilityList currentDate={currentDate} />
            </div>
          </div>
        ) : (
          <UserManagement />
        )}
      </main>
    </div>
  );
};

export default Dashboard;
