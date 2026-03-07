'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import ProductCard from '@/components/collections/product-card';
import { useCollection, useFirestore, useMemoFirebase, type WithId } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { type Product } from '@/lib/types';
import ProductCardSkeleton from '@/components/collections/product-card-skeleton';


export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-1');
  const academyImage = PlaceHolderImages.find((img) => img.id === 'academy-1');
  
  const firestore = useFirestore();
  const productsQuery = useMemoFirebase(
    () => query(collection(firestore, 'products'), where('featured', '==', true), limit(3)),
    [firestore]
  );
  const { data: featuredProducts, isLoading } = useCollection<WithId<Product>>(productsQuery);


  return (
    <div className="flex flex-col">
      <section className="relative h-[60vh] md:h-[80vh] w-full">
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className="object-cover object-top"
            priority
            data-ai-hint={heroImage.imageHint}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        <div className="absolute inset-0 flex flex-col items-center justify-end text-center text-primary-foreground p-8 md:p-16">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter !font-headline mb-4 drop-shadow-lg">
            Elegance Redefined
          </h1>
          <p className="max-w-2xl text-lg md:text-xl mb-8 drop-shadow-md">
            Discover bespoke, ready-to-wear, and wedding guest attire crafted with passion and precision.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg" variant="secondary">
              <Link href="/collections/all">
                Explore Collections <ArrowRight className="ml-2" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-background/20 backdrop-blur-sm border-primary-foreground/50 hover:bg-background/30">
              <Link href="/style-assistant">
                Doam AI Style Assistant <Sparkles className="ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-2">Featured Pieces</h2>
            <p className="text-muted-foreground text-lg">Curated selections from our latest collections.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading && Array.from({ length: 3 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            {featuredProducts?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-card py-16 md:py-24">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col items-start text-left">
            <p className="text-secondary font-semibold mb-2">UNLOCK YOUR POTENTIAL</p>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">House Of Glamour Academy</h2>
            <p className="text-muted-foreground mb-8 text-lg">
              Nurture your passion for fashion. Our academy offers expert-led courses to guide you from enthusiast to professional.
            </p>
            <Button asChild variant="link" className="text-lg p-0 h-auto text-secondary">
              <Link href="/academy">
                Learn More <ArrowRight className="ml-2" />
              </Link>
            </Button>
          </div>
          <div className="relative h-80 md:h-96 rounded-lg overflow-hidden shadow-2xl">
            {academyImage && (
              <Image
                src={academyImage.imageUrl}
                alt={academyImage.description}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                data-ai-hint={academyImage.imageHint}
              />
            )}
            <div className="absolute inset-0 bg-black/20" />
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <Card className="p-8 md:p-12 lg:p-16 border-primary/20 shadow-xl bg-gradient-to-br from-card to-primary/5">
            <CardContent className="p-0">
              <Sparkles className="mx-auto h-12 w-12 text-secondary mb-4" />
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Your Personal Stylist Awaits</h2>
              <p className="max-w-2xl mx-auto text-muted-foreground mb-8 text-lg">
                Let our AI-powered assistant help you discover the perfect outfit. Get personalized recommendations based on your style and occasion.
              </p>
              <Button asChild size="lg" variant="secondary">
                <Link href="/style-assistant">
                  Try the Doam AI Style Assistant <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
