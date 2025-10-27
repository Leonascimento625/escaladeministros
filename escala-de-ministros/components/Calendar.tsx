

import React, { useState } from 'react';
// FIX: Consolidated date-fns imports to use named exports from the main package, resolving module errors.
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getDay,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { ptBR } from 'date-fns/locale/pt-BR';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import Modal from './Modal';
import { useNotification } from '../context/NotificationContext';

interface CalendarProps {
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
}

const Calendar: React.FC<CalendarProps> = ({ currentDate, setCurrentDate }) => {
  const { availabilities, addAvailability, validateMonth, releaseMonth, validatedMonths, users } = useStore();
  const { user } = useAuth();
  const { addNotification } = useNotification();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [observation, setObservation] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  
  const monthKey = format(currentDate, 'yyyy-MM');
  const isMonthValidated = validatedMonths[monthKey] || false;

  const start = startOfWeek(startOfMonth(currentDate), { locale: ptBR });
  const end = endOfWeek(endOfMonth(currentDate), { locale: ptBR });
  const days = eachDayOfInterval({ start, end });
  const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  
  const handleDayClick = (day: Date) => {
    if (isMonthValidated && user?.role !== UserRole.ADMIN) {
      return;
    }
   
    if (user?.role === UserRole.MINISTER) {
      const userAvailabilityExists = availabilities.some(
        (a) => isSameDay(parseISO(a.date), day) && a.userId === user?.id
      );
      if (userAvailabilityExists) return;
    }

    setSelectedDate(day);
    setSelectedUserId(user?.id ?? null);
    setObservation('');
    setIsModalOpen(true);
  };

  const handleConfirmAvailability = () => {
    if (selectedDate && user) {
        const targetUserId = user.role === UserRole.ADMIN && selectedUserId ? selectedUserId : user.id;
        const targetUser = users.find(u => u.id === targetUserId);

        if (targetUser) {
            const availabilityExists = availabilities.some(
                a => a.userId === targetUser.id && isSameDay(parseISO(a.date), selectedDate)
            );
            
            if (availabilityExists) {
                addNotification(`${targetUser.name} já possui disponibilidade para este dia.`);
                setIsModalOpen(false);
                return;
            }

            addAvailability({
                date: format(selectedDate, 'yyyy-MM-dd'),
                observation: observation,
            }, targetUser);
        }
        
        setIsModalOpen(false);
        setObservation('');
        setSelectedDate(null);
        setSelectedUserId(null);
    }
  };

  const handleToggleValidation = () => {
    if (isMonthValidated) {
      releaseMonth(monthKey);
    } else {
      validateMonth(monthKey);
    }
  };
  
  const getAvailabilitiesForDay = (day: Date) => {
    return availabilities.filter(a => isSameDay(parseISO(a.date), day));
  }
  
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  }

  const capitalizeFirstLetter = (string: string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  return (
    <>
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <button onClick={handlePrevMonth} className="p-1 sm:p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">&lt;</button>
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <h2 className="text-xl font-bold text-center">
              {capitalizeFirstLetter(format(currentDate, 'MMMM yyyy', { locale: ptBR }))}
            </h2>
            {user?.role === UserRole.ADMIN && (
              <button
                onClick={handleToggleValidation}
                className={`px-4 py-2 text-sm font-medium rounded-md ${isMonthValidated ? 'bg-yellow-500 hover:bg-yellow-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white'}`}
              >
                {isMonthValidated ? 'Liberar' : 'Validar Mês'}
              </button>
            )}
          </div>
          <button onClick={handleNextMonth} className="p-1 sm:p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">&gt;</button>
        </div>
        {isMonthValidated && <div className="text-center bg-yellow-100 dark:bg-yellow-900 border-l-4 border-yellow-500 text-yellow-700 dark:text-yellow-200 p-4 mb-4" role="alert"><p>Este mês está validado. Apenas administradores podem fazer alterações.</p></div>}
        <div className="grid grid-cols-7 gap-1 text-center font-semibold text-slate-500 dark:text-slate-400">
          {weekdays.map(day => <div key={day}>{day}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1 mt-2">
          {days.map(day => {
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isToday = isSameDay(day, new Date());
            const dayAvailabilities = getAvailabilitiesForDay(day);
            const hasAvailability = dayAvailabilities.length > 0;
            const hasUserAvailability = dayAvailabilities.some(a => a.userId === user?.id);

            const dayClasses = `p-1 h-20 sm:h-24 rounded-lg flex flex-col items-center justify-start transition-colors space-y-1 ${
              isCurrentMonth ? 'bg-slate-50 dark:bg-slate-700' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
            } ${hasUserAvailability ? 'bg-green-100 dark:bg-green-900' : hasAvailability ? 'bg-blue-100 dark:bg-blue-900' : ''} ${
              !isMonthValidated || user?.role === UserRole.ADMIN ? 'cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-600' : 'cursor-not-allowed'
            }`;

            return (
              <div key={day.toString()} onClick={() => isCurrentMonth && handleDayClick(day)} className={dayClasses}>
                <span className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full text-sm ${isToday ? 'bg-blue-600 text-white' : ''}`}>
                  {format(day, 'd')}
                </span>
                 {dayAvailabilities.length > 0 && (
                  <div className="flex flex-wrap justify-center items-center gap-1">
                    {dayAvailabilities.slice(0, 2).map(avail => (
                      <div key={avail.id} title={avail.userName} className="w-6 h-6 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-bold border-2 border-white dark:border-slate-800">
                        {getInitials(avail.userName)}
                      </div>
                    ))}
                    {dayAvailabilities.length > 2 && (
                      <div className="w-6 h-6 rounded-full bg-slate-400 text-white text-xs flex items-center justify-center font-bold border-2 border-white dark:border-slate-800">
                        +{dayAvailabilities.length - 2}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Confirmar Disponibilidade">
        <p className="mb-4">Deseja confirmar disponibilidade para o dia {selectedDate && format(selectedDate, 'dd/MM/yyyy')}?</p>
        
        {user?.role === UserRole.ADMIN && (
          <div className="mb-4">
            <label htmlFor="user-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Selecionar Ministro
            </label>
            <select
              id="user-select"
              value={selectedUserId ?? ''}
              onChange={(e) => setSelectedUserId(Number(e.target.value))}
              className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm dark:bg-slate-700"
            >
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
        )}

        <div className="mb-4">
          <label htmlFor="observation" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Observação (opcional)</label>
          <textarea
            id="observation"
            rows={3}
            className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm dark:bg-slate-700"
            value={observation}
            onChange={(e) => setObservation(e.target.value)}
          ></textarea>
        </div>
        <div className="flex justify-end gap-4">
          <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-md bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500">Cancelar</button>
          <button onClick={handleConfirmAvailability} className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700">Confirmar</button>
        </div>
      </Modal>
    </>
  );
};

export default Calendar;