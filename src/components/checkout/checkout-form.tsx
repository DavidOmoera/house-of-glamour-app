
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/hooks/use-cart';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '../ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { PaystackButton } from './paystack-button';
import { ShoppingCart, User as UserIcon } from 'lucide-react';
import { Button } from '../ui/button';
import { useCurrency, useUser } from '@/firebase';
import type { Address, CartLineItem } from '@/lib/types';
import { useState, useEffect, useMemo } from 'react';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

function CartSummaryItem({ item }: { item: CartLineItem }) {
  const { formatCurrency } = useCurrency();
  const image = PlaceHolderImages.find((img) => img.id === item.image);
  return (
    <div className="flex items-center gap-4 py-2">
      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border">
        {image && <Image src={image.imageUrl} alt={item.name} fill className="object-cover" sizes="64px" />}
      </div>
      <div className="flex-1">
        <p className="font-semibold">{item.name}</p>
        <p className="text-sm text-muted-foreground">{formatCurrency(item.price)} x {item.quantity}</p>
      </div>
      <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
    </div>
  );
}

const countries = [
    { code: 'NG', name: 'Nigeria' },
    { code: 'GB', name: 'United Kingdom' },
    { code: 'US', name: 'United States' },
    { code: 'CA', name: 'Canada' },
    { code: 'GH', name: 'Ghana' },
];

export default function CheckoutForm() {
  const { items, subtotal, isLoading: isCartLoading } = useCart();
  const { formatCurrency, location } = useCurrency();
  const { user } = useUser();
  const [isKeyMissing, setIsKeyMissing] = useState(true);

  const [shippingDetails, setShippingDetails] = useState<Address>({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Nigeria',
  });
  
  const [errors, setErrors] = useState<Partial<Record<keyof Address, string>>>({});

  useEffect(() => {
    // This check only runs on the client-side
    setIsKeyMissing(!process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY);
  }, []);

  useEffect(() => {
    if (user) {
        setShippingDetails(prev => ({ ...prev, fullName: user.displayName || '' }));
    }
  }, [user]);

  useEffect(() => {
    if (location) {
        setShippingDetails(prev => ({
            ...prev,
            country: countries.some(c => c.name === location.country_name) ? location.country_name : 'Nigeria',
            city: location.city || '',
        }));
    }
  }, [location]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingDetails(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof Address]) {
        setErrors(prev => ({...prev, [name]: undefined}))
    }
  };

  const handleCountryChange = (value: string) => {
    setShippingDetails(prev => ({ ...prev, country: value }));
  };

  const isFormValid = useMemo(() => {
      const newErrors: Partial<Record<keyof Address, string>> = {};
      if (!shippingDetails.fullName.trim()) newErrors.fullName = "Full name is required";
      if (!shippingDetails.phone.trim()) newErrors.phone = "Phone number is required";
      if (!shippingDetails.street.trim()) newErrors.street = "Street address is required";
      if (!shippingDetails.city.trim()) newErrors.city = "City is required";
      if (!shippingDetails.state.trim()) newErrors.state = "State/Province is required";
      if (!shippingDetails.postalCode.trim()) newErrors.postalCode = "Postal code is required";
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
  }, [shippingDetails]);

  if (isCartLoading) {
    return <Skeleton className="h-96 w-full" />
  }

  if (subtotal <= 0 && !isCartLoading) {
    return (
       <div className="text-center py-16 border-2 border-dashed rounded-lg col-span-full">
         <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
         <h2 className="text-2xl font-semibold mb-2">Your Cart is Empty</h2>
         <p className="text-muted-foreground mb-6">Add items to your cart to proceed to checkout.</p>
          <Button asChild variant="secondary">
             <Link href="/collections/all">Start Shopping</Link>
           </Button>
       </div>
    )
  }

  return (
    <div className="grid lg:grid-cols-2 gap-12 items-start">
      <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle>Shipping & Contact Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input id="fullName" name="fullName" value={shippingDetails.fullName} onChange={handleInputChange} placeholder="e.g., Jane Doe" />
                    {errors.fullName && <p className="text-sm text-destructive">{errors.fullName}</p>}
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" name="phone" type="tel" value={shippingDetails.phone} onChange={handleInputChange} placeholder="For delivery updates" />
                    {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="street">Street Address</Label>
                    <Input id="street" name="street" value={shippingDetails.street} onChange={handleInputChange} placeholder="123 Glamour Ave" />
                    {errors.street && <p className="text-sm text-destructive">{errors.street}</p>}
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input id="city" name="city" value={shippingDetails.city} onChange={handleInputChange} />
                        {errors.city && <p className="text-sm text-destructive">{errors.city}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="state">State / Province</Label>
                        <Input id="state" name="state" value={shippingDetails.state} onChange={handleInputChange} />
                        {errors.state && <p className="text-sm text-destructive">{errors.state}</p>}
                    </div>
                </div>
                 <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="postalCode">Postal Code</Label>
                        <Input id="postalCode" name="postalCode" value={shippingDetails.postalCode} onChange={handleInputChange} />
                        {errors.postalCode && <p className="text-sm text-destructive">{errors.postalCode}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="country">Country</Label>
                        <Select name="country" value={shippingDetails.country} onValueChange={handleCountryChange}>
                            <SelectTrigger id="country">
                                <SelectValue placeholder="Select a country" />
                            </SelectTrigger>
                            <SelectContent>
                                {countries.map(c => <SelectItem key={c.code} value={c.name}>{c.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>
      <div className="space-y-6 lg:sticky top-24">
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
              {items?.map(item => <CartSummaryItem key={item.id} item={item} />)}
            </div>
          </CardContent>
          <Separator />
          <CardFooter className="flex flex-col items-stretch gap-2 py-4">
            <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>Free</span>
            </div>
            <Separator />
             <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatCurrency(subtotal)}</span>
            </div>
          </CardFooter>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle>Complete Your Purchase</CardTitle>
            <CardDescription>Click the button below to securely pay with Paystack.</CardDescription>
          </CardHeader>
          <CardContent>
             {isKeyMissing && (
                <Alert variant="default" className="border-secondary/50">
                    <AlertTitle>Action Required</AlertTitle>
                    <AlertDescription>
                        To enable payments, you must add your Paystack Public Key to the <code>.env</code> file in your project.
                    </AlertDescription>
                </Alert>
             )}
          </CardContent>
          <CardFooter>
             <PaystackButton shippingDetails={shippingDetails} disabled={!isFormValid} />
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
