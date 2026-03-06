
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart } from '@/hooks/use-cart';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Skeleton } from '../ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '../ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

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

const ConfirmOrderButton = () => {
    const { placeOrder } = useCart();
    const router = useRouter();
    const { toast } = useToast();
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);

    const handlePlaceOrder = async () => {
        setIsPlacingOrder(true);
        const orderId = await placeOrder();
        if (orderId) {
            router.push(`/orders/${orderId}`);
        }
        // Toast is handled within placeOrder
        setIsPlacingOrder(false);
    };

    return (
        <Button className="w-full" size="lg" onClick={handlePlaceOrder} disabled={isPlacingOrder}>
            {isPlacingOrder && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Order
        </Button>
    )
}


export default function CheckoutForm() {
  const { items, subtotal, isLoading: isCartLoading } = useCart();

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
            <CardTitle>Confirm Purchase</CardTitle>
            <CardDescription>This is a simulated checkout. No payment will be processed.</CardDescription>
          </CardHeader>
          <CardContent>
             <Alert variant="destructive">
                <AlertTitle>Developer Notice</AlertTitle>
                <AlertDescription>
                    The previously added payment library was incompatible with the project's React version. A real payment integration should be implemented here.
                </AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter>
             <ConfirmOrderButton />
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
