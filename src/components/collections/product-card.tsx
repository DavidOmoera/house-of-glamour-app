import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useCurrency } from '@/firebase';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const image = PlaceHolderImages.find((img) => img.id === product.images[0]);
  const { formatCurrency } = useCurrency();

  const categoryLabels: Record<Product['category'], string> = {
    'ready-to-wear': 'Ready to Wear',
    'bespoke': 'Bespoke',
    'wedding-guest': 'Wedding Guest',
  };

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
      <CardHeader className="p-0 border-b">
        <Link href={`/products/${product.id}`} className="block aspect-[3/4] relative">
          {image && (
            <Image
              src={image.imageUrl}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              data-ai-hint={image.imageHint}
            />
          )}
        </Link>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <Badge variant={product.category === 'bespoke' ? 'secondary' : 'default'} className="mb-2">
          {categoryLabels[product.category]}
        </Badge>
        <CardTitle className="text-lg font-semibold !font-body leading-tight">
           <Link href={`/products/${product.id}`} className="hover:text-secondary transition-colors">
            {product.name}
           </Link>
        </CardTitle>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <p className="text-base font-semibold text-secondary">{formatCurrency(product.price)}</p>
      </CardFooter>
    </Card>
  );
}
