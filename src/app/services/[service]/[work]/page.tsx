import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getAllWorkParams,
  getWork,
  getServiceMeta,
  getServiceWorks,
} from '@/lib/services';
import { markdownToArticle } from '@/lib/markdown';
import ArticleBody from '@/components/ArticleBody';
import WorkCard from '@/components/WorkCard';
import RelatedPosts from '@/components/RelatedPosts';
import { getPostsByTopics } from '@/lib/blog';
import { socialMetadata } from '@/lib/seo';
import { linkRel } from '@/lib/links.mjs';

type Params = Promise<{ service: string; work: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllWorkParams();
}

export async function generateMetadata({ params }: { params: Params }) {
  const { service, work } = await params;
  const w = getWork(service, work);
  if (!w) return {};

  // SEO title: explicit metaTitle if set, otherwise the on-page H1.
  const title = w.metaTitle
    ? `${w.metaTitle} | QEDIT`
    : `${w.title} | QEDIT`;

  // SEO description: explicit metaDescription, else summary (truncated by Google).
  const description = w.metaDescription ?? w.summary;

  // Canonical: explicit override (e.g. point a portfolio entry at the ZSA Hub),
  // otherwise the page's own URL.
  const canonical =
    w.canonical ?? `https://qed-it.com/services/${service}/${work}/`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    ...socialMetadata({ title, description, url: canonical, image: w.ogImage, imageAlt: w.ogImageAlt }),
  };
}

export default async function WorkPage({ params }: { params: Params }) {
  const { service, work } = await params;
  const w = getWork(service, work);
  if (!w) notFound();

  const svc = getServiceMeta(service);
  const body = w.content ? await markdownToArticle(w.content) : null;

  // Sibling works in the same service, excluding the current one.
  const otherWorks = getServiceWorks(service).filter((x) => x.slug !== work);

  return (
    <>
      <article className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-44 pb-24">
          <Link
            href={`/services/${service}`}
            className="text-sm text-[#38b1df] font-medium hover:underline"
          >
            ← {svc?.title ?? 'Back'}
          </Link>

          {w.context && (
            <p className="text-xs uppercase tracking-widest text-[#38b1df] font-medium mt-8 mb-2">
              {w.context}
            </p>
          )}
          <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-gray-900 mb-4 max-w-4xl">
            {w.title}
          </h1>

          {w.types && w.types.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {w.types.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center rounded-full bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {w.summary && (
            <p className="text-xl text-gray-700 mb-8 max-w-3xl">{w.summary}</p>
          )}

          {w.report && (
            <a
              href={w.report}
              target="_blank"
              rel={linkRel(w.report)}
              className="inline-block bg-[#38b1df] text-white px-6 py-3 rounded-full font-medium hover:bg-[#2c97c2] transition-colors mb-12"
            >
              {w.reportLabel ?? 'Read the report'} →
            </a>
          )}

          {w.heroImage && (
            <Image
              src={w.heroImage}
              alt={w.heroImageAlt ?? w.title}
              width={1200}
              height={630}
              priority
              className="w-full max-w-3xl h-auto rounded-2xl mb-12"
            />
          )}

          {body && <ArticleBody html={body.html} headings={body.headings} />}
        </div>
      </article>

      {/* Related work in the same service */}
      {otherWorks.length > 0 && (
        <section className="bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-10">
              More {(svc?.shortTitle ?? svc?.title ?? 'related').toLowerCase()} work
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {otherWorks.map((o) => (
                <WorkCard key={o.slug} service={service} work={o} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog posts on this service's topics */}
      {(w.blogTopics ?? svc?.blogTopics) && (
        <RelatedPosts
          title={(w.blogTopics ? null : svc?.blogTitle) ?? 'From the blog'}
          posts={getPostsByTopics(w.blogTopics ?? svc?.blogTopics ?? [])}
          tone={otherWorks.length > 0 ? 'white' : 'gray'}
        />
      )}
    </>
  );
}