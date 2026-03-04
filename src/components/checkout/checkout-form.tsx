
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/use-cart';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '../ui/alert';

function CartSummaryItem({ item }: { item: any }) {
  const image = PlaceHolderImages.find((img) => img.id === item.image);
  return (
    <div className="flex items-center gap-4 py-2">
      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border">
        {image && <Image src={image.imageUrl} alt={item.name} fill className="object-cover" sizes="64px" />}
      </div>
      <div className="flex-1">
        <p className="font-semibold">{item.name}</p>
        <p className="text-sm text-muted-foreground">{item.price} x {item.quantity}</p>
      </div>
      <p className="font-medium">£{(parseFloat(item.price.replace('£', '')) * item.quantity).toFixed(2)}</p>
    </div>
  );
}

export default function CheckoutForm() {
  const { items, subtotal, placeOrder, isLoading: isCartLoading } = useCart();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const router = useRouter();

  const handleConfirmOrder = async () => {
    setIsPlacingOrder(true);
    const orderId = await placeOrder();
    if (orderId) {
      router.push(`/orders/${orderId}`);
    } else {
      setIsPlacingOrder(false);
    }
  };

  if (isCartLoading) {
    return <Skeleton className="h-96 w-full" />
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
                <span>£{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>Free</span>
            </div>
            <Separator />
             <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>£{subtotal.toFixed(2)}</span>
            </div>
          </CardFooter>
        </Card>
      </div>
      <div className="space-y-6 md:sticky top-24">
        <Card>
          <CardHeader>
            <CardTitle>Payment Details</CardTitle>
            <CardDescription>This is a simulated checkout.</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertTitle>This is not a real payment form</AlertTitle>
              <AlertDescription>
                In a real application, a secure payment form (e.g., from Stripe) would be embedded here. For this simulation, you can confirm the order directly.
              </AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter>
             <Button className="w-full" size="lg" onClick={handleConfirmOrder} disabled={isPlacingOrder}>
              {isPlacingOrder ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Placing Order...
                </>
              ) : (
                'Confirm Order (Simulation)'
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
