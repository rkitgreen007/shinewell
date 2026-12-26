"use client";

import { useEffect, useState } from "react";
import { X, Calendar, Clock, UserCheck, CheckCircle2 } from "lucide-react";
import type { Salon, SalonService, CartAttribute } from "@/lib/types";

interface BookingModalProps {
  salon: Salon;
  service: SalonService;
  onClose: () => void;
  onConfirmBooking: (variantId: string, attributes: CartAttribute[]) => Promise<void>;
}

const TIME_SLOTS = ["09:30", "10:15", "11:00", "12:00", "14:00", "15:30", "16:30", "18:00"];
const STYLISTS = ["Qualsiasi professionista", "Giulia Conti", "Marco Bellini", "Sofia Ferri"];

export default function BookingModal({
  salon,
  service,
  onClose,
  onConfirmBooking,
}: BookingModalProps) {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("10:15");
  const [stylist, setStylist] = useState(STYLISTS[0]);
  const [occupied, setOccupied] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/bookings?salon=${encodeURIComponent(salon.name)}&date=${date}`)
      .then((r) => r.json())
      .then((d) => setOccupied(d.occupiedSlots || []))
      .catch(() => setOccupied([]));
  }, [salon.name, date]);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onConfirmBooking(service.variantId, [
        { key: "_Salone", value: salon.name },
        { key: "_Città", value: salon.city },
        { key: "_Data", value: date },
        { key: "_Ora", value: time },
        { key: "_Staff", value: stylist },
        { key: "_Durata", value: `${service.durationMinutes} min` },
      ]);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-neutral-800 bg-charcoal p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between border-b border-neutral-800 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-shine">{salon.name}</p>
            <h3 className="mt-1 text-xl font-bold text-white">{service.title}</h3>
            <p className="mt-1 text-sm text-neutral-400">
              {service.durationMinutes} min •{" "}
              <span className="font-semibold text-white">€{service.price}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-graphite p-2 text-neutral-400 transition hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Date Picker */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-200">
              <Calendar className="h-4 w-4 text-shine" /> Seleziona la data
            </label>
            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-neutral-700 bg-obsidian px-4 py-3 text-white focus:border-shine focus:outline-none"
            />
          </div>

          {/* Time Slots */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-200">
              <Clock className="h-4 w-4 text-shine" /> Scegli un orario disponibile
            </label>
            <div className="grid grid-cols-4 gap-2">
              {TIME_SLOTS.map((slot) => {
                const isTaken = occupied.includes(slot);
                const isSelected = time === slot;
                return (
                  <button
                    key={slot}
                    disabled={isTaken}
                    onClick={() => setTime(slot)}
                    className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                      isTaken
                        ? "cursor-not-allowed border-neutral-800 bg-neutral-900 text-neutral-600 line-through"
                        : isSelected
                        ? "border-shine bg-shine text-black"
                        : "border-neutral-700 bg-obsidian text-white hover:border-shine"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Staff Picker */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-neutral-200">
              <UserCheck className="h-4 w-4 text-shine" /> Preferenza Staff
            </label>
            <select
              value={stylist}
              onChange={(e) => setStylist(e.target.value)}
              className="w-full rounded-xl border border-neutral-700 bg-obsidian px-4 py-3 text-white focus:border-shine focus:outline-none"
            >
              {STYLISTS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          disabled={loading}
          onClick={handleSubmit}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-shine py-4 text-base font-extrabold text-black transition hover:bg-shine-hover disabled:opacity-50"
        >
          <CheckCircle2 className="h-5 w-5" />
          {loading ? "Aggiunta in corso..." : `Conferma e aggiungi (€${service.price})`}
        </button>
      </div>
    </div>
  );
}
