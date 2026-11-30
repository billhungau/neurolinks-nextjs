import { PRODUCTION_ORIGIN, productionUrl, withTrailingSlash } from "./site.ts";

export const INSIGHTS_PATH = "/insights/";
export const ADMIN_PATH = "/admin/";

export const INSIGHTS_NAME = "NeuroLinks Insights";
export const INSIGHTS_EYEBROW = "NeuroLinks Insights";
export const INSIGHTS_HEADING =
  "Evidence, treatment and practical guidance from a specialist neuropsychiatric clinic.";
export const INSIGHTS_SUPPORTING =
  "Clear, evidence-informed guidance on TMS, treatment-resistant depression and navigating specialist mental healthcare.";

export const PATIENT_INFORMATION_WARNING =
  "Do not enter identifiable patient information into article content, images, captions or editorial notes.";

export const DEFAULT_AUTHOR = {
  name: "Dr. Chi Hung Au",
  role: "Psychiatrist",
} as const;

export const MEDICAL_AUTHORSHIP_STATEMENT =
  "NeuroLinks Insights is written for patients, families and referring clinicians. Articles are prepared and medically reviewed by the NeuroLinks clinical team in Nanaimo, BC. This information is educational and does not replace an individual psychiatric assessment.";

export const DEFAULT_ARTICLE_CTA = {
  heading: "Not sure how this information applies to you?",
  body: "Treatment recommendations depend on diagnosis, previous treatment, medical history and individual priorities.",
  label: "Start a confidential conversation",
} as const;

export const INSIGHTS_CONTACT_HEADING =
  "A conversation can help you make sense of the options";
export const INSIGHTS_CONTACT_BODY =
  "If you are considering specialist treatment, the NeuroLinks team can help you understand whether an assessment may be appropriate.";

/** Cache tag shared by every cached CMS read behind the Insights section. */
export const INSIGHTS_CACHE_TAG = "insights";

export const INSIGHTS_TOPICS = [
  { slug: "veterans-and-coverage", title: "Veterans and coverage" },
  { slug: "tms", title: "TMS" },
  { slug: "ketamine-and-spravato", title: "Ketamine and Spravato" },
  { slug: "treatment-resistant-depression", title: "Treatment-resistant depression" },
  { slug: "depression", title: "Depression" },
  { slug: "ptsd-and-anxiety", title: "PTSD and anxiety" },
] as const;

/** Keep existing taxonomy for CMS compatibility, but omit the held topic on public pages. */
export const PUBLIC_INSIGHTS_TOPICS = INSIGHTS_TOPICS.filter((topic) => topic.slug !== "ketamine-and-spravato");

/** Interim screen of editorial text, metadata, URLs, and populated relations.
 * The existing generic Services URL is exempted because it is only a legacy
 * route name; the page itself no longer promotes a controlled substance. */
export function containsRegulatedSubstanceReference(value: unknown): boolean {
  let text = JSON.stringify(value) ?? "";
  try { text = decodeURIComponent(text); } catch { /* original text remains */ }
  text = text.replace(/\/services-psychiatric-tms-ketamine-treatment(?=\/|#|[?"\s]|$)/gi, "/services");
  return /ketamine|spravato|esketamine|\bketalar\b|\b(?:s|r)-ketamine\b|氯胺酮|kétamine|eskétamine/i.test(text.normalize("NFKC"));
}

export type InsightsTopicSlug = (typeof INSIGHTS_TOPICS)[number]["slug"];

export const TOPIC_PAGE_HREFS: Record<InsightsTopicSlug, string> = {
  "veterans-and-coverage": "/veterans/",
  tms: "/about-tms-treatment-on-psychiatric-illness/",
  "ketamine-and-spravato": "/ketamine-treatment-resistant-depression-nanaimo/",
  "treatment-resistant-depression": "/services-psychiatric-tms-ketamine-treatment/",
  depression: "/about-tms-treatment-on-psychiatric-illness/",
  "ptsd-and-anxiety": "/veterans/",
};

export const WORDS_PER_MINUTE = 220;

/**
 * Public Insights listing and article URLs are launched by default.
 * Set NEXT_PUBLIC_INSIGHTS_ENABLED=false as an explicit emergency kill switch.
 * The Payload admin remains independent of this public-site switch.
 */
export function isInsightsPublicEnabled() {
  return process.env.NEXT_PUBLIC_INSIGHTS_ENABLED !== "false";
}

export function isInsightsPath(pathname: string) {
  const normalized = withTrailingSlash(pathname.split("?")[0] ?? pathname);
  return normalized === INSIGHTS_PATH || normalized.startsWith("/insights/");
}

export function insightsArticlePath(slug: string) {
  return withTrailingSlash(`/insights/${slug.replace(/^\/+|\/+$/g, "")}`);
}

/**
 * Resolve an Insights canonical override safely.
 *
 * Canonical overrides are only honored when they remain on the designated
 * production origin. This prevents an accidental Vercel preview/staging URL,
 * foreign domain, http URL, credentials, query string, or fragment from
 * becoming the public canonical. Invalid overrides fall back to the article's
 * normal https://neurolinks.ca/insights/[slug]/ URL.
 */
export function resolveInsightCanonical(path: string, override?: string | null) {
  const fallback = productionUrl(path);
  const candidate = override?.trim();
  if (!candidate) return fallback;

  try {
    const url = new URL(candidate);
    if (url.origin !== PRODUCTION_ORIGIN) return fallback;
    if (url.username || url.password || url.search || url.hash) return fallback;
    return `${PRODUCTION_ORIGIN}${withTrailingSlash(url.pathname)}`;
  } catch {
    return fallback;
  }
}

export function topicFilterHref(slug?: string | null) {
  if (!slug) return INSIGHTS_PATH;
  return `${INSIGHTS_PATH}?topic=${encodeURIComponent(slug)}`;
}

export function isInsightsTopicSlug(value: string | null | undefined): value is InsightsTopicSlug {
  return Boolean(value && INSIGHTS_TOPICS.some((topic) => topic.slug === value));
}

export function topicBySlug(slug: string | null | undefined) {
  return INSIGHTS_TOPICS.find((topic) => topic.slug === slug) ?? null;
}

export function slugifyHeading(text: string) {
  const slug = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "section";
}

export function uniqueHeadingIds(headings: string[]) {
  const seen = new Map<string, number>();
  return headings.map((heading) => {
    const base = slugifyHeading(heading);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  });
}

export function readingTimeMinutes(wordCount: number, override?: number | null) {
  if (typeof override === "number" && override > 0) return Math.round(override);
  if (wordCount <= 0) return 1;
  return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));
}

export function countWords(text: string) {
  const matches = text.trim().match(/\S+/g);
  return matches?.length ?? 0;
}

export function defaultCtaHref(
  topics: readonly string[] | null | undefined,
  categorySlug?: string | null,
) {
  if (categorySlug === "veterans" || topics?.includes("veterans-and-coverage")) {
    return "/veterans/#veterans-contact";
  }
  if (topics?.includes("ketamine-and-spravato")) {
    return "/contact/";
  }
  if (topics?.includes("tms")) return "/contact/";
  if (topics?.includes("treatment-resistant-depression")) {
    return "/services-psychiatric-tms-ketamine-treatment/#assessment";
  }
  return "/contact/";
}

export function formatInsightsDate(iso: string | null | undefined) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-CA", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Vancouver",
  }).format(date);
}

/**
 * Payload publishes through `_status`. A public article needs a slug, the
 * published status and an editorial published date. Draft-only documents and
 * published documents without a date never reach the public site.
 */
export function isPublishedArticle(article: {
  _status?: string | null;
  slug?: string | null;
  publishedAt?: string | null;
} | null) {
  if (!article?.slug) return false;
  if (article._status !== "published") return false;
  return Boolean(article.publishedAt);
}

/** Published articles that search engines may index. */
export function isIndexableArticle(article: {
  _status?: string | null;
  slug?: string | null;
  publishedAt?: string | null;
  indexable?: boolean | null;
} | null) {
  return isPublishedArticle(article) && article?.indexable !== false;
}

export function doiHref(doi: string | null | undefined) {
  if (!doi) return null;
  if (doi.startsWith("http")) return doi;
  return `https://doi.org/${doi.replace(/^doi:/i, "").trim()}`;
}

export function formatReference(source: {
  title: string;
  authors?: string | null;
  publisher?: string | null;
  year?: number | null;
  volume?: string | null;
  issue?: string | null;
  pages?: string | null;
  doi?: string | null;
}): string {
  const parts: string[] = [];
  if (source.authors) parts.push(`${source.authors}.`);
  parts.push(source.title.endsWith(".") ? source.title : `${source.title}.`);
  if (source.publisher) parts.push(source.publisher);
  const loc = [source.volume, source.issue ? `(${source.issue})` : null, source.pages ? `:${source.pages}` : null]
    .filter(Boolean)
    .join("");
  if (loc) parts.push(loc);
  if (source.year) parts.push(`(${source.year})`);
  if (source.doi) parts.push(`doi:${source.doi.replace(/^https?:\/\/doi.org\//i, "")}`);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path.startsWith("http") ? item.path : productionUrl(item.path),
    })),
  };
}

type JsonLdPerson = {
  name?: string | null;
  role?: string | null;
  credentials?: string | null;
} | null;

function personJsonLd(person: JsonLdPerson | undefined) {
  if (!person?.name) return undefined;
  return {
    "@type": "Person",
    name: person.name,
    jobTitle: person.role || undefined,
    honorificSuffix: person.credentials || undefined,
  };
}

/**
 * Topics whose articles genuinely describe treatment or clinical conditions.
 * Only those get the MedicalWebPage type, so the extra typing stays
 * justified rather than being sprayed across every article.
 */
const MEDICAL_TOPICS: readonly string[] = [
  "tms",
  "ketamine-and-spravato",
  "treatment-resistant-depression",
  "depression",
  "ptsd-and-anxiety",
];

export function isMedicalArticle(topics: readonly string[] | null | undefined) {
  return Boolean(topics?.some((topic) => MEDICAL_TOPICS.includes(topic)));
}

export function articleJsonLd(article: {
  title: string;
  slug: string;
  summary?: string | null;
  publishedAt?: string | null;
  lastReviewedAt?: string | null;
  canonicalUrl?: string | null;
  author?: JsonLdPerson;
  medicalReviewer?: JsonLdPerson;
  image?: string | null;
  topics?: readonly string[] | null;
}) {
  const path = insightsArticlePath(article.slug);
  const canonical = resolveInsightCanonical(path, article.canonicalUrl);
  const reviewer = personJsonLd(article.medicalReviewer);
  // `reviewedBy` and `lastReviewed` belong to WebPage, so they are only
  // emitted when the article is also typed as a MedicalWebPage.
  const medicalPage = Boolean(reviewer) && isMedicalArticle(article.topics);

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": medicalPage ? ["Article", "MedicalWebPage"] : "Article",
    headline: article.title,
    description: article.summary || undefined,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    url: canonical,
    datePublished: article.publishedAt || undefined,
    dateModified: article.lastReviewedAt || article.publishedAt || undefined,
    publisher: { "@id": `${PRODUCTION_ORIGIN}/#clinic` },
  };
  if (article.image) data.image = article.image;
  const author = personJsonLd(article.author);
  if (author) data.author = author;
  if (medicalPage && reviewer) {
    data.reviewedBy = reviewer;
    if (article.lastReviewedAt) data.lastReviewed = article.lastReviewedAt;
  }
  return data;
}
