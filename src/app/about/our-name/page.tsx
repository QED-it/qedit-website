import Link from 'next/link';
import { getMarkdownData, markdownToArticle } from '@/lib/markdown';
import ArticleBody from '@/components/ArticleBody';
import FAQAccordion from '@/components/FAQAccordion';
import { OG_DEFAULTS, TWITTER_DEFAULTS } from '@/lib/seo';

interface OurNameContent {
  title: string;
  metaTitle: string;
  description: string;
  faq: Array<{ question: string; answer: string }>;
}

const URL = 'https://qed-it.com/about/our-name/';

const { data, content } = getMarkdownData<OurNameContent>('pages', 'our-name.md');

export default async function OurName() {
  const { html, headings } = await markdownToArticle(content);

  return (
    <article className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            name: data.metaTitle,
            description: data.description,
            url: URL,
            about: { '@id': 'https://qed-it.com/#organization' },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: data.faq.map((q) => ({
              '@type': 'Question',
              name: q.question,
              acceptedAnswer: { '@type': 'Answer', text: q.answer },
            })),
          }),
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-44 pb-24">
        <Link href="/about-us/" className="text-sm text-[#38b1df] font-medium hover:underline">
          ← About us
        </Link>

        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-gray-900 mt-8 mb-8 max-w-4xl">
          {data.title}
        </h1>

        <ArticleBody html={html} headings={headings} />

        <section className="max-w-3xl mt-16">
          <p className="text-xs uppercase tracking-widest text-[#38b1df] font-medium mb-2">FAQ</p>
          <FAQAccordion questions={data.faq} />
        </section>
      </div>
    </article>
  );
}

export const metadata = {
  title: `${data.metaTitle} | QEDIT`,
  description: data.description,
  alternates: {
    canonical: URL,
  },
  openGraph: {
    ...OG_DEFAULTS,
    title: `${data.metaTitle} | QEDIT`,
    description: data.description,
    url: URL,
  },
  twitter: {
    ...TWITTER_DEFAULTS,
    title: `${data.metaTitle} | QEDIT`,
    description: data.description,
  },
};
