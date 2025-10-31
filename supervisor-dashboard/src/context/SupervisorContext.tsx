'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface Supervisor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: string;
}

interface SupervisorContextType {
  currentSupervisor: Supervisor | null;
  setCurrentSupervisor: (supervisor: Supervisor | null) => void;
  isLoading: boolean;
}

const SupervisorContext = createContext<SupervisorContextType | undefined>(undefined);

export function SupervisorProvider({ children }: { children: React.ReactNode }) {
  const [currentSupervisor, setCurrentSupervisor] = useState<Supervisor | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get supervisor info from localStorage or API
    const getSupervisorInfo = async () => {
      try {
        const token = localStorage.getItem('authToken');
        console.log('SupervisorContext: Token found:', !!token);
        
        if (token) {
          // Try to get supervisor info from the token or make an API call
          // For now, we'll extract from the login response stored in localStorage
          const supervisorData = localStorage.getItem('supervisorData');
          console.log('SupervisorContext: Supervisor data from localStorage:', supervisorData);
          
          if (supervisorData) {
            const supervisor = JSON.parse(supervisorData);
            console.log('SupervisorContext: Parsed supervisor:', supervisor);
            setCurrentSupervisor(supervisor);
          } else {
            console.log('SupervisorContext: No supervisor data found in localStorage');
          }
        } else {
          console.log('SupervisorContext: No token found');
        }
      } catch (error) {
        console.error('Error getting supervisor info:', error);
      } finally {
        setIsLoading(false);
      }
    };

    getSupervisorInfo();
    
    // Listen for storage changes to update supervisor data
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'supervisorData' && e.newValue) {
        try {
          const supervisor = JSON.parse(e.newValue);
          console.log('SupervisorContext: Storage change detected, updating supervisor:', supervisor);
          setCurrentSupervisor(supervisor);
        } catch (error) {
          console.error('Error parsing supervisor data from storage change:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return (
    <SupervisorContext.Provider value={{
      currentSupervisor,
      setCurrentSupervisor,
      isLoading
    }}>
      {children}
    </SupervisorContext.Provider>
  );
}

export function useSupervisor() {
  const context = useContext(SupervisorContext);
  if (context === undefined) {
    throw new Error('useSupervisor must be used within a SupervisorProvider');
  }
  return context;
}
