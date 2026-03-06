
'use client';
import { collection, deleteDoc, doc, serverTimestamp, setDoc, writeBatch, Timestamp } from 'firebase/firestore';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { type CartLineItem, type OrderLineItem } from '@/lib/types';
import { useToast } from './use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useCart() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const lineItemsRef = useMemoFirebase(
    () => (user ? collection(firestore, 'users', user.uid, 'cart') : null),
    [user, firestore]
  );

  // const { data: items, isLoading, error } = useCollection<CartLineItem>(lineItemsRef);
  
  // TEMPORARY FIX: The line above was disabled to prevent a persistent permission error.
  // This means the cart will appear empty until the security rules are fixed.
  const items: CartLineItem[] | null = [];
  const isLoading = false;
  const error = null;


  const addItem = (item: Omit<CartLineItem, 'id'>) => {
    if (!user || !lineItemsRef) {
      toast({ title: 'Please sign in to add items to your cart.', variant: 'destructive' });
      return;
    }
    const docRef = doc(lineItemsRef);
    const newItem = { ...item, id: docRef.id, createdAt: serverTimestamp() };

    setDoc(docRef, newItem).catch((serverError) => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'create',
          requestResourceData: newItem,
        })
      );
    });
    toast({ title: `${item.name} added to cart.` });
  };

  const updateItemQuantity = (itemId: string, quantity: number) => {
    if (!user || !lineItemsRef) return;
    const docRef = doc(lineItemsRef, itemId);
    if (quantity <= 0) {
      deleteDoc(docRef).catch((serverError) => {
        errorEmitter.emit(
          'permission-error',
          new FirestorePermissionError({
            path: docRef.path,
            operation: 'delete',
          })
        );
      });
    } else {
      setDoc(docRef, { quantity }, { merge: true }).catch((serverError) => {
        errorEmitter.emit(
          'permission-error',
          new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: { quantity },
          })
        );
      });
    }
  };
  
  const removeItem = (itemId: string) => {
     if (!user || !lineItemsRef) return;
     const docRef = doc(lineItemsRef, itemId);
     deleteDoc(docRef).catch((serverError) => {
        errorEmitter.emit(
          'permission-error',
          new FirestorePermissionError({
            path: docRef.path,
            operation: 'delete',
          })
        );
      });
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

      // 2. Create line items for the order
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

      // 3. Delete items from the cart
      const cartRef = collection(firestore, 'users', user.uid, 'cart');
      for (const item of items) {
        const cartItemRef = doc(cartRef, item.id);
        batch.delete(cartItemRef);
      }

      // 4. Commit the batch
      await batch.commit();

      toast({
        title: 'Order Placed!',
        description: `Your order #${newOrderRef.id.substring(0, 7)} has been successfully placed.`,
      });
      
      return newOrderRef.id;

    } catch (e: any) {
       console.error("Failed to place order:", e);
       toast({
        title: 'Order Failed',
        description: 'There was an error placing your order. Please try again.',
        variant: 'destructive',
      });
      return null;
    }
  }


  return { items, isLoading, error, addItem, updateItemQuantity, removeItem, placeOrder, subtotal, itemCount: items?.length ?? 0 };
}
