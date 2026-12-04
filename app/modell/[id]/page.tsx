import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Entry } from "@/data/types";
import { MODALITY_META } from "@/data/types";
import { dataMeta } from "@/data/timeline";
import { DetailSection, DetailShell, ReleaseRow } from "@/components/DetailShell";
import { StructuredData } from "@/components/StructuredData";
import { daysBetween, domainOf } from "@/lib/metrics";
import {
  RELEASES,
  clip,
  dateLabel,
  hasHousePage,
  housePath,
  modalityNeighbours,
  releaseById,
  sameHouse,
  sameMonth,
} from "@/lib/pages";
import { modelGraph } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";
import { MODALITY_COLOR, modalityTint } from "@/lib/ui";

// Every release is known at build time; anything else is a 404, not a render.
export const dynamicParams = false;

export function generateStaticParams() {
  return RELEASES.map((e) => ({ id: e.id }));
}

function pageTitle(e: Entry): string {
  // `house`, not `org`: org is verbatim credit ("Alibaba (Qwen)") and nests badly in a title.
  return `${e.name} (${e.house}): Release am ${dateLabel(e)}`;
}

function pageDescription(e: Entry): string {
  return clip(`${dateLabel(e)}: ${e.capability}`, 158);
}

export async function generateMetadata(
  props: PageProps<"/modell/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;
  const e = releaseById(id);
  if (!e) return {};
  const path = `/modell/${e.id}`;
  return {
    title: `${pageTitle(e)} — Die Beschleunigung`,
    description: pageDescription(e),
    // Explicit, or the page would inherit the root canonical and point at `/`.
    alternates: { canonical: path },
    openGraph: {
      title: pageTitle(e),
      description: pageDescription(e),
      url: path,
      type: "article",
    },
  };
}

function gap(a: Entry, b: Entry): string {
  const d = Math.abs(daysBetween(a.date, b.date));
  return d === 1 ? "1 Tag" : `${d} Tage`;
}

export default async function ModelPage(props: PageProps<"/modell/[id]">) {
  const { id } = await props.params;
  const e = releaseById(id);
  if (!e) notFound();

  const path = `/modell/${e.id}`;
  const color = MODALITY_COLOR[e.modality];
  const modality = MODALITY_META[e.modality];
  const houseHref = hasHousePage(e.house) ? housePath(e.house) : undefined;
  const { prev, next } = modalityNeighbours(e);
  const fromHouse = sameHouse(e);
  const month = sameMonth(e);

  return (
    <DetailShell
      crumbs={[
        { label: "Zeitstrahl", href: "/" },
        houseHref ? { label: e.house, href: houseHref } : { label: "KI-Labore", href: "/haus" },
        { label: e.name },
      ]}
      kicker={`${modality.label} · ${dateLabel(e)}`}
      title={e.name}
      citeTitle={`${e.name} (${e.org}), ${dateLabel(e)}`}
      path={path}
      lastVerified={dataMeta.lastVerified}
    >
      <StructuredData
        json={modelGraph({
          entry: e,
          path,
          title: pageTitle(e),
          description: pageDescription(e),
          houseUrl: houseHref ? `${SITE_URL}${houseHref}` : undefined,
          lastVerifiedISO: dataMeta.lastVerifiedISO,
        })}
      />

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span
          className="rounded-full px-2.5 py-[2px] font-mono text-[10px] uppercase tracking-widest"
          style={{ background: modalityTint(e.modality, 0.16), color }}
        >
          {modality.short}
        </span>
        <span
          className="rounded-full px-2.5 py-[2px] font-mono text-[10px] uppercase tracking-widest"
          style={
            e.license === "open"
              ? { background: color, color: "var(--paper)" }
              : { border: `1px solid ${color}`, color }
          }
        >
          {e.license === "open" ? "Offene Gewichte" : "Geschlossen"}
        </span>
        {e.disputed ? (
          <span className="font-mono text-[10px] uppercase tracking-widest text-video">
            ⚠ Datum unbestätigt
          </span>
        ) : null}
      </div>

      {/* Facts first, as a definition list: it is what a citing engine lifts. */}
      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
        <dt className="font-mono text-xs uppercase tracking-wide text-ink-faint">Labor</dt>
        <dd className="text-ink">
          {houseHref ? (
            <Link
              href={houseHref}
              className="text-brand-deep underline decoration-1 underline-offset-4 transition-opacity hover:opacity-70"
            >
              {e.org}
            </Link>
          ) : (
            e.org
          )}
        </dd>
        <dt className="font-mono text-xs uppercase tracking-wide text-ink-faint">Datum</dt>
        <dd className="text-ink">
          <time dateTime={e.date}>{dateLabel(e)}</time>
        </dd>
        <dt className="font-mono text-xs uppercase tracking-wide text-ink-faint">Modalität</dt>
        <dd className="text-ink">{modality.label}</dd>
        <dt className="font-mono text-xs uppercase tracking-wide text-ink-faint">Lizenz</dt>
        <dd className="text-ink">
          {e.license === "open" ? "Offene Gewichte" : "Proprietär (geschlossen)"}
        </dd>
      </dl>

      <p
        className="mt-8 border-l-2 pl-4 text-lg font-medium leading-relaxed text-ink"
        style={{ borderColor: color }}
      >
        {e.capability}
      </p>

      {e.whyItMattered ? (
        <DetailSection kicker="Einordnung" title="Warum es zählte">
          <p>{e.whyItMattered}</p>
          {e.firstOfKind ? (
            <p
              className="mt-4 inline-block rounded-sm px-3 py-1.5 text-[14px] font-medium leading-tight"
              style={{ background: modalityTint(e.modality, 0.14), color }}
            >
              ★ {e.firstOfKind}
            </p>
          ) : null}
        </DetailSection>
      ) : null}

      {e.note ? (
        <p
          className="mt-6 rounded-sm border px-3 py-2 text-[14px] leading-snug"
          style={{
            borderColor: "var(--c-video)",
            color: "var(--c-video)",
            background: "rgba(210,105,30,0.06)",
          }}
        >
          ⓘ {e.note}
        </p>
      ) : null}

      <DetailSection kicker="Belege" title="Primärquellen">
        <ul className="space-y-2">
          {e.sources.map((url) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="break-all text-brand-deep underline decoration-1 underline-offset-4 transition-opacity hover:opacity-70"
              >
                {domainOf(url)} ↗
              </a>
              <span className="ml-2 break-all font-mono text-[11px] text-ink-faint">
                {url}
              </span>
            </li>
          ))}
        </ul>
        {e.verificationNote ? (
          <p className="mt-4 text-[14px] leading-relaxed text-ink-soft">
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-faint">
              Prüfnotiz:{" "}
            </span>
            {e.verificationNote}
          </p>
        ) : null}
      </DetailSection>

      {prev || next ? (
        <DetailSection kicker={modality.label} title="Davor und danach">
          <ul className="space-y-5">
            {prev ? (
              <ReleaseRow entry={prev} aside={`${gap(prev, e)} vorher`} />
            ) : null}
            {next ? (
              <ReleaseRow entry={next} aside={`${gap(e, next)} später`} />
            ) : null}
          </ul>
        </DetailSection>
      ) : null}

      {month.length ? (
        <DetailSection
          kicker="Gleicher Monat"
          title={`Ebenfalls im ${dateLabel({ date: e.date.slice(0, 7), datePrecision: "month" })}`}
        >
          <ul className="space-y-5">
            {month.map((m) => (
              <ReleaseRow key={m.id} entry={m} />
            ))}
          </ul>
        </DetailSection>
      ) : null}

      {fromHouse.length ? (
        <DetailSection kicker={e.house} title={`Mehr von ${e.house}`}>
          <ul className="space-y-5">
            {fromHouse.map((m) => (
              <ReleaseRow key={m.id} entry={m} showOrg={false} />
            ))}
          </ul>
          {houseHref ? (
            <p className="mt-6">
              <Link
                href={houseHref}
                className="text-brand-deep underline decoration-2 underline-offset-4 transition-opacity hover:opacity-70"
              >
                Alle Releases von {e.house} →
              </Link>
            </p>
          ) : null}
        </DetailSection>
      ) : null}
    </DetailShell>
  );
}
