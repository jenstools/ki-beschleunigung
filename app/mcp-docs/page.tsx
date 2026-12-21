import type { Metadata } from "next";
import Link from "next/link";
import { LICENSE, SITE_URL } from "@/lib/site";
import { RELEASES } from "@/lib/pages";

const MCP_URL = `${SITE_URL}/mcp`;
const SUPPORT = "support@snipki.de";

const DESCRIPTION =
  "Connect Claude and other MCP clients to a source-checked timeline of generative-AI releases. Free, read-only, no account.";

export const metadata: Metadata = {
  title: "MCP server — AI Release Timeline",
  description: DESCRIPTION,
  alternates: { canonical: "/mcp-docs" },
  openGraph: {
    title: "MCP server — AI Release Timeline",
    description: DESCRIPTION,
    url: "/mcp-docs",
    type: "website",
  },
};

const TOOLS = [
  {
    name: "search_releases",
    does: "Search and filter releases by words, modality, license, company, date range and “first of its kind”. Paged, 20 per page by default, 50 at most.",
  },
  {
    name: "get_release",
    does: "The full record of one release: date and date precision, company, what was new, why it mattered and the primary-source links.",
  },
  {
    name: "get_release_stats",
    does: "Counts grouped by year, quarter, company, modality or license, with the same filters as search.",
  },
];

const PROMPTS = [
  "What did Anthropic release in 2026, and which of it was a first? Link the sources.",
  "How has the number of AI video releases per quarter changed since 2023?",
  "Which open-weight text-to-speech models came out in the last six months?",
  "When did the first text-to-video model on this timeline appear, and what could it do?",
];

const link =
  "text-brand-deep underline decoration-2 underline-offset-4 transition-opacity hover:opacity-70";

function Code({ children }: { children: string }) {
  return (
    <pre className="mt-4 overflow-x-auto rounded-xl border border-rule bg-paper-2 p-5 font-mono text-[13px] leading-relaxed text-ink">
      <code>{children}</code>
    </pre>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14 border-t border-rule pt-8">
      <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
      <div className="mt-4 text-[15px] leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function McpDocsPage() {
  return (
    <main lang="en" className="mx-auto max-w-3xl px-6 pb-32 pt-20">
      <Link
        href="/"
        className="font-mono text-xs uppercase tracking-[0.25em] text-brand-deep transition-opacity hover:opacity-70"
      >
        ← Back to the timeline
      </Link>

      <header className="mt-8">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-brand-deep">MCP server</p>
        <h1 className="font-display mt-3 text-4xl font-bold leading-tight tracking-tight md:text-6xl">
          AI Release Timeline
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-ink-soft">
          Ask your AI assistant when a capability arrived and get a dated answer with a primary
          source. {RELEASES.length} capability-shifting releases across text, image, video and
          audio. Free, read-only, no account and no API key.
        </p>
      </header>

      <Section title="Connect">
        <p>Server URL (Streamable HTTP, no authentication):</p>
        <Code>{MCP_URL}</Code>
        <p className="mt-6">
          <strong className="text-ink">Claude (web, desktop, mobile):</strong> open Settings →
          Connectors → Add custom connector, paste the URL and leave authentication empty.
        </p>
        <p className="mt-4">
          <strong className="text-ink">Claude Code:</strong>
        </p>
        <Code>{`claude mcp add --transport http ai-release-timeline ${MCP_URL}`}</Code>
        <p className="mt-6">
          <strong className="text-ink">Other MCP clients:</strong> add a remote server with the
          URL above.
        </p>
      </Section>

      <Section title="Example prompts">
        <ul className="list-disc space-y-2 pl-5">
          {PROMPTS.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Section>

      <Section title="Tools">
        <p>All three tools only read data.</p>
        <dl className="mt-4 space-y-4">
          {TOOLS.map((t) => (
            <div key={t.name}>
              <dt className="font-mono text-[13px] text-ink">{t.name}</dt>
              <dd>{t.does}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="About the data">
        <p>
          A curated selection, not a list of every model update: a model that is missing may
          still exist. Each entry was checked against a primary source; dates that could not be
          confirmed are flagged <code className="font-mono text-ink">unconfirmed</code>. Short
          descriptions are written in German; your assistant can translate them. Licensed{" "}
          <a className={link} href={LICENSE.url}>
            {LICENSE.id}
          </a>
          : reuse freely with attribution to timeline.snipki.de.
        </p>
      </Section>

      <Section title="Troubleshooting">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Opening the server URL in a browser shows “method not allowed”. That is expected: it
            is an endpoint for MCP clients.
          </li>
          <li>
            “Unknown company”: use the company name, not the product name (Google, not Gemini).
          </li>
          <li>
            Something missing or wrong? Mail{" "}
            <a className={link} href={`mailto:${SUPPORT}`}>
              {SUPPORT}
            </a>
            .
          </li>
        </ul>
      </Section>

      <p className="mt-16 text-sm text-ink-soft">
        Run by snipKI GmbH, Berlin ·{" "}
        <Link className={link} href="/mcp-docs/privacy">
          Privacy policy
        </Link>{" "}
        ·{" "}
        <a className={link} href="https://snipki.de/impressum/">
          Imprint
        </a>
      </p>
    </main>
  );
}
