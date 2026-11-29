import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost, getPosts } from '@/lib/blog';
import { markdownToHtml } from '@/lib/markdown';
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

  const bodyHtml = await markdownToHtml(post.content);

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
            author: post.authors.map((name) => ({ '@type': 'Person', name })),
            publisher: { '@type': 'Organization', name: 'QEDIT' },
            mainEntityOfPage: `https://qed-it.com/blog/${slug}/`,
          }),
        }}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-44 pb-24">
        <Link href="/blog" className="text-sm text-[#38b1df] font-medium hover:underline">
          ← Blog
        </Link>

        <p className="text-xs uppercase tracking-widest text-[#38b1df] font-medium mt-8 mb-2">
          {formatDate(post.date)}
        </p>
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-gray-900 mb-4">
          {post.title}
        </h1>
        {post.authors.length > 0 && (
          <p className="text-gray-600 mb-8">By {post.authors.join(', ')}</p>
        )}

        <div className="min-w-0 max-w-full overflow-hidden">
          <div
            className="prose prose-lg max-w-none min-w-0 prose-headings:font-semibold prose-a:text-[#38b1df] [&_pre]:max-w-full [&_pre]:overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        </div>
      </div>
    </article>
  );
}
