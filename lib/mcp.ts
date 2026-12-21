import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { dataMeta } from "@/data/timeline";
import type { Entry } from "@/data/types";
import { HOUSES, RELEASES, releaseById } from "@/lib/pages";
import { modelPath } from "@/lib/paths";
import { LICENSE, SITE_URL } from "@/lib/site";

/**
 * The tools behind the public MCP server at `/mcp`. All of them are read-only
 * views on the same dataset the page renders. The two "personal" markers are
 * left out (they are not releases), which `RELEASES` already does.
 */

export const MCP_SERVER_INFO = { name: "ai-release-timeline", version: "1.0.0" };

export const MCP_INSTRUCTIONS =
  "Curated, source-linked timeline of capability-shifting generative-AI releases " +
  "(text, image, video, audio). It is a selection, not every model update, so an " +
  "absent model does not mean it does not exist. Descriptive text fields are in German.";

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

const DATE = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;

const dateArg = (what: string) =>
  z
    .string()
    .regex(DATE, "Use YYYY, YYYY-MM or YYYY-MM-DD.")
    .optional()
    .describe(`${what} Format: YYYY, YYYY-MM or YYYY-MM-DD.`);

const filterShape = {
  query: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .optional()
    .describe(
      "Words that must all appear in the model name, company or description, e.g. 'Claude' or 'voice cloning'. Descriptions are German.",
    ),
  modality: z.enum(["text", "image", "video", "audio"]).optional(),
  license: z
    .enum(["open", "closed"])
    .optional()
    .describe("'open' means open weights, 'closed' means proprietary."),
  company: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .optional()
    .describe("Company behind the release, e.g. 'OpenAI', 'Google', 'Alibaba'."),
  from: dateArg("Earliest release date, inclusive."),
  to: dateArg("Latest release date, inclusive."),
  first_of_kind_only: z
    .boolean()
    .optional()
    .describe("Only releases recorded as the first of their kind."),
};

type Filters = z.infer<z.ZodObject<typeof filterShape>>;

function json(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value) }] };
}

function fail(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

const meta = {
  lastVerified: dataMeta.lastVerifiedISO,
  source: SITE_URL,
  license: LICENSE.id,
};

/** Applies the shared filters, or returns a message the caller can act on. */
function filter(f: Filters): Entry[] | string {
  let company: string | undefined;
  if (f.company) {
    const wanted = f.company.toLowerCase();
    const hit = HOUSES.find((h) => h.house.toLowerCase() === wanted);
    if (!hit) {
      const close = HOUSES.map((h) => h.house).filter((h) => {
        const name = h.toLowerCase();
        return name.includes(wanted) || wanted.includes(name);
      });
      return close.length
        ? `Unknown company "${f.company}". Did you mean: ${close.join(", ")}?`
        : `Unknown company "${f.company}". Call get_release_stats with group_by "company" to list all companies.`;
    }
    company = hit.house;
  }

  // Compare on the precision the caller used: to="2024" includes all of 2024.
  if (f.from && f.to && f.from.slice(0, f.to.length) > f.to) {
    return `"from" (${f.from}) is after "to" (${f.to}).`;
  }

  const words = f.query?.toLowerCase().split(/\s+/) ?? [];
  return RELEASES.filter((e) => {
    if (f.modality && e.modality !== f.modality) return false;
    if (f.license && e.license !== f.license) return false;
    if (company && e.house !== company) return false;
    if (f.from && e.date.slice(0, f.from.length) < f.from) return false;
    if (f.to && e.date.slice(0, f.to.length) > f.to) return false;
    if (f.first_of_kind_only && !e.firstOfKind) return false;
    if (!words.length) return true;
    const text = [e.name, e.org, e.house, e.capability, e.whyItMattered, e.firstOfKind]
      .join(" ")
      .toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

function summary(e: Entry) {
  return {
    id: e.id,
    date: e.date,
    name: e.name,
    company: e.house,
    modality: e.modality,
    license: e.license,
    capability: e.capability,
    ...(e.disputed ? { unconfirmed: true } : {}),
    url: `${SITE_URL}${modelPath(e.id)}`,
  };
}

export function registerTimelineTools(server: McpServer) {
  server.registerTool(
    "search_releases",
    {
      title: "Search AI releases",
      description:
        "Search and filter the timeline of generative-AI releases by words, modality, " +
        "license, company and date range. Returns one short record per release with its " +
        "id; use get_release for sources and details.",
      inputSchema: z.strictObject({
        ...filterShape,
        order: z
          .enum(["newest", "oldest"])
          .optional()
          .describe("Sort order by release date. Default: newest."),
        limit: z
          .number()
          .int()
          .min(1)
          .max(50)
          .optional()
          .describe("Releases per page. Default: 20."),
        offset: z
          .number()
          .int()
          .min(0)
          .optional()
          .describe("Number of matches to skip, for the next page."),
      }),
      annotations: { title: "Search AI releases", ...READ_ONLY },
    },
    async ({ order = "newest", limit = 20, offset = 0, ...filters }) => {
      const found = filter(filters);
      if (typeof found === "string") return fail(found);
      // RELEASES is oldest first.
      const sorted = order === "newest" ? [...found].reverse() : found;
      const page = sorted.slice(offset, offset + limit);
      const next = offset + page.length;
      return json({
        total: found.length,
        returned: page.length,
        ...(next < found.length ? { nextOffset: next } : {}),
        releases: page.map(summary),
        ...meta,
      });
    },
  );

  server.registerTool(
    "get_release",
    {
      title: "Get one AI release",
      description:
        "Get the full record of one release by its id: date and date precision, company, " +
        "what it could newly do, why it mattered, and the primary-source links.",
      inputSchema: z.strictObject({
        id: z
          .string()
          .min(1)
          .max(200)
          .describe("Release id as returned by search_releases."),
      }),
      annotations: { title: "Get one AI release", ...READ_ONLY },
    },
    async ({ id }) => {
      const e = releaseById(id);
      if (!e) return fail(`No release with id "${id}". Find ids with search_releases.`);
      return json({
        release: {
          ...summary(e),
          datePrecision: e.datePrecision,
          credit: e.org,
          whyItMattered: e.whyItMattered,
          ...(e.firstOfKind ? { firstOfKind: e.firstOfKind } : {}),
          ...(e.note ? { note: e.note } : {}),
          ...(e.disputed && e.verificationNote
            ? { verificationNote: e.verificationNote }
            : {}),
          sources: e.sources,
        },
        ...meta,
      });
    },
  );

  server.registerTool(
    "get_release_stats",
    {
      title: "Count AI releases",
      description:
        "Count releases on the timeline grouped by year, quarter, company, modality or " +
        "license, with the same filters as search_releases. Use it for questions about " +
        "pace, trends and who ships how much.",
      inputSchema: z.strictObject({
        group_by: z.enum(["year", "quarter", "company", "modality", "license"]),
        ...filterShape,
      }),
      annotations: { title: "Count AI releases", ...READ_ONLY },
    },
    async ({ group_by, ...filters }) => {
      const found = filter(filters);
      if (typeof found === "string") return fail(found);

      const keyOf = (e: Entry): string => {
        if (group_by === "company") return e.house;
        if (group_by === "modality") return e.modality;
        if (group_by === "license") return e.license;
        const year = e.date.slice(0, 4);
        if (group_by === "year") return year;
        return `${year}-Q${Math.ceil(Number(e.date.slice(5, 7)) / 3)}`;
      };

      const counts = new Map<string, number>();
      for (const e of found) counts.set(keyOf(e), (counts.get(keyOf(e)) ?? 0) + 1);

      const chronological = group_by === "year" || group_by === "quarter";
      const groups = [...counts]
        .sort(([a, x], [b, y]) => (chronological ? a.localeCompare(b) : y - x || a.localeCompare(b)))
        .map(([key, count]) => ({ key, count }));

      return json({ total: found.length, groupBy: group_by, groups, ...meta });
    },
  );
}
