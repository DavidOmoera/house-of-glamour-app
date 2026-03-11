
import type { Timestamp } from 'firebase/firestore';
import type { Product as DataProduct } from '@/lib/data';
import { PersonalizedOutfitRecommendationsInput, PersonalizedOutfitRecommendationsOutput } from '@/ai/flows/personalized-outfit-recommendations-flow';
import { BespokeDesignAssistantInput, BespokeDesignAssistantOutput } from '@/ai/flows/bespoke-design-assistant';

export interface UserProfile {
  id: string;
  email: string | null;
  displayName: string | null;
  profileImageUrl: string | null;
  role: 'customer' | 'admin';
  status: 'active' | 'blocked';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  aiGenerationsUsed: number;
  subscriptionId?: string;
}

export interface Address {
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

export interface Order {
    id: string;
    userId: string;
    orderDate: Timestamp;
    totalAmount: number;
    shippingAddress: Address;
    billingAddress?: Address;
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
  priceAtPurchase: number;
  name: string;
  image: string;
  size: string;
}

export type Product = DataProduct;

export type ProductFormData = {
    id?: string;
    name: string;
    description: string;
    price: number;
    category: 'ready-to-wear' | 'bespoke' | 'wedding-guest';
    details: string[] | string;
    images: string[] | string;
    featured: boolean;
    availableSizes?: string[];
};

export interface CartLineItem {
    id: string;
    productId: string;
    quantity: number;
    size: string; 
    name: string;
    price: number;
    image: string;
}

export type AiHistory = {
  id: string;
  userId: string;
  createdAt: Timestamp;
  assistant: 'doam' | 'bespoke';
  title: string;
  isPinned: boolean;
  prompt: PersonalizedOutfitRecommendationsInput | BespokeDesignAssistantInput;
  output: PersonalizedOutfitRecommendationsOutput | BespokeDesignAssistantOutput;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: Timestamp;
  status: 'new' | 'in progress' | 'resolved';
}

export interface Course {
  id: string;
  name: string;
  description: string;
  duration: string;
  price: number;
  startDate: Timestamp;
  enrollmentStatus: 'open' | 'closed' | 'full';
  imageId: string;
}

export interface Subscription {
  id: string;
  userId: string;
  tier: string;
  status: 'trialing' | 'active' | 'canceled' | 'past_due';
  trialEndsAt?: Timestamp;
  endsAt?: Timestamp;
  paystackPlanCode: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  features: string[];
  paystackPlanCode: string;
  isPopular?: boolean;
}

export type PlanFormData = {
    id?: string;
    name: string;
    description: string;
    price: number;
    features: string; // Textarea for newline-separated
    paystackPlanCode: string;
    isPopular: boolean;
};
