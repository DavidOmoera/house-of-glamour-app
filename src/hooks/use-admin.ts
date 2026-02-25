
'use client';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { useDoc } from '@/firebase/firestore/use-doc';
import { doc } from 'firebase/firestore';
import { useMemo } from 'react';

export function useAdmin() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const adminRef = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return doc(firestore, 'roles_admin', user.uid);
  }, [firestore, user?.uid]);

  const { data: adminDoc, isLoading: isAdminLoading } = useDoc(adminRef);

  const isAdmin = useMemo(() => !!adminDoc, [adminDoc]);

  return {
    isAdmin,
    isLoading: isUserLoading || isAdminLoading,
  };
}
