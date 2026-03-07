
'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { upsertPlan } from '@/app/actions/admin';
import { useToast } from '@/hooks/use-toast';
import { PlanFormData } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.preprocess((a) => parseFloat(z.string().parse(a)), z.number().nonnegative('Price must be a positive number')),
  features: z.string().min(10, 'Please list at least one feature.'),
  paystackPlanCode: z.string().min(3, 'Paystack plan code is required'),
  isPopular: z.boolean().default(false),
});

type FormValues = Omit<PlanFormData, 'features' | 'currency'> & {
  features: string;
};

interface PlanFormProps {
  plan?: PlanFormData | null;
  onFinished: () => void;
}

export function PlanForm({ plan, onFinished }: PlanFormProps) {
  const { toast } = useToast();
  const { register, handleSubmit, control, formState: { errors, isSubmitting }, reset } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      features: '',
      paystackPlanCode: '',
      isPopular: false,
    }
  });
  
  useEffect(() => {
    if (plan) {
      reset({
        ...plan,
        features: Array.isArray(plan.features) ? plan.features.join('\n') : (plan.features || ''),
      });
    } else {
       reset({
        id: undefined,
        name: '',
        description: '',
        price: 0,
        features: '',
        paystackPlanCode: '',
        isPopular: false,
      });
    }
  }, [plan, reset]);

  const onSubmit = async (data: any) => {
    const result = await upsertPlan(data);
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
        <Label htmlFor="name">Plan Name</Label>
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
            <Label htmlFor="paystackPlanCode">Paystack Plan Code</Label>
            <Input id="paystackPlanCode" {...register('paystackPlanCode')} placeholder="PLN_..."/>
            {errors.paystackPlanCode && <p className="text-destructive text-sm mt-1">{errors.paystackPlanCode.message}</p>}
        </div>
      </div>
      
      <div className="grid gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...register('description')} />
        {errors.description && <p className="text-destructive text-sm mt-1">{errors.description.message}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="features">Features (one per line)</Label>
        <Textarea 
          id="features" 
          {...register('features')} 
          placeholder="Unlimited AI Generations&#x0a;Priority Support"
          rows={4}
        />
        {errors.features && <p className="text-destructive text-sm mt-1">{errors.features.message as string}</p>}
      </div>
      
      <div className="flex items-center gap-2">
         <Controller
            name="isPopular"
            control={control}
            render={({ field }) => (
                <Checkbox
                    id="isPopular"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                />
            )}
        />
        <Label htmlFor="isPopular" className="font-normal">Mark as Popular</Label>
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
