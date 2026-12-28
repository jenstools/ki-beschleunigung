//
// Provider metadata, keyed on `Entry.house`.
//
// `house` is hand-decided per entry (see data/types.ts), so every lookup in
// this file is an exact map read. An earlier version derived the company from
// the free-text `org` string with an ordered list of substring tests, which was
// wrong in a way that only showed up in aggregate: "RunwayML / Stability AI"
// matched `stability` before `runway` and filed Stable Diffusion 1.5 — a
// release Runway published — under a British company. Substring order is not
// an editorial decision, so the decision moved into the data.
//

/**
 * Credits that name several genuinely distinct companies. `house` records the
 * lead — the party that published the release — so the co-credited houses
 * listed here are not counted anywhere.
 *
 * Hand-written, because no rule separates these from a house-plus-division
 * label: "Alibaba (Qwen)" and "RunwayML / Stability AI" both contain a
 * separator, but only one of them is two companies. `hidden` names the
 * co-credited houses that appear nowhere else in the dataset and therefore
 * drop out of the house count entirely.
 */
export const JOINT_CREDITS: {
  org: string;
  lead: string;
  alsoCredited: string[];
  /** Co-credited houses that appear under no other org label. */
  hidden: string[];
}[] = [
  {
    org: "OpenMOSS / MOSI.AI / Shanghai Innovation Institute",
    lead: "OpenMOSS",
    alsoCredited: ["MOSI.AI", "Shanghai Innovation Institute"],
    hidden: ["MOSI.AI", "Shanghai Innovation Institute"],
  },
  {
    // Published from the `runwayml/` HuggingFace repo, so Runway is the lead
    // credit even though Stability AI trained the base model.
    org: "RunwayML / Stability AI",
    lead: "Runway",
    alsoCredited: ["Stability AI"],
    hidden: [],
  },
  {
    org: "Shanghai Jiao Tong University / Cambridge University",
    lead: "Shanghai Jiao Tong University",
    alsoCredited: ["Cambridge University"],
    hidden: ["Cambridge University"],
  },
  {
    org: "Stability AI / CompVis / RunwayML",
    lead: "Stability AI",
    alsoCredited: ["CompVis", "Runway"],
    hidden: ["CompVis"],
  },
];

const PALETTE: Record<string, string> = {
  OpenAI: "#10a37f",
  Google: "#3b82f6",
  Anthropic: "#cc785c",
  Microsoft: "#7a5af5",
  Amazon: "#ff9900",
  Meta: "#0866ff",
  Alibaba: "#ff6a00",
  Moonshot: "#6d28d9",
  DeepSeek: "#4d6bfe",
  Zhipu: "#2f9b73",
  MiniMax: "#e11d48",
  ByteDance: "#0ea5e9",
  Tencent: "#16a34a",
  "China Telecom": "#0b6bcb",
  Cohere: "#39594d",
  Baidu: "#2932e1",
  "Stability AI": "#b91c1c",
  "Black Forest Labs": "#334155",
  Midjourney: "#7c3aed",
  Runway: "#db2777",
  Kuaishou: "#f97316",
  ElevenLabs: "#111827",
  Suno: "#f59e0b",
  xAI: "#1f2937",
  Mistral: "#fa520f",
  NVIDIA: "#76b900",
  // fal publishes no brand colour beyond its own theme-color meta tag, which is
  // this near-black — same family as ElevenLabs and xAI, and taken as-is rather
  // than nudged for contrast, since this map records brand colours.
  fal: "#19191a",
  // No published brand colour; taken from the accent blue used for links on
  // worldlabs.ai (the page's own theme-color meta tag is a near-white #f9f9fb).
  "World Labs": "#2A679C",
  // typesafe.ai is a Framer build with no theme-color meta tag at all. Taken
  // from the pink design token the site uses as the fill on its own buttons and
  // cards; the near-black #1E1E1E that dominates the page is the outline colour
  // of that neo-brutalist style, not a brand fill.
  "TypeSafe AI": "#f386a1",
  // aleph-alpha.com has no theme-color meta tag; its favicon and logo fill is
  // this near-black, taken as-is like fal above. The orange-red accent
  // (#ff4b1d) sits one step from Mistral's #fa520f and the Kolibri campaign's
  // green gradient is a campaign colour, not the house colour.
  "Aleph Alpha": "#171717",
  // reflection.ai publishes no brand colour. Taken from the site's own
  // --color-accent-dark token, which matches the dark-green artwork of the Beam
  // announcement; the lime --color-accent (#dcef54) is the highlight, not the fill.
  "Reflection AI": "#1e3207",
  // Xiaomi is deliberately absent, so it falls through to the neutral grey.
  // mimo.xiaomi.com carries no theme-color meta tag and no reachable colour
  // token — the article is served from an iframe whose styles live in separate
  // bundles — and the group's own orange (#FF6900) is one channel-step from the
  // #ff6a00 recorded for Alibaba, which would make two houses indistinguishable
  // in the charts. Guessing a colour to fill the gap is worse than having none.
  // ShengShu, Inception and Liquid AI are absent for the same reason: no published brand colour.
};

/** Brand colour for a house, or a neutral grey when it has none. */
export function providerColor(house: string): string {
  return PALETTE[house] ?? "#8a938d";
}

const DOMAIN: Record<string, string> = {
  OpenAI: "openai.com",
  Google: "deepmind.google",
  Anthropic: "anthropic.com",
  Microsoft: "microsoft.ai",
  Meta: "ai.meta.com",
  Alibaba: "qwen.ai",
  Moonshot: "moonshot.ai",
  DeepSeek: "deepseek.com",
  Zhipu: "z.ai",
  MiniMax: "minimax.io",
  ByteDance: "bytedance.com",
  Tencent: "tencent.com",
  "China Telecom": "chinatelecom.com.cn",
  Cohere: "cohere.com",
  Baidu: "baidu.com",
  "Stability AI": "stability.ai",
  "Black Forest Labs": "bfl.ai",
  Midjourney: "midjourney.com",
  Runway: "runwayml.com",
  Kuaishou: "klingai.com",
  ElevenLabs: "elevenlabs.io",
  Suno: "suno.com",
  xAI: "x.ai",
  Mistral: "mistral.ai",
  NVIDIA: "nvidia.com",
  Lightricks: "lightricks.com",
  StepFun: "stepfun.com",
  "Fish Audio": "fish.audio",
  PixVerse: "pixverse.ai",
  Ideogram: "ideogram.ai",
  Adobe: "adobe.com",
  Genmo: "genmo.ai",
  fal: "fal.ai",
  "jens.marketing": "jens.marketing",
  snipKI: "snipki.de",
  "World Labs": "worldlabs.ai",
  // The lab's own site, not the atria-asi.ai product domain the model is served
  // from — `house` is the institution, and shlab.org.cn is what it publishes under.
  "Shanghai AI Laboratory": "shlab.org.cn",
  "TypeSafe AI": "typesafe.ai",
  "Aleph Alpha": "aleph-alpha.com",
  "Reflection AI": "reflection.ai",
  // The MiMo lab's own publishing surface rather than xiaomi.com: the group is a
  // consumer-electronics manufacturer, and everything this dataset records from
  // it is announced here.
  Xiaomi: "mimo.xiaomi.com",
  // Vidu is the product brand of ShengShu Technology; vidu.com is where every
  // release is announced, so the domain is the product's, the house the company's.
  ShengShu: "vidu.com",
  Inception: "inceptionlabs.ai",
  "Liquid AI": "liquid.ai",
  Recursive: "recursive.com",
  Canva: "canva.com",
  // Ergo is announced on aboutamazon.com, but the house is the company and its
  // recognisable mark is amazon.com's favicon (fetched to public/logos/amazon.png).
  Amazon: "amazon.com",
  // OpenBMB's own site; its models ship on Hugging Face and GitHub under OpenBMB.
  OpenBMB: "openbmb.cn",
  Zyphra: "zyphra.com",
};

/** Domain for a house (for favicon logos); empty string when none is recorded. */
export function providerDomain(house: string): string {
  return DOMAIN[house] ?? "";
}

/**
 * The whole domain table, for the logo pipeline in scripts/logos.ts: it needs
 * the list of houses that are supposed to have an icon, which a per-house lookup
 * cannot answer.
 */
export function providerDomains(): [string, string][] {
  return Object.entries(DOMAIN);
}

/**
 * Country of the lab's headquarters, ISO 3166-1 alpha-2.
 *
 * Deliberately incomplete: a provider missing from this map resolves to
 * `undefined`, never to a default bucket. An earlier draft defaulted unknowns
 * to "US/other" and silently misfiled Kyutai, Meituan, Ant Group and OpenMOSS —
 * a published country claim has to be verified, not inferred from a name.
 */
const COUNTRY: Record<string, string> = {
  // USA
  OpenAI: "US",
  Google: "US",
  Anthropic: "US",
  Meta: "US",
  Microsoft: "US",
  Amazon: "US",
  xAI: "US",
  Apple: "US",
  Adobe: "US",
  Midjourney: "US",
  Runway: "US",
  Suno: "US",
  Udio: "US",
  "Luma AI": "US",
  "Pika Labs": "US",
  "Hume AI": "US",
  "Sesame AI": "US",
  Cognition: "US",
  "Thinking Machines Lab": "US",
  Genmo: "US",
  ElevenLabs: "US",
  NVIDIA: "US",
  // TechCrunch (05.10.2026): "Brooklyn-based startup".
  "Reflection AI": "US",
  // Press release of 19.10.2026 (Mercury 3) is datelined Redwood City, California.
  Inception: "US",
  // MIT spin-off headquartered in Cambridge, Massachusetts (liquid.ai/company).
  "Liquid AI": "US",
  // "fal is an in-person company based in San Francisco" (fal.ai/careers); the
  // terms name Features and Labels, Suite 10467, San Francisco, CA 94114.
  fal: "US",
  // Incorporated January 2024 in Palo Alto, HQ since reported as San Francisco
  // (LinkedIn company profile; Preqin asset profile: "San Francisco, CA, US").
  "World Labs": "US",
  // zyphra.com footer: 415 Mission St, Floor 44, San Francisco, CA 94105.
  Zyphra: "US",
  // China
  Alibaba: "CN",
  ByteDance: "CN",
  Moonshot: "CN",
  DeepSeek: "CN",
  Zhipu: "CN",
  MiniMax: "CN",
  Tencent: "CN",
  // Pressemitteilung vom 04.12.2026 trägt die Absenderzeile China Telecom (Beijing); Staatskonzern.
  "China Telecom": "CN",
  Baidu: "CN",
  Kuaishou: "CN",
  StepFun: "CN",
  "Fish Audio": "CN",
  OpenMOSS: "CN",
  Meituan: "CN",
  "Ant Group": "CN",
  "Shanghai Jiao Tong University": "CN",
  // Model card: "developed by the Shanghai Artificial Intelligence Laboratory";
  // the release announcement carries the dateline "Shanghai, China".
  "Shanghai AI Laboratory": "CN",
  // HKEX annual report 2025: "Head Office and Principal Place of Business in the
  // Chinese Mainland: Xiaomi Campus, Anningzhuang Road, Haidian District,
  // Beijing", the same address the IR contact page gives. The Cayman Islands
  // entry in that report is the registered office, not the headquarters.
  Xiaomi: "CN",
  // GlobeNewswire release for Vidu Q4 Preview (07.10.2026) is datelined Beijing;
  // the company is a Tsinghua spin-out. The Singapore-datelined PRNewswire copy
  // is the Vidu brand's international arm, not the headquarters.
  ShengShu: "CN",
  // Artificial Analysis (02.12.2026): "a China-based lab jointly founded by Tsinghua
  // University's NLP Lab and ModelBest Inc."
  OpenBMB: "CN",
  // Europe
  "Stability AI": "GB",
  Recraft: "GB",
  "Black Forest Labs": "DE",
  Mistral: "FR",
  Kyutai: "FR",
  // Press release datelined Heidelberg; Speyerer Straße 14, 69115 Heidelberg.
  "Aleph Alpha": "DE",
  // Rest of world
  Lightricks: "IL",
  "Sakana AI": "JP",
  TII: "AE",
  Ideogram: "CA",
  // Cohere ist in Toronto gegründet und hat dort seinen Hauptsitz.
  Cohere: "CA",
  // Unmapped on purpose — HQ not confirmed against a primary source:
  // poolside, DeepReinforce, Significant Gravitas, hexgrad, Recursive, Canva,
  // TypeSafe AI
  // (which only states that "our service is currently based" on the US West
  // Coast — a service location is not a headquarters).
};

const REGION_OF: Record<string, "US" | "CN" | "EU" | "OTHER"> = {
  US: "US",
  CN: "CN",
  GB: "EU",
  DE: "EU",
  FR: "EU",
  IL: "OTHER",
  JP: "OTHER",
  AE: "OTHER",
  CA: "OTHER",
};

/** ISO country of a house's HQ, or undefined when unverified. */
export function providerCountry(house: string): string | undefined {
  return COUNTRY[house];
}

/** Coarse bloc for the origin comparison, or undefined when the country is unverified. */
export function providerRegion(house: string): "US" | "CN" | "EU" | "OTHER" | undefined {
  const country = providerCountry(house);
  return country ? REGION_OF[country] : undefined;
}

/**
 * Build-time guard: every house in the dataset must be a known key here.
 *
 * `house` is typed as `string`, so a typo ("Googe") or a new company added to
 * data/timeline.ts without a registry entry would otherwise fail silently —
 * missing its colour and logo, and counting as a separate house forever. The
 * country map stays deliberately incomplete, so unverified HQs are listed by
 * name rather than tripping this.
 */
export function assertKnownHouses(houses: Iterable<string>): void {
  const known = new Set([
    ...Object.keys(DOMAIN),
    ...Object.keys(COUNTRY),
    ...Object.keys(PALETTE),
    // No HQ confirmed against a primary source, so intentionally absent from
    // COUNTRY — but still real, known houses.
    "poolside",
    "DeepReinforce",
    "Significant Gravitas",
    "hexgrad",
  ]);
  const unknown = [...new Set(houses)].filter((h) => !known.has(h)).sort();
  if (unknown.length) {
    throw new Error(
      `Unbekanntes Haus in data/timeline.ts: ${unknown.join(", ")}. ` +
        `Bitte in lib/providers.ts eintragen (Domain, Land, Farbe) — sonst ` +
        `zählt es als eigenes Haus, ohne Logo und ohne Region. ` +
        `Nach einem neuen DOMAIN-Eintrag: npm run logos`,
    );
  }
}
