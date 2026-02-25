import type { Timestamp } from 'firebase/firestore';
import type { Product as DataProduct } from '@/lib/data';

export interface UserProfile {
  id: string;
  email: string | null;
  displayName: string | null;
  profileImageUrl: string | null;
  role: 'customer' | 'admin';
  status: 'active' | 'blocked';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Order {
    id: string;
    userId: string;
    orderDate: Timestamp;
    totalAmount: number;
    shippingAddress: string;
    billingAddress: string;
    paymentStatus: string;
    orderStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
    trackingNumber?: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export type Product = DataProduct;

export type ProductFormData = Omit<Product, 'id' | 'images'> & {
    id?: string;
    images: string[];
};
