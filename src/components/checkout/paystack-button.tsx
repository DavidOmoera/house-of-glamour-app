
'use client';

import { useState } from 'react';
import { useCart } from '@/hooks/use-cart';
import { useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Address } from '@/lib/types';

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

// Singleton promise to ensure the script is loaded only once.
let scriptPromise: Promise<void> | null = null;

const loadPaystackScript = () => {
  if (!scriptPromise) {
      scriptPromise = new Promise<void>((resolve, reject) => {
      const scriptId = 'paystack-script';
      
      const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;
      if (existingScript) {
        // If script tag exists, check if PaystackPop is available
        const checkPaystack = () => {
            if (window.PaystackPop) {
                resolve();
            } else {
                // Not available yet, check again shortly.
                setTimeout(checkPaystack, 100);
            }
        };
        checkPaystack();
        return;
      }

      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.async = true;
      script.onload = () => {
        console.log('Paystack script loaded.');
        resolve();
      };
      script.onerror = (e) => {
        console.error('Paystack script failed to load.', e);
        scriptPromise = null; // Reset promise on error to allow retry
        reject(new Error('Paystack script failed to load.'));
      };
      document.body.appendChild(script);
    });
  }
  return scriptPromise;
};


export function PaystackButton({ shippingDetails, disabled }: { shippingDetails: Address, disabled: boolean }) {
  const { user } = useUser();
  const { subtotal, placeOrder } = useCart();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePaymentSuccess = async (response: any) => {
    console.log('Paystack payment successful:', response);
    toast({ title: 'Payment successful! Finalizing your order...' });
    
    const orderId = await placeOrder(shippingDetails, response.reference);
    
    if (orderId) {
        toast({ title: 'Order placed!', description: 'Redirecting you to your order confirmation.' });
        // placeOrder handles redirection
    } else {
        toast({
            variant: 'destructive',
            title: 'Order Creation Failed',
            description: `Your payment was successful, but we couldn't create your order. Please contact support with payment reference: ${response.reference}`,
            duration: 15000
        });
    }
  };

  const handlePayment = async () => {
    setIsProcessing(true);

    if (!user || !user.email) {
      toast({ title: 'Please sign in to complete your purchase.', variant: 'destructive' });
      setIsProcessing(false);
      return;
    }
    if (subtotal <= 0) {
      toast({ title: 'Your cart is empty.', variant: 'destructive' });
      setIsProcessing(false);
      return;
    }
    const paystackKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
    if (!paystackKey) {
      console.error('Paystack public key is not set in environment variables.');
      toast({ title: 'Payment service is not configured.', description: 'The site administrator needs to provide a Paystack public key.', variant: 'destructive' });
      setIsProcessing(false);
      return;
    }
    
    try {
      await loadPaystackScript();

      if (typeof window === 'undefined' || !window.PaystackPop) {
          console.error('PaystackPop is not available on window after attempting to load script.');
          throw new Error('Could not initiate the payment window. Please refresh and try again.');
      }
        
      const paystack = window.PaystackPop.setup({
          key: paystackKey,
          email: user.email,
          amount: Math.round(subtotal * 100), // Amount is in kobo
          ref: `HOG-${Date.now()}`,
          currency: 'NGN', // Always use NGN for transactions
          callback: (response: any) => {
              handlePaymentSuccess(response);
          },
          onClose: () => {
              console.log('Paystack popup closed by user.');
              toast({ title: 'Payment cancelled.' });
              setIsProcessing(false);
          },
      });

      paystack.openIframe();
    } catch (e: any) {
        console.error('An error occurred during Paystack setup or openIframe:', e);
        toast({ title: e.message || 'Payment Error', description: 'Please check your connection and try again.', variant: 'destructive' });
        setIsProcessing(false);
    }
  };

  return (
    <Button onClick={handlePayment} disabled={isProcessing || disabled} className="w-full" size="lg">
      {isProcessing ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Processing...
        </>
      ) : (
        'Pay with Paystack'
      )}
    </Button>
  );
}
