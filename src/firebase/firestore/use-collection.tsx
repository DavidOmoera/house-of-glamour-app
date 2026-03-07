'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Utility type to add an 'id' field to a given type T. */
export type WithId<T> = T & { id: string };

/**
 * Interface for the return value of the useCollection hook.
 * @template T Type of the document data.
 */
export interface UseCollectionResult<T> {
  data: WithId<T>[] | null; // Document data with ID, or null.
  isLoading: boolean;       // True if loading.
  error: FirestoreError | Error | null; // Error object, or null.
}

/*
  NOTE: This internal query interface is brittle as it relies on private
  properties of the Firestore SDK. It's used here for more detailed error
  reporting but could break in future SDK updates.
*/
export interface InternalQuery extends Query<DocumentData> {
  _query: {
    path: {
      canonicalString(): string;
      toString(): string;
    } | null; // Path can be null for collection group queries
    collectionGroup: string | null;
  }
}

/**
 * React hook to subscribe to a Firestore collection or query in real-time.
 * Handles nullable references/queries.
 * 
 *
 * IMPORTANT! YOU MUST MEMOIZE the inputted memoizedTargetRefOrQuery or BAD THINGS WILL HAPPEN
 * use useMemo to memoize it per React guidence.  Also make sure that it's dependencies are stable
 * references
 *  
 * @template T Optional type for document data. Defaults to any.
 * @param {CollectionReference<DocumentData> | Query<DocumentData> | null | undefined} targetRefOrQuery -
 * The Firestore CollectionReference or Query. Waits if null/undefined.
 * @returns {UseCollectionResult<T>} Object with data, isLoading, error.
 */
export function useCollection<T = any>(
    memoizedTargetRefOrQuery: ((CollectionReference<DocumentData> | Query<DocumentData>) & {__memo?: boolean})  | null | undefined,
): UseCollectionResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    if (!memoizedTargetRefOrQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: ResultItemType[] = [];
        for (const doc of snapshot.docs) {
          results.push({ ...(doc.data() as T), id: doc.id });
        }
        setData(results);
        setError(null);
        setIsLoading(false);
      },
      (error: FirestoreError) => {
        // Only wrap permission-denied errors in our custom error type.
        // Other errors (like 'unavailable') will be passed through directly.
        if (error.code === 'permission-denied') {
            let path: string = '[unknown query path]';
            try {
              // This block attempts to find the path for better error reporting,
              // but it's wrapped in a try/catch because it uses internal SDK properties.
              if (memoizedTargetRefOrQuery.type === 'collection') {
                path = (memoizedTargetRefOrQuery as CollectionReference).path;
              } else if (memoizedTargetRefOrQuery.type === 'query') {
                const internalQuery = memoizedTargetRefOrQuery as unknown as InternalQuery;
                if (internalQuery._query) {
                    if (internalQuery._query.collectionGroup) {
                        path = `CollectionGroup('${internalQuery._query.collectionGroup}')`;
                    } else if (internalQuery._query.path) {
                        path = internalQuery._query.path.canonicalString();
                    }
                }
              }
            } catch (e) {
                 console.warn("Could not determine path for Firestore error context.", e);
            }
            
            const contextualError = new FirestorePermissionError({
                operation: 'list',
                path,
            });

            setError(contextualError);
            errorEmitter.emit('permission-error', contextualError);
        } else {
            // For non-permission errors, just set the original error.
            setError(error);
            console.error("useCollection onSnapshot error:", error);
        }
        
        setData(null);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]); // Re-run if the target query/reference changes.
  
  if(memoizedTargetRefOrQuery && !memoizedTargetRefOrQuery.__memo) {
    throw new Error(memoizedTargetRefOrQuery + ' was not properly memoized using useMemoFirebase');
  }

  return { data, isLoading, error };
}
