
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/use-cart';
import { useUser, useCurrency } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

// Add PaystackPop to the window interface for TypeScript
declare global {
  interface Window {
    PaystackPop?: {
      setup(options: {
        key: string;
        email: string;
        amount: number;
        ref: string;
        currency: string;
        callback: (response: any) => void;
        onClose: () => void;
      }): {
        openIframe: () => void;
      };
    };
  }
}

export function PaystackButton() {
  const { user } = useUser();
  const { subtotal, placeOrder } = useCart();
  const { currency } = useCurrency();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isScriptLoaded, setScriptLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const scriptId = 'paystack-script';
    // Prevent adding script if it already exists
    if (document.getElementById(scriptId)) {
        setScriptLoaded(true);
        return;
    }
    
    const script = document.createElement('script');
    script.id = scriptId;
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.onload = () => setScriptLoaded(true);
    script.onerror = () => {
        // We can't use the toast hook here directly because of dependency rules
        console.error("Paystack script failed to load.");
        toast({
            title: 'Could not load payment script.',
            description: 'Please check your internet connection and refresh the page.',
            variant: 'destructive',
        });
    };
    document.body.appendChild(script);

    return () => {
      const existingScript = document.getElementById(scriptId);
      if (existingScript && document.body.contains(existingScript)) {
         document.body.removeChild(existingScript);
      }
    };
  }, [toast]);


  const handlePayment = () => {
    if (!user || !user.email) {
      toast({ title: 'Please sign in to complete your purchase.', variant: 'destructive' });
      return;
    }
    if (subtotal <= 0) {
      toast({ title: 'Your cart is empty.', variant: 'destructive' });
      return;
    }
    if (!process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY) {
      console.error('Paystack public key is not set.');
      toast({ title: 'Payment service is not configured.', description: 'Please provide a Paystack public key.', variant: 'destructive' });
      return;
    }
    if (!isScriptLoaded || typeof window === 'undefined' || !window.PaystackPop) {
      toast({ title: 'Payment service is still loading.', description: 'Please wait a moment and try again.', variant: 'destructive' });
      return;
    }

    setIsProcessing(true);

    const paystack = window.PaystackPop.setup({
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
      email: user.email,
      amount: Math.round(subtotal * 100), // Amount in smallest currency unit (kobo/pence/cents)
      ref: `HOG-${Date.now()}`,
      currency: currency, // Pass the detected currency
      callback: async (response: any) => {
        // Payment successful, now attempt to create the order in the database.
        toast({ title: 'Payment successful! Finalizing your order...' });
        
        const orderId = await placeOrder(response.reference);
        
        if (orderId) {
          // Order created successfully
          toast({ title: 'Order placed!', description: 'Redirecting you to your order confirmation.' });
          router.push(`/orders/${orderId}`);
        } else {
          // Order creation failed after payment
          toast({
            variant: 'destructive',
            title: 'Order Creation Failed',
            description: `Your payment was successful, but we couldn't create your order. Please contact support with payment reference: ${response.reference}`,
            duration: 15000 // Keep this toast visible for longer
          });
        }
        setIsProcessing(false);
      },
      onClose: () => {
        // User closed the popup
        toast({ title: 'Payment cancelled.' });
        setIsProcessing(false);
      },
    });

    paystack.openIframe();
  };

  const isDisabled = isProcessing || !isScriptLoaded;

  return (
    <Button onClick={handlePayment} disabled={isDisabled} className="w-full" size="lg">
      {isProcessing ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Processing...
        </>
      ) : (
        !isScriptLoaded ? 'Loading Payment...' : 'Pay with Paystack'
      )}
    </Button>
  );
}
