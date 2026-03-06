
'use client';
import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch, Timestamp, setDoc, updateDoc, deleteDoc, getDocs, query, where, limit } from 'firebase/firestore';
import { type CartLineItem, type OrderLineItem } from '@/lib/types';
import { useToast } from './use-toast';

export function useCart() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  // Correctly query the lineItems subcollection
  const cartItemsQuery = useMemoFirebase(
    () => user ? collection(firestore, 'users', user.uid, 'cart', 'lineItems') : null,
    [user, firestore]
  );
  const { data: items, isLoading, error } = useCollection<CartLineItem>(cartItemsQuery);

  const addItem = useCallback(async (itemData: Omit<CartLineItem, 'id' | 'quantity'> & { quantity: number }) => {
    if (!user) {
      toast({ title: 'Please sign in to add items to your cart.', variant: 'destructive' });
      return;
    }
    
    const cartCollection = collection(firestore, 'users', user.uid, 'cart', 'lineItems');
    
    // Check if item already exists
    const q = query(
      cartCollection, 
      where('productId', '==', itemData.productId), 
      where('size', '==', itemData.size),
      limit(1)
    );

    try {
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        // Update existing item
        const existingDoc = querySnapshot.docs[0];
        const newQuantity = existingDoc.data().quantity + itemData.quantity;
        await updateDoc(existingDoc.ref, { quantity: newQuantity });
        toast({ title: `Updated quantity for ${itemData.name}.` });
      } else {
        // Add new item
        const docRef = doc(cartCollection);
        await setDoc(docRef, { ...itemData, id: docRef.id });
        toast({ title: `${itemData.name} added to cart.` });
      }
    } catch (e: any) {
        const permissionError = new FirestorePermissionError({
            path: cartCollection.path,
            operation: 'write',
            requestResourceData: itemData
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({ title: 'Error', description: "Could not add item to cart.", variant: 'destructive'});
    }

  }, [user, firestore, toast]);

  const removeItem = useCallback(async (itemId: string) => {
    if (!user) return;
    const itemRef = doc(firestore, 'users', user.uid, 'cart', 'lineItems', itemId);
    deleteDoc(itemRef).catch(e => {
        const permissionError = new FirestorePermissionError({ path: itemRef.path, operation: 'delete' });
        errorEmitter.emit('permission-error', permissionError);
    });
  }, [user, firestore]);

  const updateItemQuantity = useCallback(async (itemId: string, quantity: number) => {
    if (!user) return;
    const itemRef = doc(firestore, 'users', user.uid, 'cart', 'lineItems', itemId);
    if (quantity <= 0) {
      await removeItem(itemId);
    } else {
      updateDoc(itemRef, { quantity }).catch(e => {
          const permissionError = new FirestorePermissionError({ path: itemRef.path, operation: 'update', requestResourceData: { quantity } });
          errorEmitter.emit('permission-error', permissionError);
      });
    }
  }, [user, firestore, removeItem]);

  const subtotal = items ? items.reduce((acc, item) => {
    const price = parseFloat(item.price.replace('£', ''));
    return acc + price * item.quantity;
  }, 0) : 0;
  
  const placeOrder = async (paymentRef?: string): Promise<string | null> => {
    if (!user || !items || items.length === 0) {
      toast({ title: 'Your cart is empty or you are not signed in.', variant: 'destructive' });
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
        
        // Delete the cart item in the same batch
        const cartItemRef = doc(firestore, 'users', user.uid, 'cart', 'lineItems', item.id);
        batch.delete(cartItemRef);
      }
      
      await batch.commit();
      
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

  const itemCount = items ? items.reduce((total, item) => total + item.quantity, 0) : 0;

  return { items: items || [], isLoading, error, addItem, updateItemQuantity, removeItem, placeOrder, subtotal, itemCount };
}
