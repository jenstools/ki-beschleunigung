"use client";

import { Fragment, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Entry } from "@/data/types";
import { MODALITY_META, MODALITY_ORDER } from "@/data/types";
import { formatDate, oneYearBefore } from "@/lib/metrics";
import { modelPath } from "@/lib/paths";
import { MODALITY_COLOR } from "@/lib/ui";

/** How many releases each row names. */
const PER_MODALITY = 3;

/** The date never changes while the page is open, so there is nothing to subscribe to. */
const noSubscribe = () => () => {};

/** The visitor's local calendar day as YYYY-MM-DD. */
function localToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function VorEinemJahr({
  entries,
  fallbackToday,
}: {
  entries: Entry[];
  /** Used for the server render; the browser then swaps in the real date. */
  fallbackToday: string;
}) {
  const today = useSyncExternalStore(noSubscribe, localToday, () => fallbackToday);
  const then = oneYearBefore(today);

  const { columns, since } = useMemo(() => {
    const releases = entries
      .filter((e) => e.kind !== "personal")
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const after = releases.filter((e) => e.date > then);
    return {
      since: after.length,
      columns: MODALITY_ORDER.map((m) => ({
        m,
        latest: releases
          .filter((e) => e.modality === m && e.date <= then)
          .slice(0, PER_MODALITY),
        since: after.filter((e) => e.modality === m).length,
      })),
    };
  }, [entries, then]);

  return (
    <section id="vor-einem-jahr" className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-ink pt-4">
        <h2 className="font-display text-2xl font-bold tracking-tight">Heute vor einem Jahr</h2>
        <p className="font-mono text-[11px] uppercase tracking-widest text-ink-faint">
          {formatDate(then, "day")} · seitdem {since} Releases
        </p>
      </div>

      <dl className="mt-3">
        {columns.map((c) => (
          <div
            key={c.m}
            className="grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-x-3 border-t border-rule-soft py-2"
          >
            <dt
              className="font-mono text-[11px] font-bold uppercase tracking-widest"
              style={{ color: MODALITY_COLOR[c.m] }}
            >
              {MODALITY_META[c.m].short}
            </dt>
            <dd className="text-[15px] leading-snug text-ink">
              {c.latest.map((e, i) => (
                <Fragment key={e.id}>
                  {i > 0 && <span className="text-ink-faint"> · </span>}
                  <Link
                    href={modelPath(e.id)}
                    prefetch={false}
                    className="underline-offset-4 hover:underline"
                  >
                    {e.name}
                  </Link>
                </Fragment>
              ))}
            </dd>
            <dd className="font-mono text-[11px] text-ink-faint" title="Releases seitdem">
              +{c.since}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
