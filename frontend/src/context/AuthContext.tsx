import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '@/services/apiClient';

export type UserRole = 'admin' | 'maintenance' | 'viewer';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  assigned_blocks?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  role: UserRole;
  isLoading: boolean;
  switchRole: (newRole: UserRole) => Promise<void>;
  canControlPumps: boolean;
  canEditSettings: boolean;
  canAcknowledgeAlerts: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  role: 'admin',
  isLoading: false,
  switchRole: async () => {},
  canControlPumps: true,
  canEditSettings: true,
  canAcknowledgeAlerts: true,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('admin');
  const [user, setUser] = useState<AuthUser | null>({
    id: 'admin-default',
    username: 'admin',
    email: 'admin@campuswater.edu',
    full_name: 'Dr. Sarah Chen (Administrator)',
    role: 'admin',
    assigned_blocks: 'ALL',
  });
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const switchRole = async (newRole: UserRole) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post(`/auth/switch-demo-role?role=${newRole}`);
      if (response.data?.access_token) {
        setToken(response.data.access_token);
        setUser(response.data.user);
        setRole(newRole);
        // Set default Authorization header
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${response.data.access_token}`;
      }
    } catch (err) {
      console.warn('Could not switch demo role via API, falling back to local state:', err);
      // Fallback local switch
      setRole(newRole);
      if (newRole === 'admin') {
        setUser({
          id: 'admin-local',
          username: 'admin',
          email: 'admin@campuswater.edu',
          full_name: 'Dr. Sarah Chen (Administrator)',
          role: 'admin',
          assigned_blocks: 'ALL',
        });
      } else if (newRole === 'maintenance') {
        setUser({
          id: 'staff-local',
          username: 'staff',
          email: 'staff@campuswater.edu',
          full_name: 'Marcus Vance (Duty Maintenance Engineer)',
          role: 'maintenance',
          assigned_blocks: 'BLK-ACAD-A,BLK-HOSTEL-B,BLK-SCI-LAB',
        });
      } else {
        setUser({
          id: 'viewer-local',
          username: 'viewer',
          email: 'viewer@campuswater.edu',
          full_name: 'Guest Auditor (Read-Only)',
          role: 'viewer',
          assigned_blocks: 'ALL',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch of demo admin token
    switchRole('admin');
  }, []);

  const canControlPumps = role === 'admin' || role === 'maintenance';
  const canEditSettings = role === 'admin';
  const canAcknowledgeAlerts = role === 'admin' || role === 'maintenance';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        isLoading,
        switchRole,
        canControlPumps,
        canEditSettings,
        canAcknowledgeAlerts,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
