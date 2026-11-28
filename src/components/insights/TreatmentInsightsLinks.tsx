import Link from "next/link";
import { insightsArticlePath } from "@/lib/insights";
import { getTreatmentArticles } from "@/lib/payload/insights";

export async function TreatmentInsightsLinks({ slugs }: { slugs: string[] }) {
  const articles = await getTreatmentArticles(slugs);
  if (!articles.length) return null;
  return (
    <section className="tms-section bg-[var(--nl-cream)]" aria-labelledby="treatment-insights-heading">
      <div className="tms-wrap">
        <h2 id="treatment-insights-heading" className="tms-h2">Further reading</h2>
        <ul className="mt-4 space-y-3">
          {articles.map((article) => (
            <li key={article.id}>
              <Link className="tms-text-link" href={insightsArticlePath(article.slug)}>
                {article.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
