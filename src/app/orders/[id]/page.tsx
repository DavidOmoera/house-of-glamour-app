
'use client';
import { notFound, useParams } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, useCurrency, type WithId } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { type Order, type OrderLineItem } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import Link from 'next/link';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Ban, Box, Truck, CheckCircle } from 'lucide-react';

const orderStatusDetails: { [key: string]: { text: string; icon: React.ElementType, color: string } } = {
  pending: { text: 'Pending', icon: Box, color: 'bg-yellow-500' },
  processing: { text: 'Processing', icon: Box, color: 'bg-blue-500' },
  shipped: { text: 'Shipped', icon: Truck, color: 'bg-indigo-500' },
  delivered: { text: 'Delivered', icon: CheckCircle, color: 'bg-green-500' },
  cancelled: { text: 'Cancelled', icon: Ban, color: 'bg-red-500' },
  returned: { text: 'Returned', icon: Ban, color: 'bg-gray-500' },
};

function OrderLineItemCard({ item }: { item: WithId<OrderLineItem> }) {
  const image = PlaceHolderImages.find((img) => img.id === item.image);
  const { formatCurrency } = useCurrency();

  return (
    <div className="flex items-center gap-4 py-2">
      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border">
        {image && <Image src={image.imageUrl} alt={item.name} fill className="object-cover" sizes="64px" />}
      </div>
      <div className="flex-1">
        <Link href={`/products/${item.productId}`} className="font-semibold hover:underline">
          {item.name}
        </Link>
        <p className="text-sm text-muted-foreground">{formatCurrency(item.priceAtPurchase)} x {item.quantity}</p>
      </div>
      <p className="font-medium">{formatCurrency(item.priceAtPurchase * item.quantity)}</p>
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useUser();
  const firestore = useFirestore();
  const { formatCurrency } = useCurrency();

  const orderRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid, 'orders', id) : null),
    [firestore, user, id]
  );
  const { data: order, isLoading: isOrderLoading } = useDoc<WithId<Order>>(orderRef);
  
  const lineItemsRef = useMemoFirebase(
      () => (order ? collection(orderRef!, 'lineItems') : null),
      [order, orderRef]
  );
  const { data: lineItems, isLoading: areItemsLoading } = useCollection<OrderLineItem>(lineItemsRef);


  if (isOrderLoading || areItemsLoading) {
    return (
        <div className="container mx-auto max-w-4xl px-4 py-12">
            <Skeleton className="h-10 w-3/4 mb-2" />
            <Skeleton className="h-5 w-1/2 mb-8" />
            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-4">
                    <Skeleton className="h-40 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
                <div className="space-y-4">
                    <Skeleton className="h-32 w-full" />
                </div>
            </div>
        </div>
    );
  }

  if (!order) {
    notFound();
  }

  const status = orderStatusDetails[order.orderStatus];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Order #{order.id.substring(0, 7)}</h1>
        <p className="text-muted-foreground">
            Placed on {order.orderDate.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-2">
           <Card>
                <CardHeader>
                    <CardTitle>Order Items</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {lineItems?.map(item => <OrderLineItemCard key={item.id} item={item} />)}
                    </div>
                </CardContent>
           </Card>
        </div>
        <div className="space-y-6 md:sticky top-24">
            <Card>
                <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                 <CardContent className="space-y-4">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>{formatCurrency(order.totalAmount)}</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Shipping</span>
                        <span>Free</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span>{formatCurrency(order.totalAmount)}</span>
                    </div>
                 </CardContent>
            </Card>
             <Alert>
                <status.icon className="h-4 w-4" />
                <AlertTitle className="flex items-center gap-2">
                    <span>Status: {status.text}</span>
                    <span className={`h-2 w-2 rounded-full ${status.color}`}></span>
                </AlertTitle>
                <AlertDescription>
                    Your order is currently {order.orderStatus}.
                </AlertDescription>
            </Alert>
        </div>
      </div>
    </div>
  );
}
