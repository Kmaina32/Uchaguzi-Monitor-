
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { PublicDashboard } from './components/PublicDashboard';
import { ObserverPortal } from './components/ObserverPortal';
import { AdminPanel } from './components/AdminPanel';
import { Login } from './components/Login';
import { UserRole, User } from './types';
import { AuthService } from './services/authService';

function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>(UserRole.PUBLIC);
  const [user, setUser] = useState<User | null>(AuthService.getCurrentUser());
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Check auth on mount
  useEffect(() => {
    const storedUser = AuthService.getCurrentUser();
    setUser(storedUser);
  }, []);

  const handleRoleChange = (role: UserRole) => {
    // If switching to public, always allow
    if (role === UserRole.PUBLIC) {
        setCurrentRole(role);
        setIsLoggingIn(false);
        return;
    }

    // If protected role, check if user is authenticated and has permission
    if (user) {
        if (role === UserRole.ADMIN && user.role !== UserRole.ADMIN) {
             alert("Access Denied: You do not have Admin privileges.");
             return;
        }
        setCurrentRole(role);
        setIsLoggingIn(false);
    } else {
        // Not logged in, show login screen for the target role
        setIsLoggingIn(true);
        setCurrentRole(role); // This tracks what they *want* to see
    }
  };

  const handleLoginSuccess = () => {
      const u = AuthService.getCurrentUser();
      setUser(u);
      setIsLoggingIn(false);
  };

  const handleLogout = () => {
      AuthService.logout();
      setUser(null);
      setCurrentRole(UserRole.PUBLIC);
  };

  const renderContent = () => {
    if (isLoggingIn && !user) {
        return (
            <Login 
                targetRole={currentRole} 
                onLoginSuccess={handleLoginSuccess}
                onCancel={() => {
                    setIsLoggingIn(false); 
                    setCurrentRole(UserRole.PUBLIC);
                }} 
            />
        );
    }

    switch (currentRole) {
      case UserRole.PUBLIC:
        return <PublicDashboard />;
      case UserRole.OBSERVER:
        return user ? <ObserverPortal /> : null;
      case UserRole.ADMIN:
        return user ? <AdminPanel /> : null;
      default:
        return <PublicDashboard />;
    }
  };

  return (
    <Layout 
        currentRole={currentRole} 
        onRoleChange={handleRoleChange} 
        user={user} 
        onLogout={handleLogout}
    >
      {renderContent()}
    </Layout>
  );
}

export default App;
