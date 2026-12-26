"use client";

import { useState } from "react";
import { Search, MapPin, ShoppingBag, Sparkles } from "lucide-react";
import Navbar from "./Navbar";
import SalonCard from "./SalonCard";
import BookingModal from "./BookingModal";
import CartDrawer from "./CartDrawer";
import { createCartAndAdd, addToCart, removeFromCart } from "@/lib/queries";
import type { Salon, SalonService, ShopProduct, ShopifyCart, CartAttribute } from "@/lib/types";

interface Props {
  initialSalons: Salon[];
  shopProducts: ShopProduct[];
}

const CATEGORIES = ["Tutti", "Parrucchiere", "Colore", "Make-Up", "Unghie", "Viso", "Barber"];
const CITIES = ["Tutte", "Torino", "Milano", "Roma", "Firenze", "Bologna"];

export default function MarketplaceClient({ initialSalons, shopProducts }: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tutti");
  const [city, setCity] = useState("Tutte");

  const [cart, setCart] = useState<ShopifyCart | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const [selectedBooking, setSelectedBooking] = useState<{
    salon: Salon;
    service: SalonService;
  } | null>(null);

  const filteredSalons = initialSalons.filter((s) => {
    const matchCity = city === "Tutte" || s.city.toLowerCase() === city.toLowerCase();
    const matchCat = category === "Tutti" || s.tags.includes(category);
    const matchText =
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.city.toLowerCase().includes(search.toLowerCase()) ||
      s.services.some((srv) => srv.title.toLowerCase().includes(search.toLowerCase()));
    return matchCity && matchCat && matchText;
  });

  const handleAddToShopify = async (variantId: string, attributes: CartAttribute[] = []) => {
    try {
      const updated = cart
        ? await addToCart(cart.id, variantId, 1, attributes)
        : await createCartAndAdd(variantId, 1, attributes);
      setCart(updated);
      setCartOpen(true);
    } catch {
      // Local fallback preview if Shopify credentials aren't set yet
      const mockLine = {
        id: Math.random().toString(36).slice(2),
        variantId,
        title: selectedBooking?.service.title || "Prodotto Beauty",
        quantity: 1,
        price: selectedBooking?.service.price || "38.00",
        currencyCode: "EUR",
        attributes,
      };
      setCart((prev) => ({
        id: prev?.id || "demo-cart",
        checkoutUrl: "#checkout-shopify",
        totalQuantity: (prev?.totalQuantity || 0) + 1,
        subtotalAmount: (
          parseFloat(prev?.subtotalAmount || "0") + parseFloat(mockLine.price)
        ).toFixed(2),
        currencyCode: "EUR",
        lines: [...(prev?.lines || []), mockLine],
      }));
      setCartOpen(true);
    }
  };

  const handleRemoveLine = async (lineId: string) => {
    if (!cart) return;
    if (cart.id === "demo-cart") {
      const next = cart.lines.filter((l) => l.id !== lineId);
      setCart({
        ...cart,
        lines: next,
        totalQuantity: next.length,
        subtotalAmount: next.reduce((acc, i) => acc + parseFloat(i.price), 0).toFixed(2),
      });
      return;
    }
    const updated = await removeFromCart(cart.id, lineId);
    setCart(updated);
  };

  return (
    <div className="min-h-screen bg-obsidian">
      <Navbar cartCount={cart?.totalQuantity || 0} onOpenCart={() => setCartOpen(true)} />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-neutral-800 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-shine/40 bg-shine-soft px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-shine">
            <Sparkles className="h-3.5 w-3.5" /> La piattaforma beauty n°1 in Italia
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl">
            Prenota il tuo stile in un click con{" "}
            <span className="text-shine">shinewell.ai</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-neutral-400 sm:text-lg">
            Scopri i migliori parrucchieri, make-up artist e centri estetici vicino a te.
            Prenotazione immediata 24/7 e shop professionale powered by Shopify.
          </p>

          {/* Search Bar */}
          <div className="mx-auto mt-10 flex max-w-3xl flex-col gap-3 rounded-2xl border border-neutral-700 bg-charcoal p-2.5 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 px-3">
              <Search className="h-5 w-5 text-shine" />
              <input
                type="text"
                placeholder="Cerca servizio, salone o make-up artist..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent py-2 text-sm text-white placeholder-neutral-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 border-t border-neutral-800 px-3 pt-2 sm:border-l sm:border-t-0 sm:pt-0">
              <MapPin className="h-4 w-4 text-shine" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="bg-transparent py-2 text-sm font-semibold text-white focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c} className="bg-charcoal">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Categories */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  category === cat
                    ? "bg-shine text-black"
                    : "border border-neutral-800 bg-charcoal text-neutral-300 hover:border-shine"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SALONS */}
      <section id="saloni" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black text-white">Saloni & Artist in Evidenza</h2>
            <p className="mt-1 text-sm text-neutral-400">
              {filteredSalons.length} studi disponibili per la prenotazione immediata
            </p>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredSalons.map((salon) => (
            <SalonCard
              key={salon.id}
              salon={salon}
              onSelectService={(s, srv) => setSelectedBooking({ salon: s, service: srv })}
            />
          ))}
        </div>
      </section>

      {/* SHOPIFY BEAUTY SHOP */}
      <section
        id="shop"
        className="border-t border-neutral-800 bg-charcoal/50 px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-black text-white">
            Beauty <span className="text-shine">Shop</span> Ufficiale
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Prodotti professionali selezionati dai nostri artisti • Checkout sicuro Shopify
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {shopProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-obsidian"
              >
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="h-56 w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-bold uppercase text-shine">
                    {product.vendor}
                  </span>
                  <h3 className="mt-1 font-bold text-white">{product.title}</h3>
                  <p className="mt-1 flex-1 text-xs text-neutral-400">{product.description}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-extrabold text-white">€{product.price}</span>
                    <button
                      onClick={() => handleAddToShopify(product.variantId)}
                      className="flex items-center gap-1.5 rounded-xl bg-shine px-4 py-2 text-xs font-extrabold text-black transition hover:bg-shine-hover"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Aggiungi
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {selectedBooking && (
        <BookingModal
          salon={selectedBooking.salon}
          service={selectedBooking.service}
          onClose={() => setSelectedBooking(null)}
          onConfirmBooking={handleAddToShopify}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onRemoveItem={handleRemoveLine}
      />
    </div>
  );
}
