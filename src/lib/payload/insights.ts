import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import type { Where } from "payload";
import {
  INSIGHTS_CACHE_TAG,
  INSIGHTS_CONTACT_BODY,
  INSIGHTS_CONTACT_HEADING,
  INSIGHTS_HEADING,
  INSIGHTS_SUPPORTING,
  MEDICAL_AUTHORSHIP_STATEMENT,
  isInsightsPublicEnabled,
  isPublishedArticle,
  insightsArticlePath,
  resolveInsightCanonical,
  containsRegulatedSubstanceReference,
} from "../insights.ts";
import { getPayloadClient, isCmsConfigured, safeCmsRead } from "./client.ts";
import { productionUrl } from "../site.ts";
import { mapArticle, mapArticleCards, type InsightsDoc } from "./map.ts";
import type {
  InsightsArticle,
  InsightsArticleCard,
  InsightsSettings,
} from "./types.ts";

/**
 * Server-side data access for the public Insights section.
 *
 * Every public query is constrained to published documents in the database
 * and additionally screened before publication, then cached under a single tag so
 * publishing in Payload refreshes the site without a redeploy.
 */

const PUBLISHED: Where = {
  and: [{ _status: { equals: "published" } }, { publishedAt: { exists: true } }],
};

/** Featured first, then editorial order, then newest. */
const PUBLIC_SORT = ["sortOrder", "-publishedAt"];

const cacheOptions = { revalidate: 3600, tags: [INSIGHTS_CACHE_TAG] };

/** Interim conservative screening: retain unrelated published articles; hold
 * any drug-specific content for manual review. This is not legal clearance. */
function publicSafeDoc(doc: InsightsDoc): InsightsDoc | null {
  // Related cards are evaluated separately; one withheld recommendation should
  // not suppress otherwise unrelated editorial content.
  const { relatedArticles, ...article } = doc;
  if (containsRegulatedSubstanceReference(article)) return null;
  return {
    ...article,
    relatedArticles: (relatedArticles ?? []).filter(
      (related) => typeof related === "object" && related !== null &&
        !containsRegulatedSubstanceReference(related),
    ),
  };
}
function publicSafeDocs(docs: InsightsDoc[]): InsightsDoc[] {
  return docs.map(publicSafeDoc).filter((doc): doc is InsightsDoc => doc !== null);
}

/** Let configured CMS failures escape the cache rather than cache an empty result. */
async function readPublished<T>(read: (payload: Awaited<ReturnType<typeof getPayloadClient>>) => Promise<T>, fallback: T): Promise<T> {
  if (!isCmsConfigured()) return fallback;
  return read(await getPayloadClient());
}

/** Optional listings may fail gracefully, outside the cache. */
async function optionalListing(read: () => Promise<InsightsArticleCard[]>): Promise<InsightsArticleCard[]> {
  try {
    return await read();
  } catch (error) {
    console.error("[insights] published listing failed", error);
    return [];
  }
}

async function queryPublished(
  where: Where | null = null,
  limit = 100,
): Promise<InsightsArticleCard[]> {
  return readPublished(
    async (payload) => {
      const result = await payload.find({
        collection: "insights",
        where: where ? { and: [PUBLISHED, where] } : PUBLISHED,
        sort: PUBLIC_SORT,
        limit,
        depth: 2,
        draft: false,
        overrideAccess: true,
        pagination: false,
      });
      return mapArticleCards(publicSafeDocs(result.docs as unknown as InsightsDoc[]));
    },
    [],
  );
}

const cachedPublishedArticles = unstable_cache(
  async () => queryPublished(),
  ["insights", "published-compliance-v1"],
  cacheOptions,
);

const cachedFeaturedArticles = unstable_cache(
  async () => queryPublished({ featured: { equals: true } }),
  ["insights", "featured-compliance-v1"],
  cacheOptions,
);

const cachedArticlesByTopic = unstable_cache(
  async (topic: string) => queryPublished({ topics: { contains: topic } }),
  ["insights", "by-topic-compliance-v1"],
  cacheOptions,
);

const cachedIndexableSlugs = unstable_cache(
  async () => {
    const articles = await queryPublished({ indexable: { not_equals: false } });
    return articles.map((article) => article.slug);
  },
  ["insights", "indexable-slugs-compliance-v1"],
  cacheOptions,
);

/** Fetch the complete published sitemap inventory, including content for interim screening. */
const cachedSitemapInventory = unstable_cache(
  async () => readPublished(async (payload) => {
    const entries: { url: string; lastModified?: string }[] = [];
    let hasPublished = false;
    let page = 1;
    const seen = new Set<string>();
    for (;;) {
      const result = await payload.find({
        collection: "insights",
        where: PUBLISHED,
        sort: "id",
        page,
        limit: 100,
        depth: 2,
        draft: false,
        overrideAccess: true,
      });
      for (const doc of publicSafeDocs(result.docs as unknown as InsightsDoc[])) {
        if (!doc.slug) continue;
        hasPublished = true;
        if (doc.indexable === false) continue;
        const path = insightsArticlePath(doc.slug);
        const url = productionUrl(path);
        if (resolveInsightCanonical(path, doc.canonicalUrl) !== url || seen.has(url)) continue;
        seen.add(url);
        const dates = [doc.publishedAt, doc.lastReviewedAt]
          .filter((date): date is string => typeof date === "string" && Number.isFinite(Date.parse(date)))
          .sort((a, b) => Date.parse(b) - Date.parse(a));
        entries.push({ url, ...(dates[0] ? { lastModified: dates[0] } : {}) });
      }
      if (!result.hasNextPage) break;
      page += 1;
    }
    return { hasPublished, entries };
  }, { hasPublished: false, entries: [] }),
  ["insights", "sitemap-inventory-compliance-v1"],
  cacheOptions,
);

export async function getInsightsSitemapInventory() {
  if (!isInsightsPublicEnabled() || !isCmsConfigured()) return { hasPublished: false, entries: [] };
  return cachedSitemapInventory();
}

const cachedTreatmentArticles = unstable_cache(
  async (slugs: string[]) => readPublished(async (payload) => {
    const result = await payload.find({
      collection: "insights",
      where: { and: [PUBLISHED, { slug: { in: slugs } }] },
      limit: slugs.length,
      depth: 2,
      draft: false,
      overrideAccess: true,
      pagination: false,
    });
    const docs = publicSafeDocs(result.docs as unknown as InsightsDoc[]).filter((doc) =>
      doc.slug && doc.indexable !== false &&
      resolveInsightCanonical(insightsArticlePath(doc.slug), doc.canonicalUrl) === productionUrl(insightsArticlePath(doc.slug)),
    );
    const cards = mapArticleCards(docs);
    return slugs.flatMap((slug) => cards.filter((card) => card.slug === slug));
  }, []),
  ["insights", "treatment-links-compliance-v1"],
  cacheOptions,
);

export async function getTreatmentArticles(slugs: string[]) {
  if (!slugs.length || !isInsightsPublicEnabled() || !isCmsConfigured()) return [];
  return optionalListing(() => cachedTreatmentArticles(slugs));
}

const cachedArticleBySlug = unstable_cache(
  async (slug: string) =>
    readPublished(
      async (payload) => {
        const result = await payload.find({
          collection: "insights",
          where: { and: [PUBLISHED, { slug: { equals: slug } }] },
          limit: 1,
          depth: 2,
          draft: false,
          overrideAccess: true,
          pagination: false,
        });
        const doc = result.docs[0] as unknown as InsightsDoc | undefined;
        const safe = doc ? publicSafeDoc(doc) : null;
        return safe ? mapArticle(safe) : null;
      },
      null,
    ),
  ["insights", "article-compliance-v1"],
  cacheOptions,
);

const cachedSettings = unstable_cache(
  async () =>
    safeCmsRead(
      "insights settings",
      async (payload) => {
        const settings = await payload.findGlobal({
          slug: "insights-settings",
          depth: 0,
          overrideAccess: true,
        });
        return settings as Partial<InsightsSettings> | null;
      },
      null,
    ),
  ["insights", "settings"],
  cacheOptions,
);

/** True while the CMS editor is previewing unpublished work. */
export async function isDraftPreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

export async function getInsightsSettings(): Promise<InsightsSettings> {
  const settings = await cachedSettings();
  const safeText = (value?: string | null) => value && !containsRegulatedSubstanceReference(value) ? value.trim() : "";
  return {
    introHeading: safeText(settings?.introHeading) || INSIGHTS_HEADING,
    introBody: safeText(settings?.introBody) || INSIGHTS_SUPPORTING,
    medicalAuthorship: safeText(settings?.medicalAuthorship) || MEDICAL_AUTHORSHIP_STATEMENT,
    contactHeading: safeText(settings?.contactHeading) || INSIGHTS_CONTACT_HEADING,
    contactBody: safeText(settings?.contactBody) || INSIGHTS_CONTACT_BODY,
  };
}

export async function getPublishedArticles(): Promise<InsightsArticleCard[]> {
  return optionalListing(cachedPublishedArticles);
}

export async function getFeaturedArticles(): Promise<InsightsArticleCard[]> {
  return optionalListing(cachedFeaturedArticles);
}

export async function getArticlesByTopic(topic: string): Promise<InsightsArticleCard[]> {
  return optionalListing(() => cachedArticlesByTopic(topic));
}

/** Topic-filtered listing for `/insights/`, or everything when no filter is set. */
export async function getPublicArticleCards(
  topic?: string | null,
): Promise<InsightsArticleCard[]> {
  if (topic) return getArticlesByTopic(topic);
  return getPublishedArticles();
}

export async function getIndexableArticleSlugs(): Promise<string[]> {
  return cachedIndexableSlugs();
}

/**
 * A single article. `preview` is only ever true for an authenticated CMS
 * editor who came through the signed preview route, and is the only path that
 * reads Payload's draft version.
 */
export async function getArticleBySlug(
  slug: string,
  preview = false,
): Promise<InsightsArticle | null> {
  if (!preview) return cachedArticleBySlug(slug);

  return safeCmsRead(
    `draft article ${slug}`,
    async (payload) => {
      const result = await payload.find({
        collection: "insights",
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 2,
        draft: true,
        overrideAccess: true,
        pagination: false,
      });
      const doc = result.docs[0] as unknown as InsightsDoc | undefined;
      return doc ? mapArticle(doc) : null;
    },
    null,
  );
}

/**
 * Related articles for the bottom of an article page: the editor's picks
 * first, then published articles sharing a topic.
 */
export async function getRelatedArticles(
  article: Pick<InsightsArticle, "id" | "slug" | "topics" | "relatedArticles">,
  limit = 3,
): Promise<InsightsArticleCard[]> {
  const candidates = await getPublishedArticles();
  const available = new Set(candidates.map((candidate) => candidate.slug));
  const picked = (article.relatedArticles ?? []).filter(
    (related) => related.slug !== article.slug && available.has(related.slug),
  );
  if (picked.length >= limit) return picked.slice(0, limit);

  const topics = article.topics ?? [];
  if (!topics.length) return picked;

  const seen = new Set([article.slug, ...picked.map((related) => related.slug)]);
  const byTopic = candidates.filter((candidate) => {
    if (seen.has(candidate.slug)) return false;
    return (candidate.topics ?? []).some((topic) => topics.includes(topic));
  });

  return [...picked, ...byTopic].slice(0, limit);
}

/**
 * The public section stays hidden until the launch flag is set, the CMS is
 * connected and at least one article is genuinely published.
 */
export async function shouldExposeInsightsPublicly(): Promise<boolean> {
  if (!isInsightsPublicEnabled() || !isCmsConfigured()) return false;
  const articles = await getPublishedArticles();
  return articles.length > 0;
}

/** Guard used by the article route before rendering anything. */
export function canShowArticle(
  article: Pick<InsightsArticle, "slug" | "status" | "publishedAt">,
  preview: boolean,
): boolean {
  if (preview) return Boolean(article.slug);
  if (!isInsightsPublicEnabled()) return false;
  return isPublishedArticle({
    slug: article.slug,
    _status: article.status,
    publishedAt: article.publishedAt,
  });
}
