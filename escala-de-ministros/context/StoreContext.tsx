import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Availability, ValidatedMonths, User, MinisterialFunction, UserRole } from '../types';
import { useNotification } from './NotificationContext';

interface StoreContextType {
  availabilities: Availability[];
  addAvailability: (data: { date: string, observation?: string }, user: User) => void;
  deleteAvailability: (id: string) => void;
  assignFunction: (id: string, func: MinisterialFunction) => void;
  validatedMonths: ValidatedMonths;
  validateMonth: (month: string) => void;
  releaseMonth: (month: string) => void;
  users: User[];
  addUser: (user: User) => void;
  updateUserRole: (userId: number, role: UserRole) => void;
  updateUserPassword: (userId: number, newPassword: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { addNotification } = useNotification();

  const [availabilities, setAvailabilities] = useState<Availability[]>(() => {
    const saved = localStorage.getItem('escala-availabilities');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [validatedMonths, setValidatedMonths] = useState<ValidatedMonths>(() => {
    const saved = localStorage.getItem('escala-validatedMonths');
    return saved ? JSON.parse(saved) : {};
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('escala-users');
    // Passwords are kept for login functionality in this demo app.
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('escala-availabilities', JSON.stringify(availabilities));
  }, [availabilities]);

  useEffect(() => {
    localStorage.setItem('escala-validatedMonths', JSON.stringify(validatedMonths));
  }, [validatedMonths]);

   useEffect(() => {
    localStorage.setItem('escala-users', JSON.stringify(users));
  }, [users]);

  const addAvailability = (data: { date: string, observation?: string }, user: User) => {
    if (!user) return;
    const newAvailability: Availability = {
      id: `${user.id}-${data.date}`,
      userId: user.id,
      userName: user.name,
      date: data.date,
      observation: data.observation,
    };
    setAvailabilities(prev => [...prev.filter(a => a.id !== newAvailability.id), newAvailability]);
    addNotification(`Disponibilidade para ${data.date} confirmada.`);
    if (user.role !== UserRole.ADMIN) {
        addNotification(`Admins notificados sobre sua nova disponibilidade.`);
    }
  };

  const deleteAvailability = (id: string) => {
    setAvailabilities(prev => prev.filter(a => a.id !== id));
    addNotification('Disponibilidade removida.');
  };

  const assignFunction = (id: string, func: MinisterialFunction) => {
    setAvailabilities(prev => prev.map(a => a.id === id ? { ...a, assignedFunction: func } : a));
    const availability = availabilities.find(a => a.id === id);
    if (availability) {
        addNotification(`Função designada para ${availability.userName}.`);
    }
  };

  const validateMonth = (month: string) => {
    setValidatedMonths(prev => ({ ...prev, [month]: true }));
    addNotification(`Mês ${month} validado. Edições bloqueadas para ministros.`);
  };

  const releaseMonth = (month: string) => {
    setValidatedMonths(prev => ({ ...prev, [month]: false }));
    addNotification(`Mês ${month} liberado. Edições permitidas para ministros.`);
  };
  
  const addUser = (user: User) => {
      setUsers(prev => [...prev, user]);
  }

  const updateUserRole = (userId: number, role: UserRole) => {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
      const targetUser = users.find(u => u.id === userId);
      if(targetUser){
          addNotification(`${targetUser.name} agora é ${role}.`);
      }
  };

  const updateUserPassword = (userId: number, newPassword: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, password: newPassword } : u));
  };

  return (
    <StoreContext.Provider value={{ availabilities, addAvailability, deleteAvailability, assignFunction, validatedMonths, validateMonth, releaseMonth, users, addUser, updateUserRole, updateUserPassword }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
