'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/hooks/use-cart';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '../ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { PaystackButton } from './paystack-button';
import { ShoppingCart } from 'lucide-react';
import { Button } from '../ui/button';
import { useCurrency } from '@/firebase';
import type { CartLineItem } from '@/lib/types';
import { useState, useEffect } from 'react';


function CartSummaryItem({ item }: { item: CartLineItem }) {
  const { formatCurrency } = useCurrency();
  const image = PlaceHolderImages.find((img) => img.id === item.image);
  return (
    <div className="flex items-center gap-4 py-2">
      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border">
        {image && <Image src={image.imageUrl} alt={item.name} fill className="object-cover" sizes="64px" />}
      </div>
      <div className="flex-1">
        <p className="font-semibold">{item.name}</p>
        <p className="text-sm text-muted-foreground">{formatCurrency(item.price)} x {item.quantity}</p>
      </div>
      <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
    </div>
  );
}


export default function CheckoutForm() {
  const { items, subtotal, isLoading: isCartLoading } = useCart();
  const { formatCurrency } = useCurrency();
  const [isKeyMissing, setIsKeyMissing] = useState(true);

  useEffect(() => {
    // This check only runs on the client-side
    setIsKeyMissing(!process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY);
  }, []);

  if (isCartLoading) {
    return <Skeleton className="h-96 w-full" />
  }

  if (subtotal <= 0 && !isCartLoading) {
    return (
       <div className="text-center py-16 border-2 border-dashed rounded-lg col-span-full">
         <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
         <h2 className="text-2xl font-semibold mb-2">Your Cart is Empty</h2>
         <p className="text-muted-foreground mb-6">Add items to your cart to proceed to checkout.</p>
          <Button asChild variant="secondary">
             <Link href="/collections/all">Start Shopping</Link>
           </Button>
       </div>
    )
 }

  return (
    <div className="grid md:grid-cols-2 gap-12 items-start">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
            <CardDescription>Review the items in your cart.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {items?.map(item => <CartSummaryItem key={item.id} item={item} />)}
            </div>
          </CardContent>
          <Separator />
          <CardFooter className="flex flex-col items-stretch gap-2 py-4">
            <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>Free</span>
            </div>
            <Separator />
             <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatCurrency(subtotal)}</span>
            </div>
          </CardFooter>
        </Card>
      </div>
      <div className="space-y-6 md:sticky top-24">
        <Card>
          <CardHeader>
            <CardTitle>Complete Your Purchase</CardTitle>
            <CardDescription>Click the button below to securely pay with Paystack.</CardDescription>
          </CardHeader>
          <CardContent>
             {isKeyMissing && (
                <Alert variant="default" className="border-secondary/50">
                    <AlertTitle>Action Required</AlertTitle>
                    <AlertDescription>
                        To enable payments, you must add your Paystack Public Key to the <code>.env</code> file in your project.
                    </AlertDescription>
                </Alert>
             )}
          </CardContent>
          <CardFooter>
             <PaystackButton />
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
