import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Modality } from "@/data/types";
import { MODALITY_META } from "@/data/types";
import { dataMeta } from "@/data/timeline";
import { DetailSection, DetailShell, ReleaseRow } from "@/components/DetailShell";
import { StructuredData } from "@/components/StructuredData";
import { logoSrc } from "@/lib/logos";
import {
  HOUSES_WITH_PAGE,
  type House,
  dateLabel,
  houseBySlug,
  housePath,
  modelPath,
} from "@/lib/pages";
import { providerCountry, providerDomain } from "@/lib/providers";
import { houseGraph } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return HOUSES_WITH_PAGE.map((h) => ({ slug: h.slug }));
}

const COUNTRY_DE: Record<string, string> = {
  US: "USA",
  CN: "China",
  FR: "Frankreich",
  DE: "Deutschland",
  GB: "Großbritannien",
  JP: "Japan",
  IL: "Israel",
  CA: "Kanada",
  AE: "Vereinigte Arabische Emirate",
  KR: "Südkorea",
};

function pageTitle(h: House): string {
  return `${h.house}: alle KI-Releases seit 2022`;
}

function summary(h: House): string {
  const n = h.releases.length;
  const open = h.releases.filter((e) => e.license === "open").length;
  const first = h.releases[0];
  const last = h.releases[n - 1];
  return (
    `${n} primärgeprüfte Releases von ${h.house} zwischen ${dateLabel(first)} und ${dateLabel(last)}` +
    (open ? `, davon ${open} mit offenen Gewichten.` : ", alle proprietär.") +
    ` Neuestes: ${last.name}.`
  );
}

export async function generateMetadata(
  props: PageProps<"/haus/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const h = houseBySlug(slug);
  if (!h) return {};
  const path = housePath(h.house);
  return {
    title: `${pageTitle(h)} — Die Beschleunigung`,
    description: summary(h),
    alternates: { canonical: path },
    openGraph: {
      title: pageTitle(h),
      description: summary(h),
      url: path,
      type: "website",
    },
  };
}

export default async function HousePage(props: PageProps<"/haus/[slug]">) {
  const { slug } = await props.params;
  const h = houseBySlug(slug);
  if (!h) notFound();

  const path = housePath(h.house);
  const newestFirst = [...h.releases].reverse();
  const domain = providerDomain(h.house);
  const country = providerCountry(h.house);
  const byModality = (Object.keys(MODALITY_META) as Modality[])
    .map((m) => ({ m, n: h.releases.filter((e) => e.modality === m).length }))
    .filter((x) => x.n > 0);
  const firsts = h.releases.filter((e) => e.firstOfKind);
  const idx = HOUSES_WITH_PAGE.findIndex((x) => x.slug === h.slug);
  const neighbours = HOUSES_WITH_PAGE.filter((x) => x.slug !== h.slug).slice(
    Math.max(0, idx - 4),
    Math.max(0, idx - 4) + 8,
  );

  return (
    <DetailShell
      crumbs={[
        { label: "Zeitstrahl", href: "/" },
        { label: "KI-Labore", href: "/haus" },
        { label: h.house },
      ]}
      kicker={`KI-Labor${country ? ` · ${COUNTRY_DE[country] ?? country}` : ""}`}
      title={pageTitle(h)}
      citeTitle={pageTitle(h)}
      path={path}
      lastVerified={dataMeta.lastVerified}
    >
      <StructuredData
        json={houseGraph({
          house: h.house,
          path,
          title: pageTitle(h),
          description: summary(h),
          domain: domain || undefined,
          list: newestFirst,
          modelUrl: (e) => `${SITE_URL}${modelPath(e.id)}`,
          lastVerifiedISO: dataMeta.lastVerifiedISO,
        })}
      />

      <div className="mt-6 flex items-center gap-3">
        {domain ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoSrc(h.house)}
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded-[4px]"
          />
        ) : null}
        <p className="text-lg font-medium leading-relaxed text-ink">{summary(h)}</p>
      </div>

      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
        <dt className="font-mono text-xs uppercase tracking-wide text-ink-faint">Releases</dt>
        <dd className="text-ink">{h.releases.length}</dd>
        <dt className="font-mono text-xs uppercase tracking-wide text-ink-faint">Modalitäten</dt>
        <dd className="text-ink">
          {byModality.map((x) => `${MODALITY_META[x.m].label} (${x.n})`).join(" · ")}
        </dd>
        {country ? (
          <>
            <dt className="font-mono text-xs uppercase tracking-wide text-ink-faint">Sitz</dt>
            <dd className="text-ink">{COUNTRY_DE[country] ?? country}</dd>
          </>
        ) : null}
        {domain ? (
          <>
            <dt className="font-mono text-xs uppercase tracking-wide text-ink-faint">Web</dt>
            <dd>
              <a
                href={`https://${domain}`}
                target="_blank"
                rel="noreferrer"
                className="text-brand-deep underline decoration-1 underline-offset-4 transition-opacity hover:opacity-70"
              >
                {domain} ↗
              </a>
            </dd>
          </>
        ) : null}
      </dl>

      <DetailSection kicker="Chronik" title={`Alle ${h.releases.length} Releases, neueste zuerst`}>
        <ul className="space-y-6">
          {newestFirst.map((e) => (
            <ReleaseRow key={e.id} entry={e} showOrg={e.org !== h.house} />
          ))}
        </ul>
      </DetailSection>

      {firsts.length ? (
        <DetailSection kicker="Erstmalig" title={`Was ${h.house} als Erstes konnte`}>
          <ul className="list-disc space-y-2 pl-5">
            {firsts.map((e) => (
              <li key={e.id}>
                <Link
                  href={modelPath(e.id)}
                  className="font-medium text-ink underline decoration-rule underline-offset-4 hover:text-brand-deep"
                >
                  {e.name}
                </Link>{" "}
                ({dateLabel(e)}): {e.firstOfKind}
              </li>
            ))}
          </ul>
        </DetailSection>
      ) : null}

      <DetailSection kicker="Vergleich" title="Weitere KI-Labore">
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {neighbours.map((x) => (
            <li key={x.slug}>
              <Link
                href={housePath(x.house)}
                className="text-brand-deep underline decoration-1 underline-offset-4 transition-opacity hover:opacity-70"
              >
                {x.house}
              </Link>{" "}
              <span className="font-mono text-[11px] text-ink-faint">{x.releases.length}</span>
            </li>
          ))}
          <li>
            <Link
              href="/haus"
              className="font-medium text-brand-deep underline decoration-2 underline-offset-4 transition-opacity hover:opacity-70"
            >
              Alle Labore →
            </Link>
          </li>
        </ul>
      </DetailSection>
    </DetailShell>
  );
}
