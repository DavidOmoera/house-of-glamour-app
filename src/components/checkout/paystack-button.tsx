'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/use-cart';
import { useUser } from '@/firebase';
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
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isScriptLoaded, setScriptLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const scriptId = 'paystack-script';
    if (document.getElementById(scriptId)) {
        setScriptLoaded(true);
        return;
    }
    
    const script = document.createElement('script');
    script.id = scriptId;
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.onload = () => {
        console.log('Paystack script loaded.');
        setScriptLoaded(true);
    };
    script.onerror = () => {
        console.error('Paystack script failed to load.');
        toast({
            title: 'Could not load payment script.',
            description: 'Please check your internet connection and refresh the page.',
            variant: 'destructive',
        });
    };
    document.body.appendChild(script);

    // No cleanup function to avoid removing the script during navigation
  }, [toast]);


  const handlePayment = () => {
    console.log('handlePayment called.');
    if (!user || !user.email) {
      toast({ title: 'Please sign in to complete your purchase.', variant: 'destructive' });
      return;
    }
    if (subtotal <= 0) {
      toast({ title: 'Your cart is empty.', variant: 'destructive' });
      return;
    }
    const paystackKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
    if (!paystackKey) {
      console.error('Paystack public key is not set in environment variables.');
      toast({ title: 'Payment service is not configured.', description: 'The site administrator needs to provide a Paystack public key.', variant: 'destructive' });
      return;
    }
    if (!isScriptLoaded || typeof window === 'undefined' || !window.PaystackPop) {
      console.warn('handlePayment called, but Paystack script is not ready.');
      toast({ title: 'Payment service is still loading.', description: 'Please wait a moment and try again.', variant: 'destructive' });
      return;
    }

    console.log('Setting isProcessing to true.');
    setIsProcessing(true);

    try {
        console.log('Calling PaystackPop.setup...');
        const paystack = window.PaystackPop.setup({
            key: paystackKey,
            email: user.email,
            amount: Math.round(subtotal * 100), // Amount is in kobo
            ref: `HOG-${Date.now()}`,
            currency: 'NGN', // --- FIX: Hardcode to NGN ---
            callback: async (response: any) => {
                console.log('Paystack payment successful:', response);
                toast({ title: 'Payment successful! Finalizing your order...' });
                
                const orderId = await placeOrder(response.reference);
                
                if (orderId) {
                    toast({ title: 'Order placed!', description: 'Redirecting you to your order confirmation.' });
                    // No need to push, placeOrder handles redirection
                } else {
                    toast({
                        variant: 'destructive',
                        title: 'Order Creation Failed',
                        description: `Your payment was successful, but we couldn't create your order. Please contact support with payment reference: ${response.reference}`,
                        duration: 15000
                    });
                }
                setIsProcessing(false);
            },
            onClose: () => {
                console.log('Paystack popup closed by user.');
                toast({ title: 'Payment cancelled.' });
                setIsProcessing(false);
            },
        });

        console.log('Calling paystack.openIframe()...');
        paystack.openIframe();
    } catch (e) {
        console.error('An error occurred during Paystack setup or openIframe:', e);
        toast({ title: 'Payment Error', description: 'Could not initiate the payment window. Please try again.', variant: 'destructive' });
        setIsProcessing(false);
    }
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
