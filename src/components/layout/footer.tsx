
import Link from 'next/link';
import { Phone, Mail } from 'lucide-react';
import Logo from '../logo';

const navLinks = [
  { href: '/collections/bespoke', label: 'Bespoke' },
  { href: '/collections/ready-to-wear', label: 'Ready to Wear' },
  { href: '/collections/wedding-guest', label: 'Wedding Guest' },
  { href: '/academy', label: 'Fashion Academy' },
  { href: '/contact', label: 'Contact Us' },
];

// Mock social links
const socials = [
  { name: 'Instagram', href: 'https://www.instagram.com/houseofglamourbygbemi/' },
  { name: 'Facebook', href: '#' },
  { name: 'Pinterest', href: '#' },
];

export default function Footer() {
  return (
    <footer className="bg-card text-card-foreground border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-8">
          <div className="md:col-span-4 lg:col-span-2">
            <Logo />
            <p className="mt-4 text-muted-foreground max-w-sm">
              All things fashion. Bespoke, Ready to wear, and Wedding guest attire.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold tracking-wider uppercase">Collections</h3>
            <ul className="mt-4 space-y-2">
              {navLinks.slice(0, 3).map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-muted-foreground hover:text-secondary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold tracking-wider uppercase">Company</h3>
            <ul className="mt-4 space-y-2">
              {navLinks.slice(3).map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-muted-foreground hover:text-secondary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold tracking-wider uppercase">Contact</h3>
            <ul className="mt-4 space-y-2 text-muted-foreground">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-secondary" />
                <a href="tel:08034501188" className="hover:text-secondary transition-colors">08034501188</a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-secondary" />
                <a href="tel:08092486173" className="hover:text-secondary transition-colors">08092486173</a>
              </li>
               <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-secondary" />
                <a href="mailto:info@houseofglamourfashion.com" className="hover:text-secondary transition-colors">Email Us</a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-border/50 flex flex-col md:flex-row justify-between items-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} House Of Glamour. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            {socials.map((social) => (
              <Link key={social.name} href={social.href} className="hover:text-secondary transition-colors" target="_blank" rel="noopener noreferrer">
                {social.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
