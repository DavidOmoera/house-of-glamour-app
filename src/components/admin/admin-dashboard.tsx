
'use client';

import React, { useState, useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase, useCurrency, type WithId } from '@/firebase';
import { collection, collectionGroup, query, orderBy, Timestamp, writeBatch, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { updateUserStatus, updateOrderStatus, deleteProduct, updateInquiryStatus, upsertPlan, deletePlan } from '@/app/actions/admin';
import { UserProfile, Order, Product, ProductFormData, ContactInquiry, Plan, PlanFormData, Subscription } from '@/lib/types';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { MoreHorizontal, Loader2, Users, ShoppingCart, Package, Trash2, Edit, Mail, Star, CreditCard } from 'lucide-react';
import { ProductForm } from './product-form';
import { PlanForm } from './plan-form';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';


const seedProducts: Omit<Product, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'rtw-gown-01',
    name: 'The Midnight Bloom Gown',
    category: 'ready-to-wear',
    price: 75000,
    description: 'A stunning silk gown with a floral pattern that seems to float on air. Perfect for evening events.',
    details: ['100% Mulberry Silk', 'Hand-sewn embellishments', 'Floor length', 'Dry clean only'],
    images: ['rtw-1'],
    featured: true,
    availableSizes: ['S', 'M', 'L'],
  },
  {
    id: 'bespoke-jacket-01',
    name: 'The Artisan Tailored Jacket',
    category: 'bespoke',
    price: 0,
    description: 'A masterpiece of tailoring, this jacket is crafted to your exact measurements and style preferences. Price upon inquiry.',
    details: ['Custom measurements required', 'Choice of premium fabrics', 'Personalized design consultation', 'Hand-stitched details'],
    images: ['bespoke-2'],
    featured: true,
    availableSizes: ['Custom'],
  },
  {
    id: 'wedding-guest-dress-01',
    name: 'The Garden Party Dress',
    category: 'wedding-guest',
    price: 52000,
    description: 'A beautiful floral dress designed to make you the best-dressed guest at any wedding.',
    details: ['Lightweight crepe fabric', 'Midi length with side slit', 'Adjustable shoulder straps', 'Fully lined'],
    images: ['wedding-3'],
    featured: true,
    availableSizes: ['S', 'M', 'L', 'XL'],
  },
    {
    id: 'rtw-suit-01',
    name: 'The Onyx Power Suit',
    category: 'ready-to-wear',
    price: 89000,
    description: 'Command attention with this impeccably tailored pantsuit in deep onyx. A modern staple for the powerful woman.',
    details: ['Italian wool blend', 'Structured shoulders', 'High-waisted trousers', 'Satin lining'],
    images: ['rtw-2'],
    featured: false,
    availableSizes: ['XS', 'S', 'M', 'L'],
  },
  {
    id: 'bespoke-gown-01',
    name: 'The Celestial Evening Gown',
    category: 'bespoke',
    price: 0,
    description: 'A one-of-a-kind evening gown created in collaboration with our designers. Features intricate beading and a flowing silhouette.',
    details: ['Contact for consultation', 'Infinite fabric and color options', 'Includes multiple fittings', 'A true couture experience'],
    images: ['bespoke-3'],
    featured: false,
    availableSizes: ['Custom'],
  },
   {
    id: 'wedding-guest-dress-02',
    name: 'The Riviera Cocktail Dress',
    category: 'wedding-guest',
    price: 48500,
    description: 'Chic and sophisticated, this cocktail dress is perfect for a seaside or city wedding celebration.',
    details: ['Satin-finish fabric', 'Asymmetrical neckline', 'Knee-length', 'Concealed side zipper'],
    images: ['wedding-2'],
    featured: false,
    availableSizes: ['S', 'M', 'L'],
  },
];


const statusColors: { [key: string]: string } = {
  active: 'bg-green-500',
  blocked: 'bg-red-500',
};

const orderStatusColors: { [key: string]: string } = {
  pending: 'bg-yellow-500',
  processing: 'bg-blue-500',
  shipped: 'bg-indigo-500',
  delivered: 'bg-green-500',
  cancelled: 'bg-red-500',
  returned: 'bg-gray-500',
};

const inquiryStatusColors: { [key: string]: string } = {
  new: 'bg-blue-500',
  'in progress': 'bg-yellow-500',
  resolved: 'bg-green-500',
};

const subscriptionStatusColors: { [key: string]: string } = {
    trialing: 'bg-blue-500',
    active: 'bg-green-500',
    past_due: 'bg-yellow-500',
    canceled: 'bg-red-500',
};


// Users Management View
function UsersView() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const usersQuery = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const { data: users, isLoading } = useCollection<UserProfile>(usersQuery);

  const handleStatusChange = async (userId: string, newStatus: 'active' | 'blocked') => {
    const result = await updateUserStatus(userId, newStatus);
    if (result.success) {
      toast({ title: 'Success', description: result.message });
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  };

  if (isLoading) return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin" /></div>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users?.map(user => (
          <TableRow key={user.id}>
            <TableCell>
              <div className="font-medium">{user.displayName}</div>
              <div className="text-sm text-muted-foreground">{user.email}</div>
            </TableCell>
            <TableCell><Badge variant={user.role === 'admin' ? 'destructive' : 'secondary'}>{user.role}</Badge></TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${statusColors[user.status]}`}></span>
                <span>{user.status}</span>
              </div>
            </TableCell>
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon"><MoreHorizontal /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {user.status === 'active' ? (
                    <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'blocked')}>Block</DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem onClick={() => handleStatusChange(user.id, 'active')}>Unblock</DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

// Order Management View
function OrdersView() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { formatCurrency } = useCurrency();
  const ordersQuery = useMemoFirebase(() => query(collectionGroup(firestore, 'orders')), [firestore]);
  const { data: orders, isLoading } = useCollection<WithId<Order>>(ordersQuery);

  const usersQuery = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const { data: users } = useCollection<UserProfile>(usersQuery);
  const userMap = useMemo(() => new Map(users?.map(u => [u.id, u.email])), [users]);

  const handleStatusChange = async (userId: string, orderId: string, newStatus: string) => {
    const result = await updateOrderStatus(userId, orderId, newStatus);
    if (result.success) {
      toast({ title: 'Success', description: result.message });
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  };

  if (isLoading) return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin" /></div>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order ID</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders?.map(order => (
          <TableRow key={order.id}>
            <TableCell className="font-mono text-xs">{order.id}</TableCell>
            <TableCell>{userMap.get(order.userId) || 'N/A'}</TableCell>
            <TableCell>{order.orderDate.toDate().toLocaleDateString()}</TableCell>
            <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
            <TableCell>
               <Select
                  defaultValue={order.orderStatus}
                  onValueChange={(newStatus) => handleStatusChange(order.userId, order.id, newStatus)}
                >
                  <SelectTrigger className="w-[150px]">
                    <div className="flex items-center gap-2">
                       <span className={`h-2 w-2 rounded-full ${orderStatusColors[order.orderStatus]}`}></span>
                       <SelectValue />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'].map(status => (
                      <SelectItem key={status} value={status}>
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${orderStatusColors[status]}`}></span>
                          <span>{status}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

// Product Management View
function ProductsView() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { formatCurrency } = useCurrency();
  const productsQuery = useMemoFirebase(() => collection(firestore, 'products'), [firestore]);
  const { data: products, isLoading } = useCollection<WithId<Product>>(productsQuery);
  const [isFormOpen, setFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<WithId<Product> | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
        const batch = writeBatch(firestore);
        const productsCollection = collection(firestore, 'products');

        seedProducts.forEach(product => {
            const docRef = doc(productsCollection, product.id);
            const dataWithTimestamps = {
                ...product,
                createdAt: Timestamp.now(),
                updatedAt: Timestamp.now()
            };
            batch.set(docRef, dataWithTimestamps);
        });

        await batch.commit();
        toast({ title: 'Success', description: 'Database has been seeded with products.' });
    } catch (error: any) {
        console.error("Seeding error:", error);
        toast({ title: 'Seeding Error', description: error.message, variant: 'destructive' });
    } finally {
        setIsSeeding(false);
    }
  };

  const handleDelete = async (productId: string) => {
    const result = await deleteProduct(productId);
     if (result.success) {
      toast({ title: 'Success', description: result.message });
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  }

  if (isLoading) return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin" /></div>;

  return (
    <div>
      <div className="flex justify-end mb-4 gap-2">
         <AlertDialog>
          <AlertDialogTrigger asChild>
             <Button variant="outline" disabled={isSeeding}>
              {isSeeding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Seed Sample Products
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will add all sample products to your database, potentially creating duplicates if they already exist. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleSeed}>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedProduct(null)}>Create Product</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl max-h-[90dvh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedProduct ? 'Edit Product' : 'Create New Product'}</DialogTitle>
            </DialogHeader>
            <ProductForm product={selectedProduct as ProductFormData | null} onFinished={() => setFormOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Price</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products?.map(product => (
            <TableRow key={product.id}>
              <TableCell>{product.name}</TableCell>
              <TableCell><Badge variant="outline">{product.category}</Badge></TableCell>
              <TableCell>{formatCurrency(product.price)}</TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="icon" onClick={() => { setSelectedProduct(product); setFormOpen(true); }}>
                  <Edit className="h-4 w-4" />
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete the product "{product.name}". This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(product.id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// Inquiries Management View
function InquiriesView() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const inquiriesQuery = useMemoFirebase(() => query(collection(firestore, 'contactInquiries'), orderBy('submittedAt', 'desc')), [firestore]);
  const { data: inquiries, isLoading } = useCollection<WithId<ContactInquiry>>(inquiriesQuery);

  const handleStatusChange = async (inquiryId: string, newStatus: string) => {
    const result = await updateInquiryStatus(inquiryId, newStatus);
    if (result.success) {
      toast({ title: 'Success', description: result.message });
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  };

  if (isLoading) return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin" /></div>;

  return (
    <Accordion type="single" collapsible className="w-full space-y-4">
      {inquiries?.map(inquiry => (
        <AccordionItem value={inquiry.id} key={inquiry.id} className="border rounded-md">
           <AccordionTrigger className="p-4 hover:no-underline text-left">
              <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <div className="flex-grow basis-60">
                      <div className="font-medium truncate">{inquiry.name}</div>
                      <div className="text-sm text-muted-foreground truncate">{inquiry.subject}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                      <div className="hidden text-xs text-muted-foreground sm:block">
                          {inquiry.submittedAt.toDate().toLocaleString()}
                      </div>
                      <Select
                          defaultValue={inquiry.status}
                          onValueChange={(newStatus) => handleStatusChange(inquiry.id, newStatus)}
                          onClick={(e) => e.stopPropagation()}
                      >
                          <SelectTrigger className="w-[150px] h-9">
                            <div className="flex items-center gap-2">
                              <span className={`h-2 w-2 rounded-full ${inquiryStatusColors[inquiry.status]}`}></span>
                              <SelectValue />
                            </div>
                          </SelectTrigger>
                          <SelectContent>
                            {['new', 'in progress', 'resolved'].map(status => (
                              <SelectItem key={status} value={status}>
                                <div className="flex items-center gap-2">
                                  <span className={`h-2 w-2 rounded-full ${inquiryStatusColors[status]}`}></span>
                                  <span className="capitalize">{status}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                  </div>
              </div>
           </AccordionTrigger>
           <AccordionContent className="p-4 border-t">
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{inquiry.message}</p>
              <a href={`mailto:${inquiry.email}`} className="text-sm text-secondary hover:underline mt-4 inline-block">Reply to {inquiry.email}</a>
           </AccordionContent>
        </AccordionItem>
      ))}
       {inquiries?.length === 0 && (
          <div className="text-center text-muted-foreground py-16">
            No inquiries found.
          </div>
        )}
    </Accordion>
  );
}

// Subscriptions Management View
function SubscriptionsView() {
  const firestore = useFirestore();
  // Remove orderBy from the query to avoid needing a composite index
  const subscriptionsQuery = useMemoFirebase(() => query(collectionGroup(firestore, 'subscriptions')), [firestore]);
  const { data: subscriptions, isLoading } = useCollection<WithId<Subscription>>(subscriptionsQuery);
  
  const usersQuery = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const { data: users } = useCollection<UserProfile>(usersQuery);
  const userMap = useMemo(() => new Map(users?.map(u => [u.id, u.email])), [users]);

  // Sort on the client-side
  const sortedSubscriptions = useMemo(() => {
    if (!subscriptions) return [];
    return [...subscriptions].sort((a, b) => b.createdAt.toDate().getTime() - a.createdAt.toDate().getTime());
  }, [subscriptions]);
  
  const formatDate = (timestamp?: any) => {
    if (!timestamp) return 'N/A';
    return timestamp.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (isLoading) return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin" /></div>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead>Plan</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Trial Ends</TableHead>
          <TableHead>Renews/Ends</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedSubscriptions.map(sub => (
          <TableRow key={sub.id}>
            <TableCell>{userMap.get(sub.userId) || sub.userId}</TableCell>
            <TableCell><Badge variant="outline" className="capitalize">{sub.tier}</Badge></TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${subscriptionStatusColors[sub.status]}`}></span>
                <span className="capitalize">{sub.status}</span>
              </div>
            </TableCell>
            <TableCell>{formatDate(sub.trialEndsAt)}</TableCell>
            <TableCell>{formatDate(sub.endsAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

// Plans Management View
function PlansView() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { formatCurrency } = useCurrency();
  const plansQuery = useMemoFirebase(() => query(collection(firestore, 'plans'), orderBy('price', 'asc')), [firestore]);
  const { data: plans, isLoading } = useCollection<WithId<Plan>>(plansQuery);
  const [isFormOpen, setFormOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<WithId<Plan> | null>(null);

  const handleDelete = async (planId: string) => {
    const result = await deletePlan(planId);
     if (result.success) {
      toast({ title: 'Success', description: result.message });
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  }

  if (isLoading) return <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin" /></div>;

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedPlan(null)}>Create Plan</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl max-h-[90dvh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedPlan ? 'Edit Plan' : 'Create New Plan'}</DialogTitle>
            </DialogHeader>
            <PlanForm plan={selectedPlan as PlanFormData | null} onFinished={() => setFormOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Plan</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Paystack Code</TableHead>
            <TableHead>Popular</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {plans?.map(plan => (
            <TableRow key={plan.id}>
              <TableCell className="font-medium">{plan.name}</TableCell>
              <TableCell>{formatCurrency(plan.price)}</TableCell>
              <TableCell className="font-mono text-xs">{plan.paystackPlanCode}</TableCell>
              <TableCell>{plan.isPopular ? <Star className="h-4 w-4 text-yellow-500" /> : 'No'}</TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="icon" onClick={() => { setSelectedPlan(plan); setFormOpen(true); }}>
                  <Edit className="h-4 w-4" />
                </Button>
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete the plan "{plan.name}". This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(plan.id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}


export default function AdminDashboard() {
  return (
    <Tabs defaultValue="users">
      <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <TabsTrigger value="users"><Users className="mr-2" />Users</TabsTrigger>
        <TabsTrigger value="orders"><ShoppingCart className="mr-2" />Orders</TabsTrigger>
        <TabsTrigger value="products"><Package className="mr-2" />Products</TabsTrigger>
        <TabsTrigger value="inquiries"><Mail className="mr-2" />Inquiries</TabsTrigger>
        <TabsTrigger value="subscriptions"><CreditCard className="mr-2" />Subscriptions</TabsTrigger>
        <TabsTrigger value="plans"><Star className="mr-2" />Plans</TabsTrigger>
      </TabsList>
      <TabsContent value="users" className="mt-6">
        <UsersView />
      </TabsContent>
      <TabsContent value="orders" className="mt-6">
        <OrdersView />
      </TabsContent>
      <TabsContent value="products" className="mt-6">
        <ProductsView />
      </TabsContent>
      <TabsContent value="inquiries" className="mt-6">
        <InquiriesView />
      </TabsContent>
      <TabsContent value="subscriptions" className="mt-6">
        <SubscriptionsView />
      </TabsContent>
       <TabsContent value="plans" className="mt-6">
        <PlansView />
      </TabsContent>
    </Tabs>
  );
}
