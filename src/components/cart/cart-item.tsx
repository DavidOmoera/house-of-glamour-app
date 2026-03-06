
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { type CartLineItem } from '@/lib/types';
import { useCart } from '@/hooks/use-cart';
import { Button } from '../ui/button';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Input } from '../ui/input';
import { useCurrency } from '@/firebase';

interface CartItemProps {
  item: CartLineItem;
}

export default function CartItem({ item }: CartItemProps) {
  const { updateItemQuantity, removeItem } = useCart();
  const { formatCurrency } = useCurrency();
  const image = PlaceHolderImages.find((img) => img.id === item.image);

  return (
    <div className="flex items-start gap-4">
      <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border">
        {image && (
          <Image
            src={image.imageUrl}
            alt={item.name}
            fill
            className="object-cover"
            sizes="96px"
          />
        )}
      </div>
      <div className="flex-1">
        <Link href={`/products/${item.productId}`} className="font-semibold hover:underline">
          {item.name}
        </Link>
        <p className="text-sm text-muted-foreground">{formatCurrency(item.price)}</p>
        <p className="text-sm text-muted-foreground">Size: {item.size}</p>
        <div className="mt-2 flex items-center gap-2">
           <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
          >
            <Minus className="h-4 w-4" />
          </Button>
          <Input
            type="number"
            value={item.quantity}
            onChange={(e) => updateItemQuantity(item.id, parseInt(e.target.value, 10) || 0)}
            className="h-8 w-14 text-center"
            aria-label="Quantity"
          />
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
       <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={() => removeItem(item.id)}>
          <Trash2 className="h-4 w-4" />
          <span className="sr-only">Remove item</span>
        </Button>
    </div>
  );
}
