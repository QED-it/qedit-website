import { getPosts } from '@/lib/blog';
import { formatDate } from '@/lib/utils';
import WorkCard from '@/components/WorkCard';
import { OG_DEFAULTS, TWITTER_DEFAULTS } from '@/lib/seo';

export default function BlogPage() {
  const posts = getPosts();

  return (
    <>
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-44 pb-16 md:pb-20">
          <p className="text-sm uppercase tracking-widest text-[#38b1df] font-medium mb-4">
            Blog
          </p>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight text-gray-900 mb-6">
            Notes on applied cryptography
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 max-w-3xl">
            Zero-knowledge proofs, formal verification and protocol security, from the QEDIT team.
          </p>
        </div>
      </section>

      <section className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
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
    </>
  );
}

export const metadata = {
  title: 'Blog - Applied Cryptography, ZK Proofs & Formal Verification | QEDIT',
  description:
    'Articles from the QEDIT team on zero-knowledge proofs, formal verification, protocol design and the security of cryptographic systems.',
  alternates: {
    canonical: 'https://qed-it.com/blog/',
  },
  openGraph: {
    ...OG_DEFAULTS,
    title: 'Blog - Applied Cryptography, ZK Proofs & Formal Verification | QEDIT',
    description: 'Zero-knowledge proofs, formal verification and protocol security, from the QEDIT team.',
    url: 'https://qed-it.com/blog/',
  },
  twitter: {
    ...TWITTER_DEFAULTS,
    title: 'Blog - Applied Cryptography, ZK Proofs & Formal Verification | QEDIT',
  },
};
