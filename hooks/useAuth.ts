
import { useState, useEffect } from 'react';
import { User, UserRole, AppLanguage } from '../types';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for persisted user on mount
    const stored = localStorage.getItem('revisex_user');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Handle migration if classrooms is missing
        if (!parsed.classrooms) {
            parsed.classrooms = [];
        }
        setUser(parsed);
      } catch (e) {
        console.error("Failed to parse user data");
        localStorage.removeItem('revisex_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = (
      name: string, 
      role: UserRole, 
      language: AppLanguage,
      isGuest: boolean = false
  ) => {
    
    // Generate secure-looking ID based on method
    let id = '';
    let email = '';

    if (isGuest) {
        // Guest ID logic - Persistent for this browser but marked as guest
        id = `guest_${Date.now()}`;
        email = `guest_${id.substring(6)}@local.revisex`;
    } else {
        // Cloud User ID logic (Mocked Google ID)
        // In a real app, this comes from the OAuth provider
        id = name.toLowerCase().replace(/\s/g, '_') + '_' + role + '_auth';
        email = `${name.toLowerCase().replace(/\s/g, '.')}@student.revisex.edu`;
    }

    const newUser: User = {
      id: id,
      name: name,
      role: role,
      language: language,
      email: email, 
      joinedDate: new Date().toISOString(),
      classrooms: []
    };
    
    setUser(newUser);
    localStorage.setItem('revisex_user', JSON.stringify(newUser));
    return newUser;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('revisex_user');
  };

  const updateProfile = (updates: Partial<User>) => {
      if (!user) return;
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('revisex_user', JSON.stringify(updatedUser));
  };

  return { 
    user, 
    login, 
    logout, 
    updateProfile, 
    isLoading 
  };
};
