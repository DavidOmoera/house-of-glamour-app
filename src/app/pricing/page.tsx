
import { Check, Sparkles, Star } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const plans = [
  {
    name: 'Free',
    price: 'N0',
    period: '/ month',
    description: 'Get a taste of our AI-powered fashion tools.',
    features: [
      '10 total AI generations',
      'Save your favorite creations',
      'Standard support',
    ],
    cta: 'You are on this plan',
    isCurrent: true,
  },
  {
    name: 'Pro',
    price: 'N10,000',
    period: '/ month',
    description: 'Unlock unlimited potential for your creative vision.',
    features: [
      'Unlimited AI generations',
      'Priority access to new AI features',
      'Enhanced image quality',
      'Priority support',
    ],
    cta: 'Upgrade to Pro',
    isPopular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'Tailored solutions for brands and creative agencies.',
    features: [
      'Everything in Pro',
      'Dedicated account manager',
      'API access for integrations',
      'Custom model training',
      'Team accounts',
    ],
    cta: 'Contact Sales',
  },
];

export default function PricingPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <Sparkles className="mx-auto h-12 w-12 text-secondary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Find Your Perfect Plan</h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          Unlock unlimited creativity with our Pro plan or get tailored solutions with Enterprise. Start with a 2-week free trial on us.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start max-w-5xl mx-auto">
        {plans.map((plan) => (
          <Card key={plan.name} className={cn('flex flex-col h-full', plan.isPopular && 'border-primary shadow-2xl relative')}>
            {plan.isPopular && (
              <div className="absolute -top-4 right-4 bg-primary text-primary-foreground text-xs font-bold py-1 px-3 rounded-full flex items-center gap-1">
                <Star className="w-3 h-3"/>
                POPULAR
              </div>
            )}
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-4xl font-bold">{plan.price}</span>
                {plan.period && <span className="text-muted-foreground">{plan.period}</span>}
              </div>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <ul className="space-y-4">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-1" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full" size="lg" variant={plan.isPopular ? 'default' : 'secondary'} disabled={plan.isCurrent}>
                {/* In a real app, this would link to a checkout flow */}
                <Link href="#">{plan.cta}</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
