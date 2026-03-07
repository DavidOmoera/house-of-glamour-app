
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, LogIn } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import Logo from '@/components/logo';
import { UserNav } from '@/components/auth/user-nav';
import { cn } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { CartSheet } from '../cart/cart-sheet';
import { ThemeToggle } from '../theme-toggle';
import { useUser } from '@/firebase';
import { Separator } from '../ui/separator';
import LocationDisplay from '../location-display';
import { useAdmin } from '@/hooks/use-admin';

const navLinks = [
  { href: '/collections/all', label: 'Collections' },
  { href: '/bespoke-assistant', label: 'Bespoke Assistant' },
  { href: '/style-assistant', label: 'Doam AI Style Assistant' },
  { href: '/academy', label: 'Fashion Academy' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/contact', label: 'Contact' },
];

export default function Header() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useUser();
  const { isAdmin } = useAdmin();

  const displayedNavLinks = isAdmin
    ? navLinks.filter((link) => link.href !== '/pricing')
    : navLinks;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-36 items-center">
        <Logo />
        <nav className="hidden md:flex md:ml-6 gap-6 text-sm font-medium">
          {displayedNavLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'transition-colors hover:text-secondary',
                pathname?.startsWith(link.href) ? 'text-secondary' : 'text-muted-foreground'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end gap-2 sm:gap-4">
          <LocationDisplay />
          <ThemeToggle />
          <CartSheet />
          <UserNav />
          <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex flex-col">
                <SheetHeader>
                  <SheetTitle>
                    <Logo />
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-8 flex flex-col gap-6 text-lg font-medium">
                  {displayedNavLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        'transition-colors hover:text-secondary',
                        pathname?.startsWith(link.href) ? 'text-secondary' : 'text-foreground'
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto">
                  <Separator />
                  <div className="mt-6">
                    {!user ? (
                      <Button asChild className="w-full" size="lg" onClick={() => setIsMobileMenuOpen(false)}>
                        <Link href="/login">
                          <LogIn className="mr-2" />
                          Login / Sign Up
                        </Link>
                      </Button>
                    ) : null}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
