import Link from "next/link";
import type { Entry } from "@/data/types";
import { MODALITY_META } from "@/data/types";
import { CLUSTERS } from "@/lib/clusters";
import { clip, dateLabel, modelPath } from "@/lib/pages";
import { LICENSE, SITE_URL } from "@/lib/site";
import { MODALITY_COLOR } from "@/lib/ui";

/**
 * Static chrome for the per-release and per-house pages — same register as
 * the cluster pages: no client components, nothing hidden behind a click, so
 * every fact on the page is in the server HTML.
 */
export function DetailShell({
  crumbs,
  kicker,
  title,
  children,
  citeTitle,
  path,
  lastVerified,
}: {
  crumbs: { label: string; href?: string }[];
  kicker: React.ReactNode;
  title: string;
  children: React.ReactNode;
  citeTitle: string;
  path: string;
  lastVerified: string;
}) {
  return (
    <main className="mx-auto max-w-3xl px-6 pb-32 pt-20">
      <nav aria-label="Brotkrumen">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
          {crumbs.map((c, i) => (
            <li key={c.label} className="flex items-center gap-2">
              {i > 0 ? <span aria-hidden>›</span> : null}
              {c.href ? (
                <Link
                  href={c.href}
                  className="text-brand-deep transition-opacity hover:opacity-70"
                >
                  {i === 0 ? `← ${c.label}` : c.label}
                </Link>
              ) : (
                <span aria-current="page">{c.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <header className="mt-8">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-deep">
          {kicker}
        </p>
        <h1 className="font-display mt-3 text-4xl font-bold leading-tight tracking-tight md:text-6xl">
          {title}
        </h1>
      </header>

      {children}

      <section className="mt-14 border-t border-rule pt-8">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-ink-faint">
          Methode
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
          Diese Seite ist ein Ausschnitt aus einem handkuratierten Datensatz
          fähigkeitsverändernder Releases generativer KI. Jedes Datum ist gegen
          eine Primärquelle geprüft (Ankündigung, Paper oder Release-Notes des
          Labors); unbestätigte Daten sind als solche markiert. Stand der letzten
          Verifikation: {lastVerified}.{" "}
          <Link
            href="/api-docs"
            className="text-brand-deep underline decoration-2 underline-offset-4 transition-opacity hover:opacity-70"
          >
            Gesamter Datensatz als JSON-API
          </Link>
        </p>
        <pre className="mt-5 overflow-x-auto rounded-xl border border-rule bg-paper-2 p-5 font-mono text-[13px] leading-relaxed text-ink">
          <code>{`${citeTitle} — ${LICENSE.attribution}\n${SITE_URL}${path}`}</code>
        </pre>
      </section>

      <nav className="mt-14 border-t border-rule pt-8">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-ink-faint">
          Weiter
        </p>
        <ul className="mt-4 space-y-3">
          <li>
            <Link
              href="/"
              className="font-display text-xl font-semibold tracking-tight text-brand-deep underline decoration-1 underline-offset-4 transition-opacity hover:opacity-70"
            >
              Der ganze Zeitstrahl
            </Link>
          </li>
          <li>
            <Link
              href="/haus"
              className="font-display text-xl font-semibold tracking-tight text-brand-deep underline decoration-1 underline-offset-4 transition-opacity hover:opacity-70"
            >
              Alle KI-Labore im Vergleich
            </Link>
          </li>
          {CLUSTERS.map((c) => (
            <li key={c.path}>
              <Link
                href={c.path}
                className="font-display text-xl font-semibold tracking-tight text-brand-deep underline decoration-1 underline-offset-4 transition-opacity hover:opacity-70"
              >
                {c.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-16 font-mono text-[11px] uppercase tracking-widest text-ink-faint">
        KI-Zeitstrahl von snipKI · the KI Enablement Company
      </p>
    </main>
  );
}

/** Kicker + h2 pair for a section of a detail page. */
export function DetailSection({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-12 border-t border-rule pt-8">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-ink-faint">
        {kicker}
      </p>
      <h2 className="font-display mt-2 text-2xl font-bold tracking-tight md:text-3xl">
        {title}
      </h2>
      <div className="mt-4 text-[15px] leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

/** One release as a linked list row: date, name, lab, modality, one line. */
export function ReleaseRow({
  entry: e,
  showOrg = true,
  aside,
}: {
  entry: Entry;
  showOrg?: boolean;
  aside?: React.ReactNode;
}) {
  const color = MODALITY_COLOR[e.modality];
  return (
    <li className="border-l-2 pl-4" style={{ borderColor: color }}>
      <p className="font-mono text-[11px] uppercase tracking-wide text-ink-faint">
        {dateLabel(e)} · {MODALITY_META[e.modality].short} ·{" "}
        {e.license === "open" ? "Offen" : "Geschlossen"}
        {e.disputed ? " · ⚠ Datum unbestätigt" : ""}
        {aside ? <> · {aside}</> : null}
      </p>
      <Link
        href={modelPath(e.id)}
        className="font-display text-lg font-semibold leading-tight text-ink underline decoration-rule decoration-1 underline-offset-4 transition-colors hover:text-brand-deep"
      >
        {e.name}
      </Link>
      {showOrg ? (
        <span className="ml-2 font-mono text-[11px] uppercase tracking-wide text-ink-faint">
          {e.org}
        </span>
      ) : null}
      <p className="mt-1 text-[14px] leading-snug text-ink-soft">{clip(e.capability, 200)}</p>
    </li>
  );
}
