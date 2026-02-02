import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

const apiBase = import.meta.env.VITE_API_URL;
if (apiBase) axios.defaults.baseURL = apiBase;

axios.interceptors.request.use((config) => {
  if (config.url?.startsWith('/api') && !config.headers.Authorization) {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      delete axios.defaults.headers.common['Authorization'];
      window.dispatchEvent(new CustomEvent('auth:401'));
    }
    return Promise.reject(err);
  }
);

interface User {
  id: string;
  email: string;
  name: string;
  points: number;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in and fetch fresh user data
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      
      // Fetch fresh user data to get updated role
      axios.get('/api/users/me')
        .then(response => {
          const userData = response.data;
          const updatedUser = {
            id: userData.id,
            email: userData.email,
            name: userData.name,
            points: userData.points,
            role: userData.role || 'user'
          };
          setUser(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
        })
        .catch(() => {
          // If fetch fails, keep stored user
        });
    }
    setLoading(false);
  }, []);

  // When any request returns 401, clear auth state so UI shows logged out
  useEffect(() => {
    const on401 = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('auth:401', on401);
    return () => window.removeEventListener('auth:401', on401);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token: newToken, user: userData } = response.data;
      
      // Ensure role is included
      const userWithRole = {
        ...userData,
        role: userData.role || 'user'
      };
      
      // Save token and user to state and localStorage
      setToken(newToken);
      setUser(userWithRole);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userWithRole));
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const response = await axios.post('/api/auth/register', { name, email, password });
      const { token: newToken, user: userData } = response.data;
      
      // Ensure role is included
      const userWithRole = {
        ...userData,
        role: userData.role || 'user'
      };
      
      // Save token and user
      setToken(newToken);
      setUser(userWithRole);
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userWithRole));
      axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

