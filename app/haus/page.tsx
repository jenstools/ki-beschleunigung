import type { Metadata } from "next";
import Link from "next/link";
import { dataMeta } from "@/data/timeline";
import { DetailShell } from "@/components/DetailShell";
import { StructuredData } from "@/components/StructuredData";
import { HOUSES, RELEASES, dateLabel, hasHousePage, housePath, modelPath } from "@/lib/pages";
import { houseIndexGraph } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

const PATH = "/haus";
const TITLE = "Alle KI-Labore: wer wie viele Releases veröffentlicht hat";
const DESCRIPTION =
  `${HOUSES.length} KI-Labore, ${RELEASES.length} primärgeprüfte Releases generativer KI seit 2022 — ` +
  "sortiert nach Anzahl, mit dem jeweils neuesten Modell und offenen Gewichten.";

export const metadata: Metadata = {
  title: `${TITLE} — Die Beschleunigung`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH, type: "website" },
};

/** Where a house links: its own page, or straight to its only release. */
function hrefFor(h: (typeof HOUSES)[number]): string {
  return hasHousePage(h.house) ? housePath(h.house) : modelPath(h.releases[0].id);
}

export default function HouseIndexPage() {
  return (
    <DetailShell
      crumbs={[{ label: "Zeitstrahl", href: "/" }, { label: "KI-Labore" }]}
      kicker="Wer baut die Beschleunigung"
      title={TITLE}
      citeTitle={TITLE}
      path={PATH}
      lastVerified={dataMeta.lastVerified}
    >
      <StructuredData
        json={houseIndexGraph({
          path: PATH,
          title: TITLE,
          description: DESCRIPTION,
          items: HOUSES.map((h) => ({ name: h.house, url: `${SITE_URL}${hrefFor(h)}` })),
          lastVerifiedISO: dataMeta.lastVerifiedISO,
        })}
      />

      <p className="mt-6 border-l-2 border-brand-deep pl-4 text-lg font-medium leading-relaxed text-ink">
        {DESCRIPTION}
      </p>

      <div className="mt-10 overflow-x-auto">
        <table className="w-full border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b border-rule font-mono text-[11px] uppercase tracking-wide text-ink-faint">
              <th className="py-2 pr-4 font-normal">Labor</th>
              <th className="py-2 pr-4 text-right font-normal">Releases</th>
              <th className="py-2 pr-4 text-right font-normal">Offen</th>
              <th className="py-2 font-normal">Neuestes</th>
            </tr>
          </thead>
          <tbody>
            {HOUSES.map((h) => {
              const last = h.releases[h.releases.length - 1];
              const open = h.releases.filter((e) => e.license === "open").length;
              return (
                <tr key={h.slug} id={h.slug} className="border-b border-rule-soft align-top">
                  <td className="py-2.5 pr-4">
                    <Link
                      href={hrefFor(h)}
                      className="font-medium text-brand-deep underline decoration-1 underline-offset-4 transition-opacity hover:opacity-70"
                    >
                      {h.house}
                    </Link>
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono">{h.releases.length}</td>
                  <td className="py-2.5 pr-4 text-right font-mono text-ink-soft">{open}</td>
                  <td className="py-2.5 text-ink-soft">
                    <Link
                      href={modelPath(last.id)}
                      className="underline decoration-rule underline-offset-4 hover:text-brand-deep"
                    >
                      {last.name}
                    </Link>{" "}
                    <span className="font-mono text-[11px] text-ink-faint">{dateLabel(last)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </DetailShell>
  );
}
