
import { User, UserRole } from '../types';
import { USERS_TABLE } from './dbSchema';

const STORAGE_KEY = 'uchaguzi_user_session';

export const AuthService = {
  login: async (email: string, password: string): Promise<User> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const user = USERS_TABLE.find(u => u.email === email && u.password === password);
    
    if (user) {
      const sessionUser = { ...user };
      // Don't store password in session
      // @ts-ignore
      delete sessionUser.password; 
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
      return sessionUser as User;
    }
    
    throw new Error('Invalid credentials');
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
  },

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(STORAGE_KEY);
  },
  
  hasRole: (role: UserRole): boolean => {
    const user = AuthService.getCurrentUser();
    return user?.role === role;
  }
};
