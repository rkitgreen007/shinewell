"use client";

import { MapPin, Star, Clock, CalendarPlus } from "lucide-react";
import type { Salon, SalonService } from "@/lib/types";

interface SalonCardProps {
  salon: Salon;
  onSelectService: (salon: Salon, service: SalonService) => void;
}

export default function SalonCard({ salon, onSelectService }: SalonCardProps) {
  return (
    <div className="overflow-hidden rounded-3xl border border-neutral-800 bg-charcoal transition hover:border-shine/50">
      <div className="relative h-52 w-full overflow-hidden">
        <img
          src={salon.imageUrl}
          alt={salon.name}
          className="h-full w-full object-cover transition duration-500 hover:scale-105"
        />
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/85 px-3 py-1 text-xs font-bold text-shine backdrop-blur-md">
          <Star className="h-3.5 w-3.5 fill-shine" />
          {salon.rating.toFixed(1)}
          <span className="text-neutral-400">({salon.reviewsCount})</span>
        </div>
      </div>

      <div className="p-6">
        <div className="flex flex-wrap gap-1.5">
          {salon.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-shine-soft px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-shine"
            >
              {tag}
            </span>
          ))}
        </div>

        <h3 className="mt-3 text-xl font-extrabold text-white">{salon.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-400">
          <MapPin className="h-4 w-4 text-shine" /> {salon.address}
        </p>

        <div className="mt-5 space-y-2.5 border-t border-neutral-800 pt-4">
          {salon.services.slice(0, 3).map((srv) => (
            <div
              key={srv.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-obsidian p-3 transition hover:bg-graphite"
            >
              <div>
                <p className="text-sm font-bold text-white">{srv.title}</p>
                <p className="flex items-center gap-1 text-xs text-neutral-400">
                  <Clock className="h-3 w-3" /> {srv.durationMinutes} min
                </p>
              </div>
              <button
                onClick={() => onSelectService(salon, srv)}
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-shine px-3.5 py-2 text-xs font-extrabold text-black transition hover:bg-shine-hover"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                €{srv.price}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
