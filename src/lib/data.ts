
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
  createdAt: any; // Using `any` to avoid timestamp type issues in client-only data
  updatedAt: any;
};
