"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { CadenceBucket, Granularity } from "@/lib/metrics";
import { MODALITY_ORDER, MODALITY_META } from "@/data/types";
import { MODALITY_COLOR } from "@/lib/ui";

const PERIOD = {
  quarter: { toggle: "Quartal", one: "ein Quartal" },
  month: { toggle: "Monat", one: "ein Monat" },
} as const;

export function CadenceChart({
  quarters,
  months,
}: {
  quarters: CadenceBucket[];
  months: CadenceBucket[];
}) {
  const [granularity, setGranularity] = useState<Granularity>("quarter");
  const monthly = granularity === "month";
  const buckets = monthly ? months : quarters;
  const scroller = useRef<HTMLDivElement>(null);

  // On narrow screens the months scroll sideways: open on the newest ones.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [granularity]);

  const max = Math.max(1, ...buckets.map((b) => b.total));

  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="border-t border-ink pt-6">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-ink-faint">
          Release-Takt
        </p>
        <h2 className="font-display mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-5xl">
          Bemerkenswerte Releases pro {PERIOD[granularity].toggle}
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Jeder Balken ist {PERIOD[granularity].one}, gestapelt nach Modalität. Die Form ist
          die Geschichte: Was früher ein paar Mal im Jahr kam, kommt heute alle
          paar Wochen.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        {/* Color legend */}
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {MODALITY_ORDER.map((m) => (
            <span key={m} className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-ink-soft">
              <span className="h-3 w-3 rounded-sm" style={{ background: MODALITY_COLOR[m] }} />
              {MODALITY_META[m].short}
            </span>
          ))}
        </div>

        <div
          className="flex items-center overflow-hidden rounded-full border border-rule"
          role="group"
          aria-label="Zeitraum"
        >
          {(["quarter", "month"] as Granularity[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGranularity(g)}
              aria-pressed={granularity === g}
              className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest transition-colors"
              style={{
                background: granularity === g ? "var(--ink)" : "transparent",
                color: granularity === g ? "var(--paper)" : "var(--ink-faint)",
              }}
            >
              {PERIOD[g].toggle}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div ref={scroller} className="mt-8 overflow-x-auto overflow-y-hidden pb-3">
        <motion.div
          key={granularity}
          className={`flex gap-[3px] ${monthly ? "min-w-[720px] sm:gap-[3px]" : "sm:gap-1.5"}`}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.3 }}
        >
          {buckets.map((b, i) => {
            const isFirstOfYear = b.period === 1 || i === 0;
            const barHeight = (b.total / max) * 100;
            return (
              <div key={b.key} className="flex min-w-0 flex-1 flex-col">
                <div className="flex h-[clamp(200px,34vh,330px)] flex-col justify-end">
                  <motion.div
                    className="relative flex w-full flex-col overflow-hidden rounded-t-[2px]"
                    style={{ height: `${barHeight}%`, transformOrigin: "bottom" }}
                    variants={{
                      hidden: { scaleY: 0, opacity: 0.5 },
                      shown: { scaleY: 1, opacity: 1 },
                    }}
                    transition={{
                      duration: 0.5,
                      delay: (i / buckets.length) * 0.9,
                      ease: "easeOut",
                    }}
                  >
                    {MODALITY_ORDER.map((m) => {
                      const v = b.byModality[m];
                      if (!v) return null;
                      const seg = (v / b.total) * 100;
                      return (
                        <div
                          key={m}
                          title={`${b.label} · ${MODALITY_META[m].short}: ${v}`}
                          style={{ height: `${seg}%`, background: MODALITY_COLOR[m] }}
                        />
                      );
                    })}
                  </motion.div>
                </div>
                {/* Month initial, then the year tick */}
                {monthly ? (
                  <div
                    aria-hidden
                    className="mt-2 text-center font-mono text-[9px] leading-none text-ink-faint"
                  >
                    {b.label.charAt(0)}
                  </div>
                ) : null}
                <div className={`h-4 whitespace-nowrap leading-4 ${monthly ? "mt-1" : "mt-2 text-center"}`}>
                  {isFirstOfYear ? (
                    <span className="font-mono text-[10px] tracking-wider text-ink-faint">
                      {b.year}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>

      <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-ink-faint">
        Jeder Balken = {PERIOD[granularity].one} · gestapelt nach Modalität · 2026 läuft noch
        {monthly ? <span className="sm:hidden"> · seitlich wischen für ältere Monate</span> : null}
      </p>
    </section>
  );
}
