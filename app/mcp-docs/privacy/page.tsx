import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy policy — AI Release Timeline MCP server",
  description: "What the AI Release Timeline MCP server processes, stores and shares.",
  alternates: { canonical: "/mcp-docs/privacy" },
};

const link =
  "text-brand-deep underline decoration-2 underline-offset-4 transition-opacity hover:opacity-70";

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Who is responsible",
    body: (
      <p>
        snipKI GmbH, Fehrbelliner Straße 48, 10119 Berlin, Germany. Privacy contact:{" "}
        <a className={link} href="mailto:datenschutz@snipki.de">
          datenschutz@snipki.de
        </a>
        .
      </p>
    ),
  },
  {
    title: "Scope",
    body: (
      <p>
        This policy covers the MCP server at timeline.snipki.de/mcp. For the website and for
        snipKI in general, see the{" "}
        <a className={link} href="https://snipki.de/datenschutz/">
          snipKI privacy policy
        </a>
        .
      </p>
    ),
  },
  {
    title: "What is collected",
    body: (
      <>
        <p>
          The server has no accounts, sets no cookies and asks for no personal data. It
          receives the tool call your MCP client sends (for example search words, filters or a
          release id), uses it to build the answer and does not write it to a database or to
          its own logs.
        </p>
        <p className="mt-4">
          As with any web request, our hosting provider processes technical data such as IP
          address, time, requested address, status code and user agent in its server logs. The
          server never receives your conversation, only the arguments of the tool calls.
        </p>
      </>
    ),
  },
  {
    title: "Purpose and legal basis",
    body: (
      <p>
        Answering your requests and keeping the service secure and available, based on our
        legitimate interest in doing so (Art. 6(1)(f) GDPR).
      </p>
    ),
  },
  {
    title: "Sharing",
    body: (
      <p>
        We do not sell data and do not share it for advertising. The server is hosted by Vercel
        Inc. (USA), which processes the technical data above on our behalf; see the{" "}
        <a className={link} href="https://vercel.com/legal/privacy-policy">
          Vercel privacy policy
        </a>
        . The AI product you use to call the server, such as Claude, processes your
        conversation under its own provider’s terms.
      </p>
    ),
  },
  {
    title: "Retention",
    body: (
      <p>
        Tool arguments are not stored by the server. Hosting logs are kept for a limited period
        set by the hosting provider and then deleted.
      </p>
    ),
  },
  {
    title: "Your rights",
    body: (
      <p>
        You can request access, correction, deletion or restriction, object to processing, and
        complain to a data protection authority. Write to the privacy contact above.
      </p>
    ),
  },
];

export default function McpPrivacyPage() {
  return (
    <main lang="en" className="mx-auto max-w-3xl px-6 pb-32 pt-20">
      <Link
        href="/mcp-docs"
        className="font-mono text-xs uppercase tracking-[0.25em] text-brand-deep transition-opacity hover:opacity-70"
      >
        ← MCP server documentation
      </Link>
      <h1 className="font-display mt-8 text-4xl font-bold leading-tight tracking-tight md:text-5xl">
        Privacy policy
      </h1>
      <p className="mt-4 text-ink-soft">
        AI Release Timeline MCP server · last updated 22 December 2026
      </p>
      {SECTIONS.map((s) => (
        <section key={s.title} className="mt-10 border-t border-rule pt-6">
          <h2 className="font-display text-2xl font-bold tracking-tight">{s.title}</h2>
          <div className="mt-3 text-[15px] leading-relaxed text-ink-soft">{s.body}</div>
        </section>
      ))}
    </main>
  );
}
