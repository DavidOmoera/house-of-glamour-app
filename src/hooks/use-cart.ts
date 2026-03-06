
'use client';
import { useState, useEffect } from 'react';
import { collection, writeBatch, Timestamp, doc } from 'firebase/firestore';
import { useUser, useFirestore } from '@/firebase';
import { type CartLineItem, type OrderLineItem } from '@/lib/types';
import { useToast } from './use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useCart() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  // Use local state instead of Firestore's useCollection
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isLoading, setIsLoading] = useState(false); // No real loading, but keep for API consistency

  // Effect to clear cart on user logout
  useEffect(() => {
    if (!user) {
      setItems([]);
    }
  }, [user]);

  const addItem = (item: Omit<CartLineItem, 'id'>) => {
    if (!user) {
      toast({ title: 'Please sign in to add items to your cart.', variant: 'destructive' });
      return;
    }

    setItems(currentItems => {
        const existingItemIndex = currentItems.findIndex(i => i.productId === item.productId && i.size === item.size);
        if (existingItemIndex > -1) {
            // Update quantity of existing item
            const newItems = [...currentItems];
            newItems[existingItemIndex].quantity += item.quantity;
            return newItems;
        } else {
            // Add new item
            const newItem: CartLineItem = {
                ...item,
                id: `${item.productId}-${item.size}-${Date.now()}`, // Generate a local unique ID
            };
            return [...currentItems, newItem];
        }
    });

    toast({ title: `${item.name} added to cart.` });
  };

  const updateItemQuantity = (itemId: string, quantity: number) => {
    if (!user) return;
    
    if (quantity <= 0) {
      removeItem(itemId);
    } else {
      setItems(currentItems => 
        currentItems.map(item => 
          item.id === itemId ? { ...item, quantity } : item
        )
      );
    }
  };
  
  const removeItem = (itemId: string) => {
     if (!user) return;
     setItems(currentItems => currentItems.filter(item => item.id !== itemId));
  }

  const subtotal = items?.reduce((acc, item) => {
    const price = parseFloat(item.price.replace('£', ''));
    return acc + price * item.quantity;
  }, 0) ?? 0;
  
  const placeOrder = async (paymentRef?: string): Promise<string | null> => {
    if (!user || !items || items.length === 0) {
      toast({ title: 'Your cart is empty.', variant: 'destructive' });
      return null;
    }

    const ordersRef = collection(firestore, 'users', user.uid, 'orders');
    const newOrderRef = doc(ordersRef);

    const orderData = {
      id: newOrderRef.id,
      userId: user.uid,
      orderDate: Timestamp.now(),
      totalAmount: subtotal,
      shippingAddress: 'TBD', // To be collected at a real checkout
      billingAddress: 'TBD', // To be collected at a real checkout
      paymentStatus: paymentRef ? ('paid' as const) : ('pending' as const),
      orderStatus: 'pending' as const,
      trackingNumber: paymentRef || undefined,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    try {
      const batch = writeBatch(firestore);
      
      // 1. Set the main order document
      batch.set(newOrderRef, orderData);

      // 2. Create line items for the order from local state
      const orderLineItemsRef = collection(newOrderRef, 'lineItems');
      for (const item of items) {
        const lineItemRef = doc(orderLineItemsRef);
        const lineItem: OrderLineItem = {
          id: lineItemRef.id,
          orderId: newOrderRef.id,
          productId: item.productId,
          quantity: item.quantity,
          priceAtPurchase: item.price,
          name: item.name,
          image: item.image,
          size: item.size
        };
        batch.set(lineItemRef, lineItem);
      }
      
      // 3. Commit the batch
      await batch.commit();

      // 4. Clear local cart
      setItems([]);

      toast({
        title: 'Order Placed!',
        description: `Your order #${newOrderRef.id.substring(0, 7)} has been successfully placed.`,
      });
      
      return newOrderRef.id;

    } catch (e: any) {
       console.error("Failed to place order:", e);
       const permissionError = new FirestorePermissionError({
           path: newOrderRef.path,
           operation: 'write',
           requestResourceData: orderData
       });
       errorEmitter.emit('permission-error', permissionError);

       toast({
        title: 'Order Failed',
        description: 'There was an error placing your order. Please try again.',
        variant: 'destructive',
      });
      return null;
    }
  }

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return { items, isLoading, error: null, addItem, updateItemQuantity, removeItem, placeOrder, subtotal, itemCount };
}
