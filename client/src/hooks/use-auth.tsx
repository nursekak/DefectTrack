import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { apiRequest } from "@/lib/queryClient";

interface User {
  id: string;
  username: string;
  fullName: string;
  role: 'admin' | 'manager' | 'engineer' | 'observer';
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  setupRequired: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, fullName: string, role?: string) => Promise<void>;
  setup: (username: string, password: string, fullName: string) => Promise<void>;
  logout: () => Promise<void>;
  checkSetupRequired: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);

  useEffect(() => {
    checkSetupRequired();
  }, []);

  const checkSetupRequired = async () => {
    try {
      const response = await fetch("/api/auth/setup-required");
      if (response.ok) {
        const data = await response.json();
        setSetupRequired(data.setupRequired);
        
        // Если настройка не требуется, проверяем аутентификацию
        if (!data.setupRequired) {
          await checkAuth();
        }
      }
    } catch (error) {
      console.error("Setup check failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkAuth = async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        setUser(data);
      }
    } catch (error) {
      console.error("Auth check failed:", error);
    }
  };

  const login = async (username: string, password: string) => {
    const response = await apiRequest("POST", "/api/auth/login", { username, password });
    const data = await response.json();
    setUser(data.user);
  };

  const register = async (username: string, password: string, fullName: string, role: string = 'engineer') => {
    const response = await apiRequest("POST", "/api/auth/register", { 
      username, 
      password, 
      fullName, 
      role 
    });
    const data = await response.json();
    // После регистрации автоматически входим в систему
    await login(username, password);
  };

  const setup = async (username: string, password: string, fullName: string) => {
    const response = await apiRequest("POST", "/api/auth/setup", { 
      username, 
      password, 
      fullName 
    });
    const data = await response.json();
    setUser(data.user);
    setSetupRequired(false);
  };

  const logout = async () => {
    await apiRequest("POST", "/api/auth/logout");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      setupRequired, 
      login, 
      register, 
      setup, 
      logout, 
      checkSetupRequired 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
