import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost, getPosts, getRelatedPosts } from '@/lib/blog';
import { getAllServices } from '@/lib/services';
import RelatedPosts from '@/components/RelatedPosts';
import { markdownToArticle } from '@/lib/markdown';
import ArticleBody from '@/components/ArticleBody';
import { formatDate } from '@/lib/utils';
import { OG_DEFAULTS, TWITTER_DEFAULTS } from '@/lib/seo';

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  const title = `${post.title} | QEDIT`;
  const url = `https://qed-it.com/blog/${slug}/`;
  const images = post.image ? [post.image] : OG_DEFAULTS.images;

  return {
    title,
    description: post.description,
    authors: post.authors.map((name) => ({ name })),
    alternates: {
      canonical: url,
    },
    openGraph: {
      ...OG_DEFAULTS,
      type: 'article',
      title,
      description: post.description,
      url,
      publishedTime: post.date,
      ...(post.updated && { modifiedTime: post.updated }),
      authors: post.authors,
      images,
    },
    twitter: {
      ...TWITTER_DEFAULTS,
      title,
      description: post.description,
      images,
    },
  };
}

export default async function PostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const { html, headings } = await markdownToArticle(post.content);

  const related = getRelatedPosts(post);
  const mainTopic = post.topics[0];
  const relatedTitle =
    mainTopic && related.every((p) => p.topics.includes(mainTopic))
      ? `More on ${mainTopic.toLowerCase()}`
      : 'Related articles';
  const serviceLinks = getAllServices()
    .filter((s) => s.blogTopics?.some((t) => post.topics.includes(t)))
    .map((s) => ({ href: `/services/${s.slug}/`, text: s.title }));

  return (
    <article className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.description,
            datePublished: post.date,
            dateModified: post.updated ?? post.date,
            author: post.authors.map((name) => ({ '@type': 'Person', name })),
            publisher: { '@type': 'Organization', name: 'QEDIT' },
            mainEntityOfPage: `https://qed-it.com/blog/${slug}/`,
            ...(post.topics.length > 0 && { keywords: post.topics.join(', ') }),
          }),
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-44 pb-24">
        <Link href="/blog" className="text-sm text-[#38b1df] font-medium hover:underline">
          ← Blog
        </Link>

        <p className="text-xs uppercase tracking-widest text-[#38b1df] font-medium mt-8 mb-2">
          {formatDate(post.date)}
          {post.updated && <> · Updated {formatDate(post.updated)}</>}
        </p>
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-gray-900 mb-4 max-w-4xl">
          {post.title}
        </h1>
        {post.authors.length > 0 && (
          <p className="text-gray-600 mb-8">By {post.authors.join(', ')}</p>
        )}

        <ArticleBody html={html} headings={headings} label="In this post" />
      </div>
      <RelatedPosts title={relatedTitle} posts={related} links={serviceLinks} tone="gray" />
    </article>
  );
}
