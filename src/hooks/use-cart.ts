'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, doc, writeBatch, Timestamp } from 'firebase/firestore';
import { type CartLineItem, type OrderLineItem } from '@/lib/types';
import { useToast } from './use-toast';

// Helper function to get cart from localStorage
const getLocalCart = (): CartLineItem[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const localData = window.localStorage.getItem('hog-cart');
    return localData ? JSON.parse(localData) : [];
  } catch (error) {
    console.error("Failed to parse cart from localStorage", error);
    return [];
  }
};

// Helper function to set cart in localStorage
const setLocalCart = (items: CartLineItem[]) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem('hog-cart', JSON.stringify(items));
  } catch (error) {
    console.error("Failed to save cart to localStorage", error);
  }
};


export function useCart() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load cart from localStorage on initial mount
  useEffect(() => {
    setItems(getLocalCart());
    setIsLoading(false);
  }, []);

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    // Only run on client-side after initial load
    if(!isLoading) {
      setLocalCart(items);
    }
  }, [items, isLoading]);
  
  const addItem = useCallback((item: Omit<CartLineItem, 'id'>) => {
    setItems(prevItems => {
        const existingItem = prevItems.find(i => i.productId === item.productId && i.size === item.size);
        if (existingItem) {
            return prevItems.map(i => 
                i.productId === item.productId && i.size === item.size
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            );
        }
        // Create a unique-enough ID for the local cart item
        const newId = `${item.productId}-${item.size}-${Date.now()}`;
        return [...prevItems, { ...item, id: newId }];
    });
    toast({ title: `${item.name} added to cart.` });
  }, [toast]);

  const updateItemQuantity = useCallback((itemId: string, quantity: number) => {
    setItems(prevItems => {
        if (quantity <= 0) {
            return prevItems.filter(i => i.id !== itemId);
        }
        return prevItems.map(i => i.id === itemId ? { ...i, quantity } : i);
    });
  }, []);
  
  const removeItem = useCallback((itemId: string) => {
    setItems(prevItems => prevItems.filter(i => i.id !== itemId));
  }, []);

  const subtotal = items.reduce((acc, item) => {
    const price = parseFloat(item.price.replace('£', ''));
    return acc + price * item.quantity;
  }, 0);
  
  const placeOrder = async (paymentRef?: string): Promise<string | null> => {
    if (!user) {
      toast({ title: 'Please sign in to place an order.', variant: 'destructive' });
      router.push('/login');
      return null;
    }
    if (items.length === 0) {
      toast({ title: 'Your cart is empty.', variant: 'destructive' });
      return null;
    }

    const newOrderRef = doc(collection(firestore, 'users', user.uid, 'orders'));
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
      
      batch.set(newOrderRef, orderData);

      const orderLineItemsRef = collection(newOrderRef, 'lineItems');
      for (const item of items) {
        const lineItemRef = doc(orderLineItemsRef);
        const lineItemData: Omit<OrderLineItem, 'id'> = {
          orderId: newOrderRef.id,
          productId: item.productId,
          quantity: item.quantity,
          priceAtPurchase: item.price,
          name: item.name,
          image: item.image,
          size: item.size
        };
        batch.set(lineItemRef, {id: lineItemRef.id, ...lineItemData});
      }
      
      await batch.commit();
      
      // Clear the local cart after successful order creation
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
        description: 'There was an error placing your order. This could be due to security rules. Please try again.',
        variant: 'destructive',
      });
      return null;
    }
  }

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return { items, isLoading, error: null, addItem, updateItemQuantity, removeItem, placeOrder, subtotal, itemCount };
}
