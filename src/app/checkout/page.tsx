
import { CreditCard } from 'lucide-react';
import CheckoutForm from '@/components/checkout/checkout-form';

export default function CheckoutPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <CreditCard className="mx-auto h-12 w-12 text-secondary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Checkout</h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Review your order and complete your purchase.
        </p>
      </div>
      
      <CheckoutForm />
    </div>
  );
}
