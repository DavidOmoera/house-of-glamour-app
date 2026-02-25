import { products, Product } from '@/lib/data';
import ProductCard from '@/components/collections/product-card';
import { notFound } from 'next/navigation';

type Category = 'all' | 'bespoke' | 'ready-to-wear' | 'wedding-guest';

const categoryDetails: Record<Category, { title: string; description: string }> = {
  all: {
    title: 'All Collections',
    description: 'Explore our full range of bespoke, ready-to-wear, and wedding guest attire.',
  },
  bespoke: {
    title: 'Bespoke Collection',
    description: 'Experience true luxury with a garment crafted exclusively for you.',
  },
  'ready-to-wear': {
    title: 'Ready-to-Wear',
    description: 'Discover our latest seasonal collections, available for immediate purchase.',
  },
  'wedding-guest': {
    title: 'Wedding Guest Attire',
    description: 'Find the perfect ensemble for celebrating in style.',
  },
};

export default function CollectionPage({ params }: { params: { category: Category } }) {
  const { category } = params;

  if (!categoryDetails[category]) {
    notFound();
  }

  const filteredProducts =
    category === 'all'
      ? products
      : products.filter((p) => p.category === category);
  
  const { title, description } = categoryDetails[category];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">{title}</h1>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">{description}</p>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <h2 className="text-2xl font-semibold mb-2">Coming Soon</h2>
          <p className="text-muted-foreground">New pieces for this collection are being crafted.</p>
        </div>
      )}
    </div>
  );
}

export async function generateStaticParams() {
  const categories = ['all', 'bespoke', 'ready-to-wear', 'wedding-guest'];
  return categories.map((category) => ({
    category,
  }));
}
