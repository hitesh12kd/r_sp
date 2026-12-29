"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn, formatDateOnly } from "@/lib/utils";

interface DatePickerFieldProps {
  value: string; // YYYY-MM-DD or ""
  onChange: (isoDate: string) => void;
  error?: string;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function DatePickerField({ value, onChange, error }: DatePickerFieldProps) {
  const [open, setOpen] = React.useState(false);
  const initialMonth = value ? Number(value.split("-")[1]) - 1 : 0; // Jan 2027
  const [month, setMonth] = React.useState<number>(
    Number.isFinite(initialMonth) ? Math.min(11, Math.max(0, initialMonth)) : 0
  );
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", onOutsideClick);
    }
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, [open]);

  const year = 2027;
  const firstDayOfWeek = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const handleSelectDay = (day: number) => {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(
      2,
      "0"
    )}`;
    onChange(iso);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={cn(
            "flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border bg-[#140b23]/70 px-4 py-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc496]/60",
            error
              ? "border-[#e07a94]/70"
              : open
                ? "border-[#dfc496]/60"
                : "border-white/15 hover:border-[#dfc496]/38"
          )}
        >
          <span className={value ? "text-[#f7f2ec]" : "text-[#a99cb5]"}>
            {value ? formatDateOnly(value) : "Choose a date in 2027"}
          </span>
          <Calendar className="h-4 w-4 shrink-0 text-[#dfc496]/85" />
        </button>
      </div>

      {/* Accessible native fallback for screen readers / quick keyboard typing */}
      <input
        type="date"
        min="2027-01-01"
        max="2027-12-31"
        value={value}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v);
          if (v.startsWith("2027-")) {
            const m = Number(v.split("-")[1]) - 1;
            if (m >= 0 && m <= 11) setMonth(m);
          }
        }}
        aria-label="Preferred date in 2027"
        className="sr-only"
      />

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Choose a date in 2027"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 right-0 z-30 mt-2 rounded-2xl border border-[#dfc496]/25 bg-[#180e28]/96 p-4 shadow-[0_24px_60px_rgba(5,2,12,0.82)] backdrop-blur-xl"
          >
            {/* Month switcher */}
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                disabled={month === 0}
                onClick={() => setMonth((m) => Math.max(0, m - 1))}
                aria-label="Previous month"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 text-[#e7ddd4] transition hover:border-[#dfc496]/45 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <p className="font-serif text-lg tracking-wide text-[#f7f2ec]">
                {MONTH_NAMES[month]} <span className="text-[#dfc496]">{year}</span>
              </p>

              <button
                type="button"
                disabled={month === 11}
                onClick={() => setMonth((m) => Math.min(11, m + 1))}
                aria-label="Next month"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 text-[#e7ddd4] transition hover:border-[#dfc496]/45 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Weekday labels */}
            <div className="mb-1.5 grid grid-cols-7 text-center">
              {WEEKDAYS.map((wd) => (
                <span
                  key={wd}
                  className="py-1 text-[10px] font-medium tracking-[0.14em] text-[#b8a4d9]/70 uppercase"
                >
                  {wd}
                </span>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <span key={`empty-${idx}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(
                  day
                ).padStart(2, "0")}`;
                const selected = value === iso;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => handleSelectDay(day)}
                    aria-label={formatDateOnly(iso)}
                    aria-pressed={selected}
                    className={cn(
                      "flex h-9 w-full cursor-pointer items-center justify-center rounded-lg text-xs tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc496]/70",
                      selected
                        ? "bg-[#dfc496] font-semibold text-[#180e28] shadow-[0_4px_14px_rgba(223,196,150,0.35)]"
                        : "text-[#ece3da] hover:bg-white/10"
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p className="mt-1.5 text-xs text-[#f09bb0]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
