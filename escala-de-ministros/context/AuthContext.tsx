
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { User, UserRole } from '../types';
import { useStore } from './StoreContext';
import { useNotification } from './NotificationContext';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  register: (name: string, email: string, password: string) => { success: boolean; message: string };
  updateCurrentUserPassword: (newPassword: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('escala-user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  
  const { users, addUser, updateUserPassword } = useStore();
  const { addNotification } = useNotification();

  const login = (email: string, password: string): boolean => {
    const foundUser = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('escala-user', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };
  
  const register = (name: string, email: string, password: string) => {
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, message: 'Este e-mail já está em uso.' };
    }

    const role = users.length < 2 ? UserRole.ADMIN : UserRole.MINISTER;
    
    const newUser: User = {
        id: Date.now(),
        name,
        email,
        password,
        role
    };

    addUser(newUser);
    addNotification(`Bem-vindo(a), ${name}! Seu registro foi concluído.`);
    // Removed automatic login after registration
    return { success: true, message: 'Registrado com sucesso!' };
  };

  const updateCurrentUserPassword = (newPassword: string) => {
    if (!user) return;
    updateUserPassword(user.id, newPassword);
    const updatedUser = { ...user, password: newPassword };
    setUser(updatedUser);
    localStorage.setItem('escala-user', JSON.stringify(updatedUser));
    addNotification('Senha atualizada com sucesso!');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('escala-user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, updateCurrentUserPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
