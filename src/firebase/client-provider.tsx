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
  formatCurrency: (amountNgn: number) => string;
  currency: string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

// Base currency is NGN
const exchangeRates: { [key: string]: number } = {
  NGN: 1,
  USD: 1 / 1450, // Approx 1 USD = 1450 NGN
  GBP: 1 / 1850, // Approx 1 GBP = 1850 NGN
  EUR: 1 / 1580, // Approx 1 EUR = 1580 NGN
  CAD: 1 / 1060, // Approx 1 CAD = 1060 NGN
};

const defaultLocation: LocationData = {
  city: 'Lagos',
  country_name: 'Nigeria',
  country_code: 'NG',
  currency: 'NGN',
};

function CurrencyProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationData | null>(defaultLocation);
  const [isLoading, setIsLoading] = useState(true);
  const [currency, setCurrency] = useState('NGN');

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
          setCurrency('NGN'); // Default to NGN
        }
      } catch (error) {
        console.warn('Could not fetch location for currency conversion, defaulting to NGN. This is expected in some environments and will not affect functionality.', error);
        setLocation(defaultLocation);
        setCurrency('NGN');
      } finally {
        setIsLoading(false);
      }
    };

    fetchLocation();
  }, []);

  const formatCurrency = (amountNgn: number): string => {
    if (amountNgn === 0) {
      return 'Price on inquiry';
    }
    
    const rate = exchangeRates[currency] || exchangeRates['NGN'];
    const convertedAmount = amountNgn * rate;

    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(convertedAmount);
    } catch (e) {
       // Fallback for unknown currency codes to default NGN
       return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amountNgn);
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
