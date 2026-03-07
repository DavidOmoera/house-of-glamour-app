import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  // Using an inline SVG for the logo to replace the previous text-based one.
  // This ensures the brand logo is consistently displayed everywhere.
  // The colors are hardcoded to match the brand logo precisely.
  return (
    <Link href="/" className={cn("flex items-center", className)}>
      <div className="w-40" aria-label="House of Glamour Logo">
        <svg viewBox="0 0 174 72" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Black part of the house shape */}
          <path d="M42.8 60V28L86.5 0V60H42.8Z" fill="#18181B" />
          {/* Red part of the house shape */}
          <path d="M86.5 60V0L130.2 28V60H86.5Z" fill="#B91C1C" />
          
          {/* Swoosh across the logo */}
          <path d="M21 52 Q 86.5 40, 152.5 52" stroke="#18181B" strokeWidth="2.5" fill="none" />
          
          {/* Letters H & G */}
          <text 
            x="72" 
            y="53" 
            fontFamily="Playfair Display, serif" 
            fontSize="30" 
            fill="white"
            fontWeight="700"
          >
            H
          </text>
          <text 
            x="101" 
            y="53" 
            fontFamily="Playfair Display, serif" 
            fontSize="30" 
            fill="white"
            fontWeight="700"
          >
            G
          </text>
          <circle cx="101" cy="46" r="1.5" fill="white" />

          {/* Bottom Text "HOUSE OF GLAMOUR" */}
          <text 
            x="86.5" 
            y="68" 
            textAnchor="middle" 
            fontFamily="Playfair Display, serif" 
            fontSize="9" 
            fill="#18181B" 
            letterSpacing="0.1em"
            fontWeight="600"
          >
            HOUSE OF GLAMOUR
          </text>
          <line x1="43" y1="70" x2="130" y2="70" stroke="#B91C1C" strokeWidth="1" />
        </svg>
      </div>
    </Link>
  );
}
