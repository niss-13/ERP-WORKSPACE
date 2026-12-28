
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { getCurrentUser, type User } from "../services/auth";

// Defines what information the authentication context will provide
interface AuthContextType {
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

// Creates a central authentication context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetches the logged-in user's details
  const refreshUser = async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch {
      // Clear an invalid or expired token
      localStorage.removeItem("access_token");
      setUser(null);
    }
  };

  // Checks for an existing login when the application starts
  useEffect(() => {
    const checkLogin = async () => {
      const token = localStorage.getItem("access_token");

      if (token) {
        await refreshUser();
      }

      setLoading(false);
    };

    checkLogin();
  }, []);

  // Logs out the current user
  const logout = () => {
    localStorage.removeItem("access_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Allows components to access authentication information
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
