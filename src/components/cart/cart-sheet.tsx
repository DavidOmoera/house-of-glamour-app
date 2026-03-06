
'use client';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/use-cart';
import { Badge } from '../ui/badge';
import CartItem from './cart-item';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';
import { useUser, useCurrency } from '@/firebase';
import Link from 'next/link';

export function CartSheet() {
  const { user } = useUser();
  const { items, itemCount, subtotal } = useCart();
  const { formatCurrency } = useCurrency();
  
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <ShoppingBag className="h-5 w-5" />
          {itemCount > 0 && (
             <Badge variant="secondary" className="absolute -top-2 -right-2 h-5 w-5 justify-center p-0">{itemCount}</Badge>
          )}
          <span className="sr-only">Shopping Bag</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col pr-0 sm:max-w-lg">
        <SheetHeader className="px-4">
          <SheetTitle>My Cart ({itemCount})</SheetTitle>
        </SheetHeader>
        <Separator />
        {user && itemCount > 0 ? (
          <>
            <ScrollArea className="flex-1">
              <div className="flex flex-col gap-4 p-4">
                {items?.map(item => (
                  <CartItem key={item.id} item={item} />
                ))}
              </div>
            </ScrollArea>
            <SheetFooter className="p-4 mt-auto border-t">
              <div className="w-full space-y-4">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <SheetClose asChild>
                  <Button asChild className="w-full" size="lg">
                    <Link href="/checkout">
                      Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </SheetClose>
                 <p className="text-xs text-center text-muted-foreground">
                    Shipping and taxes calculated at next step.
                </p>
              </div>
            </SheetFooter>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <ShoppingBag className="h-20 w-20 text-muted-foreground/30" strokeWidth={1} />
            <h3 className="text-xl font-semibold">Your cart is empty</h3>
            <p className="text-muted-foreground">{user ? "Add items to get started." : "Sign in to view your cart."}</p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
