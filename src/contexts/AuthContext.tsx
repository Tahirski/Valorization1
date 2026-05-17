import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { UserStorage, StoredUser } from '@/utils/userStorage';

interface User {
  id: string;
  email: string;
  name: string;
  isNewUser: boolean;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
  isNewUser: boolean;
  markUserAsOld: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Check for existing user session on app load
    const storedSession = localStorage.getItem('harvestCycle_session');
    if (storedSession) {
      try {
        const sessionData = JSON.parse(storedSession);
        const storedUser = UserStorage.findUserById(sessionData.userId);
        if (storedUser) {
          setUser({
            id: storedUser.id,
            email: storedUser.email,
            name: storedUser.name,
            isNewUser: sessionData.isNewUser || false,
            createdAt: storedUser.createdAt
          });
        } else {
          // User not found, clear invalid session
          localStorage.removeItem('harvestCycle_session');
        }
      } catch (error) {
        console.error('Error parsing session data:', error);
        localStorage.removeItem('harvestCycle_session');
      }
    }
    setIsInitialized(true);
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const storedUser = UserStorage.verifyUser(email, password);
      
      if (!storedUser) {
        return { success: false, error: 'Invalid email or password' };
      }

      const userData: User = {
        id: storedUser.id,
        email: storedUser.email,
        name: storedUser.name,
        isNewUser: false, // Existing users are not new
        createdAt: storedUser.createdAt
      };

      // Store session
      localStorage.setItem('harvestCycle_session', JSON.stringify({
        userId: userData.id,
        isNewUser: false,
        loginTime: new Date().toISOString()
      }));

      setUser(userData);

      // Initialize user data if not exists
      initializeUserData(userData.id);

      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Login failed. Please try again.' };
    }
  };

  const signup = async (email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const storedUser = UserStorage.createUser(email, name, password);

      const userData: User = {
        id: storedUser.id,
        email: storedUser.email,
        name: storedUser.name,
        isNewUser: true, // New users are marked as new
        createdAt: storedUser.createdAt
      };

      // Store session
      localStorage.setItem('harvestCycle_session', JSON.stringify({
        userId: userData.id,
        isNewUser: true,
        loginTime: new Date().toISOString()
      }));

      setUser(userData);

      // Initialize fresh data for new user
      initializeFreshUserData(userData.id);

      return { success: true };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Signup failed. Please try again.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('harvestCycle_session');
    setUser(null);
  };

  const markUserAsOld = () => {
    if (user) {
      const updatedUser = { ...user, isNewUser: false };
      
      // Update session
      const sessionData = localStorage.getItem('harvestCycle_session');
      if (sessionData) {
        const session = JSON.parse(sessionData);
        session.isNewUser = false;
        localStorage.setItem('harvestCycle_session', JSON.stringify(session));
      }
      
      setUser(updatedUser);
    }
  };

  const initializeUserData = (userId: string) => {
    const existingData = localStorage.getItem(`harvestCycle_data_${userId}`);
    if (!existingData) {
      initializeFreshUserData(userId);
    }
  };

  const initializeFreshUserData = (userId: string) => {
    const freshState = {
      dashboardData: {
        production: [],
        revenue: [],
        wasteBreakdown: [],
        activities: [],
        stats: {
          totalProduction: 0,
          totalRevenue: 0,
          wasteRecycled: 0,
          efficiency: 0
        }
      },
      settings: {
        theme: 'light',
        notifications: true,
        language: 'en'
      },
      onboarding: {
        completed: false,
        currentStep: 0
      }
    };

    localStorage.setItem(`harvestCycle_data_${userId}`, JSON.stringify(freshState));
  };

  const value: AuthContextType = {
    user,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
    isNewUser: user?.isNewUser || false,
    markUserAsOld
  };

  // Don't render children until auth is initialized
  if (!isInitialized) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
