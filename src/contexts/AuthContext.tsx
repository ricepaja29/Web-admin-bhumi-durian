import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';

/* ======================
   TYPES
====================== */
interface User {
  user_id: number;
  username: string;
  email: string;
  role: string;
  alamat?: string;
  nohp?: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

/* ======================
   CONTEXT
====================== */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

/* ======================
   PROVIDER
====================== */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  /* ======================
     RESTORE SESSION (F5)
  ====================== */
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user_id = localStorage.getItem('user_id');

    if (token && user_id) {
      setIsAuthenticated(true);
      setUser({
        user_id: Number(user_id),
        username: localStorage.getItem('username') || '',
        email: localStorage.getItem('email') || '',
        role: localStorage.getItem('role') || '',
      });
    }
  }, []);

  /* ======================
     LOGIN
  ====================== */
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(
        'http://192.168.31.174:9090/api/v1/login',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        }
      );

      if (!response.ok) return false;

      const result = await response.json();

      // ✅ SIMPAN KE LOCAL STORAGE
      localStorage.setItem('token', result.token);
      localStorage.setItem('user_id', result.data.user_id.toString());
      localStorage.setItem('username', result.data.username);
      localStorage.setItem('email', result.data.email);
      localStorage.setItem('role', result.data.role);

      setUser(result.data);
      setIsAuthenticated(true);

      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  /* ======================
     LOGOUT
  ====================== */
  const logout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
