"use client";

import Link from "next/link";
import { ShoppingBag, Sparkles, User } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export default function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-800 bg-obsidian/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-shine text-black">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-white">
            shinewell<span className="text-shine">.ai</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-neutral-300 md:flex">
          <a href="#saloni" className="transition hover:text-shine">
            Saloni
          </a>
          <a href="#shop" className="transition hover:text-shine">
            Shop Prodotti
          </a>
          <a href="#pro" className="transition hover:text-shine">
            Per Professionisti
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 rounded-full border border-neutral-700 bg-charcoal px-4 py-2.5 text-sm font-semibold text-white transition hover:border-shine"
          >
            <ShoppingBag className="h-4 w-4 text-shine" />
            <span className="hidden sm:inline">Carrello</span>
            {cartCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-shine text-xs font-bold text-black">
                {cartCount}
              </span>
            )}
          </button>

          <Link
            href="/#pro"
            className="hidden items-center gap-2 rounded-full bg-shine px-5 py-2.5 text-sm font-bold text-black transition hover:bg-shine-hover sm:flex"
          >
            <User className="h-4 w-4" />
            Aggiungi Salone
          </Link>
        </div>
      </div>
    </header>
  );
}
