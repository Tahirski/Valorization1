import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface DashboardData {
  production: any[];
  revenue: any[];
  wasteBreakdown: any[];
  activities: any[];
  stats: {
    totalProduction: number;
    totalRevenue: number;
    wasteRecycled: number;
    efficiency: number;
  };
}

interface UserSettings {
  theme: 'light' | 'dark';
  notifications: boolean;
  language: string;
}

interface UserData {
  dashboardData: DashboardData;
  settings: UserSettings;
  onboarding: {
    completed: boolean;
    currentStep: number;
  };
}

const getDefaultUserData = (): UserData => ({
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
});

export const useUserData = () => {
  const { user, isNewUser, markUserAsOld } = useAuth();
  const [userData, setUserData] = useState<UserData>(getDefaultUserData());

  useEffect(() => {
    if (user) {
      const storedData = localStorage.getItem(`harvestCycle_data_${user.id}`);
      if (storedData) {
        try {
          const parsedData = JSON.parse(storedData);
          setUserData(parsedData);
        } catch (error) {
          console.error('Error parsing user data:', error);
          setUserData(getDefaultUserData());
        }
      } else {
        // Fresh user data is already initialized in AuthContext
        setUserData(getDefaultUserData());
      }

      // If this is a new user, mark them as old after first data load
      if (isNewUser) {
        markUserAsOld();
      }
    }
  }, [user, isNewUser, markUserAsOld]);

  const updateUserData = (newData: Partial<UserData>) => {
    if (!user) return;

    const updatedData = { ...userData, ...newData };
    setUserData(updatedData);
    localStorage.setItem(`harvestCycle_data_${user.id}`, JSON.stringify(updatedData));
  };

  const resetUserData = () => {
    if (!user) return;

    const freshData = getDefaultUserData();
    setUserData(freshData);
    localStorage.setItem(`harvestCycle_data_${user.id}`, JSON.stringify(freshData));
  };

  return {
    userData,
    updateUserData,
    resetUserData,
    isNewUser
  };
};
