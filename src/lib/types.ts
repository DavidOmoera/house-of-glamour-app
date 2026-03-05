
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
    paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
    orderStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
    trackingNumber?: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

export interface OrderLineItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  priceAtPurchase: string;
  name: string;
  image: string;
  size: string;
}

export type Product = DataProduct;

export interface Course {
  id: string;
  name: string;
  description: string;
  duration: string;
  price: number;
  curriculumOverview: string;
  startDate: Timestamp;
  enrollmentStatus: 'open' | 'closed' | 'full';
  imageId: string;
}

export type ProductFormData = Omit<Product, 'id' | 'images' | 'details'> & {
    id?: string;
    images: string[];
    details: string;
};


export interface CartLineItem {
    id: string;
    productId: string;
    quantity: number;
    size: string; 
    name: string;
    price: string;
    image: string;
}
