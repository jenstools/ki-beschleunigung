import type { Entry } from "@/data/types";
import { MODALITY_META, MODALITY_ORDER } from "@/data/types";
import { formatDate, dayNumber, monthYear } from "@/lib/metrics";
import { MODALITY_COLOR } from "@/lib/ui";
import { isoMinusDays, recentEntries } from "@/lib/recent";

/** How many rows show before the rest folds into "alle anzeigen". */
const VISIBLE = 8;
const WINDOW_DAYS = 30;

/**
 * "Neu seit …" — the entry point for returning visitors: every release of the
 * last 30 days in one compact list, each row a jump into its card in the
 * timeline. Server-rendered on purpose: the links and names sit in the HTML,
 * and the overflow uses a native <details>, so nothing here needs JS.
 */
export function NeuSeit({ entries, anchorISO }: { entries: Entry[]; anchorISO: string }) {
  const recent = recentEntries(entries, anchorISO, WINDOW_DAYS);
  if (recent.length === 0) return null;

  const since = formatDate(isoMinusDays(anchorISO, WINDOW_DAYS - 1), "day");
  const counts = MODALITY_ORDER.map((m) => ({
    m,
    n: recent.filter((e) => e.modality === m).length,
  })).filter((c) => c.n > 0);
  const open = recent.filter((e) => e.license === "open").length;

  const head = recent.slice(0, VISIBLE);
  const tail = recent.slice(VISIBLE);

  return (
    <section id="neu" className="scroll-mt-6 py-20" aria-labelledby="neu-heading">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="border-t border-ink pt-6">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-brand-deep">
            <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-brand-deep" />
            Neu seit {since}
          </p>
          <h2
            id="neu-heading"
            className="font-display mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-5xl"
          >
            {recent.length} Releases in {WINDOW_DAYS} Tagen.
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
            Was zuletzt dazugekommen ist, das Neueste zuerst. Ein Klick springt
            zur Karte in der Zeitachse.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-widest text-ink-faint">
            {counts.map((c) => (
              <span key={c.m} className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full" style={{ background: MODALITY_COLOR[c.m] }} />
                {c.n} {MODALITY_META[c.m].short}
              </span>
            ))}
            <span>· {open} offen</span>
          </div>
        </div>

        <ol className="mt-8 border-t border-rule">
          {head.map((e) => (
            <Row key={e.id} entry={e} />
          ))}
        </ol>

        {tail.length > 0 ? (
          <details className="group">
            <summary className="cursor-pointer list-none border-b border-rule py-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-brand-deep hover:text-ink [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">+ {tail.length} weitere anzeigen</span>
              <span className="hidden group-open:inline">− weniger anzeigen</span>
            </summary>
            <ol>
              {tail.map((e) => (
                <Row key={e.id} entry={e} />
              ))}
            </ol>
          </details>
        ) : null}

        <a
          href="#timeline"
          className="mt-6 inline-block font-mono text-[11px] font-semibold uppercase tracking-widest text-ink-soft underline decoration-rule underline-offset-4 hover:text-ink"
        >
          Zur ganzen Zeitachse ↓
        </a>
      </div>
    </section>
  );
}

function Row({ entry: e }: { entry: Entry }) {
  const color = MODALITY_COLOR[e.modality];
  return (
    <li className="border-b border-rule">
      <a
        href={`#${e.id}`}
        className="group grid grid-cols-[44px_1fr_auto] items-baseline gap-3 py-3 transition-colors hover:bg-paper-2 sm:grid-cols-[56px_1fr_auto] sm:gap-5 sm:px-2"
        aria-label={`${e.name} (${e.org}), ${formatDate(e.date, e.datePrecision)}: in der Zeitachse ansehen`}
      >
        <span className="text-right">
          <span className="font-display block text-xl font-bold leading-none text-ink">
            {dayNumber(e.date, e.datePrecision)}
          </span>
          <span className="mt-1 block font-mono text-[9px] uppercase tracking-wider text-ink-faint">
            {monthYear(e.date)}
          </span>
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            <span aria-hidden className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
            <span className="font-display truncate text-lg font-semibold leading-tight text-ink">
              {e.name}
            </span>
          </span>
          <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-wide text-ink-faint">
            {e.org} · {MODALITY_META[e.modality].short} · {e.license === "open" ? "Offen" : "Geschlossen"}
          </span>
        </span>
        <span aria-hidden className="font-mono text-sm text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-brand-deep">
          →
        </span>
      </a>
    </li>
  );
}
