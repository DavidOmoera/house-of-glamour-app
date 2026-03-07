'use client';

import { useMemo } from 'react';
import { notFound, useParams } from 'next/navigation';
import { useCollection, useFirestore, useMemoFirebase, type WithId } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import ProductCard from '@/components/collections/product-card';
import ProductCardSkeleton from '@/components/collections/product-card-skeleton';
import { Product } from '@/lib/types';

type Category = 'all' | 'bespoke' | 'ready-to-wear' | 'wedding-guest';

const categoryDetails: Record<Category, { title: string; description: string }> = {
  all: {
    title: 'All Collections',
    description: 'Explore our full range of bespoke, ready-to-wear, and wedding guest attire.',
  },
  bespoke: {
    title: 'Bespoke Collection',
    description: 'Experience true luxury with a garment crafted exclusively for you.',
  },
  'ready-to-wear': {
    title: 'Ready-to-Wear',
    description: 'Discover our latest seasonal collections, available for immediate purchase.',
  },
  'wedding-guest': {
    title: 'Wedding Guest Attire',
    description: 'Find the perfect ensemble for celebrating in style.',
  },
};

// MOCK PRODUCT FOR TESTING
const mockProductForTesting: WithId<Product> = {
  id: 'mock-product-test-001',
  name: 'Test Product - Silk Scarf',
  category: 'ready-to-wear',
  price: 5000, // Price in Naira
  description: 'A beautiful silk scarf for testing payment functionality. This is not a real product and will not be shipped.',
  details: ['100% Mock Silk', 'For testing purposes only'],
  images: ['rtw-1'], // Using an existing placeholder image
  availableSizes: ['One Size'],
  featured: false,
};


export default function CollectionPage() {
  const params = useParams();
  const category = params.category as Category;
  const firestore = useFirestore();

  const productsQuery = useMemoFirebase(() => {
    const productsCollection = collection(firestore, 'products');
    if (category === 'all') {
      return query(productsCollection);
    }
    return query(productsCollection, where('category', '==', category));
  }, [firestore, category]);

  const { data: productsFromDb, isLoading } = useCollection<WithId<Product>>(productsQuery);

  const products = useMemo(() => {
    const allProducts = [...(productsFromDb || [])];
    
    // Add mock product for testing if it's not already in the list from the DB
    if (!allProducts.find(p => p.id === mockProductForTesting.id)) {
        if (category === 'all' || category === mockProductForTesting.category) {
            allProducts.unshift(mockProductForTesting); // Add to the beginning for visibility
        }
    }
    
    return allProducts;
  }, [productsFromDb, category]);

  if (!categoryDetails[category]) {
    notFound();
  }
  
  const { title, description } = categoryDetails[category];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">{title}</h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">{description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {isLoading && !products.length ? (
          Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
        ) : products && products.length > 0 ? (
          products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))
        ) : (
          <div className="col-span-full text-center py-16">
            <h2 className="text-2xl font-semibold mb-2">Coming Soon</h2>
            <p className="text-muted-foreground">New pieces for this collection are being crafted.</p>
          </div>
        )}
      </div>
    </div>
  );
}
