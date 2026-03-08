
export type Product = {
  id: string;
  name: string;
  category: 'ready-to-wear' | 'bespoke' | 'wedding-guest';
  price: number;
  description: string;
  details: string[];
  images: string[];
  featured?: boolean;
  availableSizes?: string[];
};
