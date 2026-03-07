
'use client';

import { useState } from 'react';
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
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handlePayment = async () => {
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
    if (typeof window === 'undefined' || !window.PaystackPop) {
      toast({ title: 'Payment service could not be loaded.', description: 'Please refresh the page and try again.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);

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
        setIsLoading(false);
      },
      onClose: () => {
        // User closed the popup
        toast({ title: 'Payment cancelled.' });
        setIsLoading(false);
      },
    });

    paystack.openIframe();
  };

  return (
    <Button onClick={handlePayment} disabled={isLoading} className="w-full" size="lg">
      {isLoading ? (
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
