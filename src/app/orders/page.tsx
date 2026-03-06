
'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase, useCurrency, type WithId } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { type Order } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Ban, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const orderStatusColors: { [key: string]: string } = {
  pending: 'bg-yellow-500',
  processing: 'bg-blue-500',
  shipped: 'bg-indigo-500',
  delivered: 'bg-green-500',
  cancelled: 'bg-red-500',
  returned: 'bg-gray-500',
};

function OrderHistorySkeleton() {
    return (
        <div className="space-y-6">
            {Array.from({ length: 2 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                    <CardHeader className="flex flex-row justify-between items-start">
                        <div className="space-y-2">
                            <div className="h-5 w-48 bg-muted rounded"></div>
                            <div className="h-4 w-32 bg-muted rounded"></div>
                        </div>
                        <div className="h-8 w-24 bg-muted rounded-full"></div>
                    </CardHeader>
                    <CardContent>
                        <div className="h-4 w-full bg-muted rounded"></div>
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                        <div className="h-6 w-28 bg-muted rounded"></div>
                        <div className="h-5 w-20 bg-muted rounded"></div>
                    </CardFooter>
                </Card>
            ))}
        </div>
    )
}

export default function OrderHistoryPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { formatCurrency } = useCurrency();

  const ordersQuery = useMemoFirebase(
    () => (user ? query(collection(firestore, 'users', user.uid, 'orders'), orderBy('orderDate', 'desc')) : null),
    [user, firestore]
  );
  
  const { data: orders, isLoading } = useCollection<WithId<Order>>(ordersQuery);
  
  if (isUserLoading || (user && isLoading)) {
    return (
         <div className="container mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold mb-8">My Orders</h1>
            <OrderHistorySkeleton />
        </div>
    )
  }

  if (!user) {
     return (
      <div className="container mx-auto px-4 py-24 text-center">
        <Ban className="mx-auto h-16 w-16 text-destructive mb-4" />
        <h1 className="text-3xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground mt-2 mb-6">
          You must be logged in to view your order history.
        </p>
        <Button asChild>
            <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>
      
      {orders && orders.length > 0 ? (
        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader className="flex-row justify-between items-start">
                <div>
                  <CardTitle className="!text-lg">Order #{order.id.substring(0, 7)}</CardTitle>
                  <CardDescription>{order.orderDate.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</CardDescription>
                </div>
                <Badge variant="outline" className="capitalize flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${orderStatusColors[order.orderStatus]}`}></span>
                    {order.orderStatus}
                </Badge>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">View details to see items in this order.</p>
              </CardContent>
              <Separator />
              <CardFooter className="py-4 flex justify-between items-center">
                <span className="text-lg font-semibold">Total: {formatCurrency(order.totalAmount)}</span>
                <Button variant="ghost" asChild>
                    <Link href={`/orders/${order.id}`}>View Details <ArrowRight className="ml-2 h-4 w-4"/></Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
          <h2 className="text-2xl font-semibold mb-2">No Orders Found</h2>
          <p className="text-muted-foreground mb-6">You haven't placed any orders yet.</p>
           <Button asChild variant="secondary">
              <Link href="/collections/all">Start Shopping</Link>
            </Button>
        </div>
      )}
    </div>
  );
}
