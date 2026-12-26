"use client";

import { X, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import type { ShopifyCart } from "@/lib/types";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: ShopifyCart | null;
  onRemoveItem: (lineId: string) => void;
}

export default function CartDrawer({ isOpen, onClose, cart, onRemoveItem }: CartDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-neutral-800 bg-charcoal p-6">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-shine" />
            <h2 className="text-lg font-bold text-white">Il tuo Carrello & Prenotazioni</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-graphite p-2 text-neutral-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto py-6">
          {!cart || cart.lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-neutral-500">
              <ShoppingBag className="mb-3 h-12 w-12 opacity-30" />
              <p className="text-sm">Il carrello è vuoto. Prenota un trattamento o aggiungi un prodotto.</p>
            </div>
          ) : (
            cart.lines.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-neutral-800 bg-obsidian p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-white">{item.title}</h4>
                    <p className="mt-0.5 text-sm font-semibold text-shine">
                      €{item.price} × {item.quantity}
                    </p>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="text-neutral-500 transition hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {item.attributes.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.attributes.map((attr) => (
                      <span
                        key={attr.key}
                        className="rounded-md bg-graphite px-2 py-1 text-xs text-neutral-300"
                      >
                        <strong className="text-shine">{attr.key.replace("_", "")}:</strong>{" "}
                        {attr.value}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {cart && cart.lines.length > 0 && (
          <div className="border-t border-neutral-800 pt-5">
            <div className="mb-4 flex items-center justify-between text-base">
              <span className="text-neutral-400">Subtotale</span>
              <span className="text-xl font-extrabold text-white">€{cart.subtotalAmount}</span>
            </div>
            <a
              href={cart.checkoutUrl}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-shine py-4 text-base font-extrabold text-black transition hover:bg-shine-hover"
            >
              Procedi al Checkout Shopify <ArrowRight className="h-5 w-5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
