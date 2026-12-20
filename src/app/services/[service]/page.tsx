import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getServiceSlugs,
  getServiceMeta,
  getServiceWorks,
} from '@/lib/services';
import { markdownToArticle } from '@/lib/markdown';
import ArticleBody from '@/components/ArticleBody';
import WorkCard from '@/components/WorkCard';
import RelatedPosts from '@/components/RelatedPosts';
import { getPostsByTopics } from '@/lib/blog';
import { socialMetadata } from '@/lib/seo';

type Params = Promise<{ service: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getServiceSlugs().map((service) => ({ service }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { service } = await params;
  const meta = getServiceMeta(service);
  if (!meta) return {};

  // SEO title: explicit metaTitle if set, otherwise the on-page H1.
  const title = meta.metaTitle
    ? `${meta.metaTitle} | QEDIT`
    : `${meta.title} | QEDIT`;

  // SEO description: explicit metaDescription, else intro, else tagline.
  const description = meta.metaDescription ?? meta.intro ?? meta.tagline;

  const url = `https://qed-it.com/services/${service}/`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    ...socialMetadata({ title, description, url, image: meta.ogImage, imageAlt: meta.ogImageAlt }),
  };
}

export default async function ServicePage({ params }: { params: Params }) {
  const { service } = await params;
  const meta = getServiceMeta(service);
  if (!meta) notFound();

  const works = getServiceWorks(service);
  const body = meta.content ? await markdownToArticle(meta.content) : null;

  // Other services, excluding the current one. Skip any with missing meta.
  const otherServices = getServiceSlugs()
    .filter((s) => s !== service)
    .map((s) => ({ slug: s, meta: getServiceMeta(s) }))
    .filter((s): s is { slug: string; meta: NonNullable<ReturnType<typeof getServiceMeta>> } =>
      s.meta != null
    );

  return (
    <>
      {/* Intro */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-44 pb-16 md:pb-20">
          <p className="text-sm uppercase tracking-widest text-[#38b1df] font-medium mb-4">
            Services
          </p>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-gray-900 mb-6 max-w-3xl">
            {meta.title}
          </h1>
          {meta.tagline && (
            <p className="text-xl md:text-2xl text-gray-700 max-w-3xl">
              {meta.tagline}
            </p>
          )}
          {meta.intro && (
            <p className="text-lg text-gray-600 max-w-3xl mt-6">{meta.intro}</p>
          )}
        </div>
      </section>

      {/* Long-form body (from the markdown below the frontmatter) */}
      {body && (
        <section className="bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <ArticleBody html={body.html} headings={body.headings} />
          </div>
        </section>
      )}

      {/* Work list */}
      <section className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-10">
            Our work
          </h2>
          {works.length === 0 ? (
            <p className="text-gray-500">
              More information about our work in this area coming soon. Stay tuned.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {works.map((w) => (
                <WorkCard key={w.slug} service={service} work={w} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-6">
            Have a {(meta.shortTitle ?? meta.title).toLowerCase()} engagement in mind?
          </h2>
          <Link
            href="/contact-us"
            className="inline-block bg-[#38b1df] text-white px-10 py-4 rounded-full text-lg font-medium hover:bg-[#2c97c2] transition-colors"
          >
            Work with us
          </Link>
        </div>
      </section>

      {/* Other services */}
      {otherServices.length > 0 && (
        <section className="bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-10">
              Other services
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {otherServices.map(({ slug, meta: m }) => (
                <Link
                  key={slug}
                  href={`/services/${slug}`}
                  className="group block bg-white p-6 rounded-xl border border-gray-200 hover:border-[#38b1df] transition-colors"
                >
                  <span className="text-xs uppercase tracking-widest text-[#38b1df] font-medium">
                    Services
                  </span>
                  <h3 className="text-lg font-semibold text-gray-900 mt-2 mb-2">
                    {m.title}
                  </h3>
                  {m.tagline && (
                    <p className="text-sm text-gray-600">{m.tagline}</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog posts on this service's topics */}
      {meta.blogTopics && (
        <RelatedPosts
          title={meta.blogTitle ?? 'From the blog'}
          posts={getPostsByTopics(meta.blogTopics)}
        />
      )}
    </>
  );
}