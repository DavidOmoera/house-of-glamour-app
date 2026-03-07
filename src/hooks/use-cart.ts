
'use client';
import React, { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, doc, writeBatch, Timestamp } from 'firebase/firestore';
import { type CartLineItem, type OrderLineItem, type Address } from '@/lib/types';
import { useToast } from './use-toast';

const CART_STORAGE_KEY = 'hog-cart';

// 1. Define the Context Type
interface CartContextType {
  items: CartLineItem[];
  isLoading: boolean;
  error: Error | null;
  addItem: (itemData: Omit<CartLineItem, 'id' | 'quantity'> & { quantity: number }) => void;
  updateItemQuantity: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  placeOrder: (shippingDetails: Address, paymentRef?: string) => Promise<string | null>;
  subtotal: number;
  itemCount: number;
}

// 2. Create the Context
const CartContext = createContext<CartContextType | undefined>(undefined);

// 3. Create the Provider Component
export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  const [items, setItems] = useState<CartLineItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Load cart from localStorage on initial client-side render
  useEffect(() => {
    try {
      const storedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (storedCart) {
        setItems(JSON.parse(storedCart));
      }
    } catch (e) {
      console.error('Failed to load cart from local storage', e);
      setError(e instanceof Error ? e : new Error('Failed to load cart'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch (e) {
        console.error('Failed to save cart to local storage', e);
      }
    }
  }, [items, isLoading]);

  const removeItem = useCallback((itemId: string) => {
    setItems(currentItems => currentItems.filter(item => item.id !== itemId));
  }, []);

  const updateItemQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    setItems(currentItems => 
        currentItems.map(item => 
            item.id === itemId ? { ...item, quantity } : item
        )
    );
  }, [removeItem]);

  const addItem = useCallback((itemData: Omit<CartLineItem, 'id' | 'quantity'> & { quantity: number }) => {
    const existingItemIndex = items.findIndex(
        (item) => item.productId === itemData.productId && item.size === itemData.size
    );
    
    if (existingItemIndex > -1) {
        const newItems = [...items];
        const existingItem = newItems[existingItemIndex];
        const updatedItem = { ...existingItem, quantity: existingItem.quantity + itemData.quantity };
        newItems[existingItemIndex] = updatedItem;
        setItems(newItems);
        // Separate toast call to avoid updating during render
        setTimeout(() => toast({ title: `Updated quantity for ${updatedItem.name}.` }), 0);
    } else {
        const newItem: CartLineItem = {
            ...itemData,
            id: `${itemData.productId}-${itemData.size}-${Date.now()}`
        };
        setItems([...items, newItem]);
        // Separate toast call to avoid updating during render
        setTimeout(() => toast({ title: `${newItem.name} added to cart.` }), 0);
    }
  }, [items, toast, setItems]);

  const placeOrder = useCallback(async (shippingDetails: Address, paymentRef?: string): Promise<string | null> => {
    if (!user) {
      toast({ title: 'Please sign in to place an order.', variant: 'destructive' });
      return null;
    }
    if (items.length === 0) {
      toast({ title: 'Your cart is empty.', variant: 'destructive' });
      return null;
    }
    
    const currentSubtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

    const newOrderRef = doc(collection(firestore, 'users', user.uid, 'orders'));
    const orderData = {
      id: newOrderRef.id,
      userId: user.uid,
      orderDate: Timestamp.now(),
      totalAmount: currentSubtotal,
      shippingAddress: shippingDetails,
      billingAddress: shippingDetails,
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
      
      toast({
        title: 'Order Placed!',
        description: `Your order #${newOrderRef.id.substring(0, 7)} has been successfully placed.`,
      });
      
      setItems([]);
      router.push(`/orders/${newOrderRef.id}`);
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
  }, [user, firestore, toast, router, items, setItems]);

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  const value = {
    items,
    isLoading,
    error,
    addItem,
    updateItemQuantity,
    removeItem,
    placeOrder,
    subtotal,
    itemCount,
  };

  return React.createElement(CartContext.Provider, { value }, children);
}

// 4. Create the custom hook
export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
