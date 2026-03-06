'use client';

import React, { createContext, useContext, useMemo, useState, useEffect, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';

// --- START: Currency Logic ---
interface LocationData {
  city: string;
  country_name: string;
  country_code: string;
  currency: string;
}

interface CurrencyContextType {
  location: LocationData | null;
  isLoading: boolean;
  formatCurrency: (amountGbp: number) => string;
  currency: string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

// Base currency is GBP
const exchangeRates: { [key: string]: number } = {
  GBP: 1,
  USD: 1.27,
  NGN: 1850, // Example Rate
  EUR: 1.18,
  CAD: 1.73
};

const defaultLocation: LocationData = {
  city: 'London',
  country_name: 'United Kingdom',
  country_code: 'GB',
  currency: 'GBP',
};

function CurrencyProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationData | null>(defaultLocation);
  const [isLoading, setIsLoading] = useState(true);
  const [currency, setCurrency] = useState('GBP');

  useEffect(() => {
    const fetchLocation = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('https://ipapi.co/json/');
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        if (data.error) throw new Error(data.reason);
        
        setLocation(data);
        if (data.currency && exchangeRates[data.currency]) {
          setCurrency(data.currency);
        } else {
          setCurrency('GBP');
        }
      } catch (error) {
        console.error('Failed to fetch location, defaulting to GBP:', error);
        setLocation(defaultLocation);
        setCurrency('GBP');
      } finally {
        setIsLoading(false);
      }
    };

    fetchLocation();
  }, []);

  const formatCurrency = (amountGbp: number): string => {
    if (amountGbp === 0) {
      if (currency === 'GBP') return 'Price on inquiry';
    }
    
    const rate = exchangeRates[currency] || 1;
    const convertedAmount = amountGbp * rate;

    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(convertedAmount);
    } catch (e) {
       // Fallback for unknown currency codes to default GBP
       return new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency: 'GBP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amountGbp);
    }
  };

  const value = { location, isLoading, formatCurrency, currency };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
// --- END: Currency Logic ---


interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const firebaseServices = useMemo(() => {
    // Initialize Firebase on the client side, once per component mount.
    return initializeFirebase();
  }, []); // Empty dependency array ensures this runs only once on mount

  return (
     <CurrencyProvider>
        <FirebaseProvider
        firebaseApp={firebaseServices.firebaseApp}
        auth={firebaseServices.auth}
        firestore={firebaseServices.firestore}
        >
        {children}
        </FirebaseProvider>
    </CurrencyProvider>
  );
}
