import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { NotificationProvider } from './context/NotificationContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import NotificationContainer from './components/NotificationContainer';
import ForcePasswordChange from './components/ForcePasswordChange';

const AppContent: React.FC = () => {
  const { user } = useAuth();

  if (user && user.password === '1234') {
    return (
      <>
        <ForcePasswordChange />
        <NotificationContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen">
      {user ? <Dashboard /> : <Login />}
      <NotificationContainer />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <NotificationProvider>
      <StoreProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </StoreProvider>
    </NotificationProvider>
  );
};

export default App;
