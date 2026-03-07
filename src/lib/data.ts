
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

// NOTE: The application now fetches product data directly from the Firestore database.
// This data is kept here for reference or for seeding the database.
export const products: Product[] = [
  {
    id: 'rtw-001',
    name: 'The Midnight Bloom Gown',
    category: 'ready-to-wear',
    price: 750,
    description: 'A stunning silk gown with a floral pattern that seems to float on air. Perfect for evening events.',
    details: ['100% Mulberry Silk', 'Hand-sewn embellishments', 'Floor length', 'Dry clean only'],
    images: ['rtw-1'],
    featured: true,
  },
  {
    id: 'rtw-002',
    name: 'The Onyx Power Suit',
    category: 'ready-to-wear',
    price: 890,
    description: 'Command attention with this impeccably tailored pantsuit. A modern classic for the powerful woman.',
    details: ['Italian wool blend', 'Double-breasted blazer', 'High-waisted trousers', 'Satin lining'],
    images: ['rtw-2'],
  },
  {
    id: 'rtw-003',
    name: 'The Ethereal Blouse',
    category: 'ready-to-wear',
    price: 420,
    description: 'A versatile and elegant blouse with delicate lace details and a flowing silhouette.',
    details: ['Viscose and silk blend', 'French lace inserts', 'Button-up front', 'Hand wash'],
    images: ['rtw-3'],
  },
  {
    id: 'bespoke-001',
    name: 'Custom Couture Gown',
    category: 'bespoke',
    price: 0, // Price on inquiry
    description: 'A masterpiece of design, created just for you. From initial sketch to final fitting, experience true bespoke luxury.',
    details: ['Fabric of your choice', 'Personalized design consultation', 'Made-to-measure', 'Unlimited fittings'],
    images: ['bespoke-1'],
    featured: true,
  },
  {
    id: 'bespoke-002',
    name: 'The Signature Jacket',
    category: 'bespoke',
    price: 0, // Price on inquiry
    description: 'Design a one-of-a-kind jacket that reflects your personal style. Choose from the finest materials and details.',
    details: ['Choice of tweed, leather, or cashmere', 'Custom hardware and lining', 'Expertly tailored', 'Monogramming available'],
    images: ['bespoke-2'],
  },
  {
    id: 'bespoke-003',
    name: 'Your Dream Evening Dress',
    category: 'bespoke',
    price: 0, // Price on inquiry
    description: 'For the most special occasions, a dress that is uniquely yours. Let our artisans bring your vision to life.',
    details: ['Consult with our head designer', 'Exquisite hand-detailing', 'Sourced from the world\'s finest mills', 'A true heirloom piece'],
    images: ['bespoke-3'],
  },
  {
    id: 'wg-001',
    name: 'The Garden Party Dress',
    category: 'wedding-guest',
    price: 650,
    description: 'A breathtakingly beautiful dress, perfect for celebrating love. Its sophisticated cut ensures you look your best.',
    details: ['Embroidered tulle', 'Midi length', 'Concealed zip fastening', 'Fully lined'],
    images: ['wedding-1'],
    featured: true,
  },
  {
    id: 'wg-002',
    name: 'The Ruby Cocktail Dress',
    category: 'wedding-guest',
    price: 580,
    description: 'A vibrant and elegant choice for an evening wedding reception. The structured silhouette is both modern and timeless.',
    details: ['Bonded crepe fabric', 'Asymmetrical neckline', 'Knee length', 'Designed for a close fit'],
    images: ['wedding-2'],
  },
  {
    id: 'wg-003',
    name: 'The Peony Floral Gown',
    category: 'wedding-guest',
    price: 720,
    description: 'Make an entrance in this show-stopping floral gown. Ideal for black-tie or formal weddings.',
    details: ['Printed organza', 'Full-length A-line skirt', 'Delicate spaghetti straps', 'Dry clean only'],
    images: ['wedding-3'],
  },
];

// MOCK PRODUCT FOR TESTING
export const mockProductForTesting: Product = {
  id: 'mock-product-test-001',
  name: 'Test Product - Silk Scarf',
  category: 'ready-to-wear',
  price: 5000, // Price in Naira
  description: 'A beautiful silk scarf for testing payment functionality. This is not a real product and will not be shipped.',
  details: ['100% Mock Silk', 'For testing purposes only'],
  images: ['rtw-1'], // Using an existing placeholder image
  availableSizes: ['One Size'],
  featured: false,
};
