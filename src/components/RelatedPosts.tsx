import Link from 'next/link';
import WorkCard from '@/components/WorkCard';
import type { Post } from '@/lib/blog';
import { formatDate } from '@/lib/utils';

export default function RelatedPosts({
  title,
  posts,
  links = [],
  tone = 'white',
  containerClassName = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20',
  titleClassName = 'text-2xl md:text-3xl font-semibold text-gray-900',
}: {
  title: string;
  posts: Post[];
  links?: { href: string; text: string }[];
  tone?: 'white' | 'gray';
  containerClassName?: string;
  titleClassName?: string;
}) {
  if (posts.length === 0) return null;

  return (
    <section className={`${tone === 'gray' ? 'bg-gray-50' : 'bg-white'} border-t border-gray-100`}>
      <div className={containerClassName}>
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-10">
          <h2 className={titleClassName}>{title}</h2>
          <div className="flex flex-wrap gap-6">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-[#38b1df] font-medium hover:underline">
                {l.text} →
              </Link>
            ))}
            <Link href="/blog" className="text-[#38b1df] font-medium hover:underline">
              All articles →
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((p) => (
            <WorkCard
              key={p.slug}
              href={`/blog/${p.slug}`}
              work={{ slug: p.slug, title: p.title, context: formatDate(p.date), summary: p.description }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
