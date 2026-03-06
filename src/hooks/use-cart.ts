
'use client';
import {
  useUser,
  useFirestore,
  useCollection,
  useMemoFirebase,
  errorEmitter,
  FirestorePermissionError,
} from '@/firebase';
import { collection, doc, writeBatch, Timestamp, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { type CartLineItem, type OrderLineItem } from '@/lib/types';
import { useToast } from './use-toast';

export function useCart() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const cartRef = useMemoFirebase(
    () => (user ? collection(firestore, 'users', user.uid, 'cart') : null),
    [user, firestore]
  );
  
  const { data: items, isLoading, error } = useCollection<CartLineItem>(cartRef);

  const addItem = (item: Omit<CartLineItem, 'id'>) => {
    if (!user || !cartRef) {
      toast({ title: 'Please sign in to add items to your cart.', variant: 'destructive' });
      return;
    }

    const existingItem = items?.find(i => i.productId === item.productId && i.size === item.size);

    if (existingItem) {
      const itemRef = doc(cartRef, existingItem.id);
      const updatedData = { quantity: existingItem.quantity + item.quantity };
      updateDoc(itemRef, updatedData).catch(serverError => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: itemRef.path, operation: 'update', requestResourceData: updatedData
        }));
      });
    } else {
      addDoc(cartRef, item).catch(serverError => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: cartRef.path, operation: 'create', requestResourceData: item
        }));
      });
    }
    
    toast({ title: `${item.name} added to cart.` });
  };

  const updateItemQuantity = (itemId: string, quantity: number) => {
    if (!user || !cartRef) return;
    
    if (quantity <= 0) {
      removeItem(itemId);
    } else {
      const itemRef = doc(cartRef, itemId);
      const updatedData = { quantity };
      updateDoc(itemRef, updatedData).catch(serverError => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: itemRef.path, operation: 'update', requestResourceData: updatedData
        }));
      });
    }
  };
  
  const removeItem = (itemId: string) => {
     if (!user || !cartRef) return;
     const itemRef = doc(cartRef, itemId);
     deleteDoc(itemRef).catch(serverError => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: itemRef.path, operation: 'delete'
        }));
     });
  };

  const subtotal = items?.reduce((acc, item) => {
    const price = parseFloat(item.price.replace('£', ''));
    return acc + price * item.quantity;
  }, 0) ?? 0;
  
  const placeOrder = async (paymentRef?: string): Promise<string | null> => {
    if (!user || !items || items.length === 0) {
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
      
      // 1. Set the main order document
      batch.set(newOrderRef, orderData);

      // 2. Create line items for the order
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
      
      // 3. Delete cart items
      if (cartRef) {
          items.forEach(item => {
            batch.delete(doc(cartRef, item.id));
          });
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

  const itemCount = items?.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return { items, isLoading, error, addItem, updateItemQuantity, removeItem, placeOrder, subtotal, itemCount };
}
