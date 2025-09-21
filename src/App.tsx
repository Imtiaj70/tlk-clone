import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthContainer from './components/Auth/AuthContainer';
import MainLayout from './components/Layout/MainLayout';

const AppContent: React.FC = () => {
  const { currentUser } = useAuth();

  return currentUser ? <MainLayout /> : <AuthContainer />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;

