'use client';
import { notFound, useParams } from 'next/navigation';
import { useDoc, useFirestore, useMemoFirebase, useUser, useCurrency, type WithId } from '@/firebase';
import { doc } from 'firebase/firestore';
import { type Product } from '@/lib/types';
import { mockProductForTesting } from '@/lib/data';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/hooks/use-cart';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Clock } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const categoryLabels: Record<Product['category'], string> = {
  'ready-to-wear': 'Ready to Wear',
  bespoke: 'Bespoke',
  'wedding-guest': 'Wedding Guest',
};

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const firestore = useFirestore();
  const { user } = useUser();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { formatCurrency } = useCurrency();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const isMockProduct = id === mockProductForTesting.id;

  const productRef = useMemoFirebase(() => {
    if (isMockProduct) return null;
    return doc(firestore, 'products', id);
  }, [firestore, id, isMockProduct]);
  const { data: productFromDb, isLoading: isDbLoading } = useDoc<WithId<Product>>(productRef);

  const product = isMockProduct ? mockProductForTesting : productFromDb;
  const isLoading = !isMockProduct && isDbLoading;

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    notFound();
  }

  const handleAddToCart = () => {
    if (!user) {
      toast({ title: 'Please sign in to add items to your cart.', variant: 'destructive' });
      return;
    }
    if (product.category !== 'bespoke' && !selectedSize) {
        toast({ title: 'Please select a size.', variant: 'destructive' });
        return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      quantity: 1,
      size: selectedSize || 'Custom', 
    });
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 py-12">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div className="md:sticky top-24 self-start">
          <Carousel className="w-full">
            <CarouselContent>
              {product.images.map((imgId, index) => {
                const image = PlaceHolderImages.find((img) => img.id === imgId);
                return (
                  <CarouselItem key={index}>
                    <div className="p-1">
                      <Card>
                        <CardContent className="flex aspect-[3/4] items-center justify-center p-0 relative overflow-hidden rounded-lg">
                          {image && (
                            <Image
                              src={image.imageUrl}
                              alt={`${product.name} image ${index + 1}`}
                              fill
                              className="object-cover"
                              sizes="(max-width: 768px) 100vw, 50vw"
                            />
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <CarouselPrevious className="left-4" />
            <CarouselNext className="right-4" />
          </Carousel>
        </div>
        <div className="flex flex-col gap-6">
          <div>
            <Badge variant={product.category === 'bespoke' ? 'secondary' : 'default'} className="mb-2">
              {categoryLabels[product.category]}
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold !font-headline">{product.name}</h1>
            <p className="text-3xl text-secondary mt-2">{formatCurrency(product.price)}</p>
          </div>
          
          {product.category === 'bespoke' && (
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertTitle>Made to Order</AlertTitle>
              <AlertDescription>
                Bespoke items are crafted specifically for you. Please allow up to 3 weeks for preparation before delivery.
              </AlertDescription>
            </Alert>
          )}

          <p className="text-muted-foreground text-lg">{product.description}</p>
          
          {product.category !== 'bespoke' && product.availableSizes?.length > 0 && (
              <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Select Size</h3>
                  <RadioGroup value={selectedSize ?? undefined} onValueChange={setSelectedSize} className="flex flex-wrap gap-2">
                      {product.availableSizes.map(size => (
                          <div key={size}>
                              <RadioGroupItem value={size} id={`size-${size}`} className="sr-only" />
                              <Label htmlFor={`size-${size}`} className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-md border-2 border-muted bg-popover text-base font-semibold hover:bg-accent peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                  {size}
                              </Label>
                          </div>
                      ))}
                  </RadioGroup>
              </div>
          )}

          <Button onClick={handleAddToCart} size="lg" disabled={product.category !== 'bespoke' && !selectedSize && product.price > 0}>
            {product.price === 0 ? 'Inquire for Bespoke' : 'Add to Cart'}
          </Button>
          <Separator />
          <div>
            <h3 className="text-lg font-semibold mb-2">Details</h3>
            <ul className="list-disc list-inside text-muted-foreground space-y-1">
              {product.details.map((detail, i) => (
                <li key={i}>{detail}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-12">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div>
          <Skeleton className="aspect-[3/4] w-full rounded-lg" />
        </div>
        <div className="flex flex-col gap-6">
          <div>
            <Skeleton className="h-6 w-24 mb-2" />
            <Skeleton className="h-10 w-full mb-2" />
            <Skeleton className="h-8 w-32" />
          </div>
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-48" />
          <Separator />
          <div className="space-y-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
          </div>
        </div>
      </div>
    </div>
  );
}
