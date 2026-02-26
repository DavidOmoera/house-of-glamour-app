
'use client';
import { collection, deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { type CartLineItem } from '@/lib/types';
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

  const { data: items, isLoading, error } = useCollection<CartLineItem>(lineItemsRef);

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

  return { items, isLoading, error, addItem, updateItemQuantity, removeItem, subtotal, itemCount: items?.length ?? 0 };
}
