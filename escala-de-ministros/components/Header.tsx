import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface HeaderProps {
    currentView: 'calendar' | 'users';
    setView: (view: 'calendar' | 'users') => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setView }) => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white dark:bg-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl md:text-2xl font-bold text-blue-600 dark:text-blue-400 shrink-0">
              Escala de Ministros
            </h1>
            {user?.role === UserRole.ADMIN && (
                <nav className="ml-4 md:ml-10 flex items-baseline space-x-2 md:space-x-4">
                    <button
                        onClick={() => setView('calendar')}
                        className={`px-2 py-1 md:px-3 md:py-2 rounded-md text-xs md:text-sm font-medium ${currentView === 'calendar' ? 'bg-blue-100 dark:bg-slate-700 text-blue-700 dark:text-white' : 'text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                    >
                        Calendário
                    </button>
                    <button
                        onClick={() => setView('users')}
                        className={`px-2 py-1 md:px-3 md:py-2 rounded-md text-xs md:text-sm font-medium ${currentView === 'users' ? 'bg-blue-100 dark:bg-slate-700 text-blue-700 dark:text-white' : 'text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                    >
                        Usuários
                    </button>
                </nav>
            )}
          </div>
          <div className="flex items-center">
            <div className="text-right mr-4 hidden sm:block">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{user?.role}</p>
            </div>
            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 sm:py-2 sm:px-4 text-sm rounded-md transition duration-300"
            >
              Sair
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;