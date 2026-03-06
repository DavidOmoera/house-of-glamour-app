
'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { upsertProduct } from '@/app/actions/admin';
import { useToast } from '@/hooks/use-toast';
import { ProductFormData } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.preprocess((a) => parseFloat(z.string().parse(a)), z.number().nonnegative('Price must be a positive number')),
  category: z.enum(['ready-to-wear', 'bespoke', 'wedding-guest']),
  details: z.string().transform(val => val.split('\n').filter(Boolean)),
  images: z.array(z.string()).default(['rtw-1']), // Default image, should be improved
  featured: z.boolean().default(false),
  availableSizes: z.string().optional().transform(val => val ? val.split(',').map(s => s.trim()).filter(Boolean) : []),
});

interface ProductFormProps {
  product?: ProductFormData | null;
  onFinished: () => void;
}

export function ProductForm({ product, onFinished }: ProductFormProps) {
  const { toast } = useToast();
  const { register, handleSubmit, control, formState: { errors, isSubmitting }, reset } = useForm<ProductFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: product ? {
      ...product,
      details: product.details.join('\n'),
      availableSizes: product.availableSizes?.join(', ')
    } : {
      name: '',
      description: '',
      price: 0,
      category: 'ready-to-wear',
      featured: false,
      details: '',
      images: ['rtw-1'],
      availableSizes: ''
    }
  });
  
  useEffect(() => {
    const defaultValues = product ? {
      ...product,
      details: Array.isArray(product.details) ? product.details.join('\n') : product.details,
      availableSizes: product.availableSizes?.join(', ')
    } : {
      name: '',
      description: '',
      price: 0,
      category: 'ready-to-wear',
      featured: false,
      details: '',
      images: ['rtw-1'],
      availableSizes: ''
    };
    reset(defaultValues as any);
  }, [product, reset]);

  const onSubmit = async (data: any) => {
    const result = await upsertProduct(data);
    if (result.success) {
      toast({ title: 'Success', description: result.message });
      onFinished();
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register('name')} />
        {errors.name && <p className="text-destructive text-sm mt-1">{errors.name.message}</p>}
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="grid gap-2">
            <Label htmlFor="price">Price (in Naira)</Label>
            <Input id="price" type="number" step="0.01" {...register('price')} />
            {errors.price && <p className="text-destructive text-sm mt-1">{errors.price.message as string}</p>}
        </div>
        <div className="grid gap-2">
            <Label htmlFor="category">Category</Label>
            <Controller
                name="category"
                control={control}
                render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                    <SelectItem value="ready-to-wear">Ready-to-Wear</SelectItem>
                    <SelectItem value="bespoke">Bespoke</SelectItem>
                    <SelectItem value="wedding-guest">Wedding Guest</SelectItem>
                    </SelectContent>
                </Select>
                )}
            />
            {errors.category && <p className="text-destructive text-sm mt-1">{errors.category.message}</p>}
        </div>
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} />
        {errors.description && <p className="text-destructive text-sm mt-1">{errors.description.message}</p>}
      </div>

       <div className="grid gap-2">
        <Label htmlFor="details">Details (one per line)</Label>
          <Textarea id="details" {...register('details')} placeholder="100% Silk&#x0a;Hand-sewn&#x0a;Dry clean only" />
          {errors.details && <p className="text-destructive text-sm mt-1">{errors.details.message as string}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="availableSizes">Available Sizes (comma-separated)</Label>
        <Input id="availableSizes" {...register('availableSizes')} placeholder="S, M, L, XL" />
        {errors.availableSizes && <p className="text-destructive text-sm mt-1">{errors.availableSizes.message as string}</p>}
      </div>

      <div className="flex items-center gap-2">
         <Controller
            name="featured"
            control={control}
            render={({ field }) => (
                <Checkbox
                    id="featured"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                />
            )}
        />
        <Label htmlFor="featured" className="font-normal">Featured Product</Label>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onFinished}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save changes
        </Button>
      </div>
    </form>
  );
}
