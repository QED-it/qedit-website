import { getMarkdownData, markdownToArticle } from '@/lib/markdown';
import ArticleBody from '@/components/ArticleBody';
import FAQAccordion from '@/components/FAQAccordion';
import { OG_DEFAULTS, TWITTER_DEFAULTS } from '@/lib/seo';

interface OpenSourceContent {
  title: string;
  metaTitle: string;
  description: string;
  projects: Array<{ name: string; description: string; url: string; repo: string; language: string }>;
  faq: Array<{ question: string; answer: string }>;
}

const URL = 'https://qed-it.com/open-source/';

const { data, content } = getMarkdownData<OpenSourceContent>('pages', 'open-source.md');

export default async function OpenSource() {
  const { html, headings } = await markdownToArticle(content);

  return (
    <article className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: data.metaTitle,
            description: data.description,
            url: URL,
            publisher: { '@id': 'https://qed-it.com/#organization' },
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: data.projects.map((p, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                item: {
                  '@type': 'SoftwareSourceCode',
                  name: p.name,
                  description: p.description,
                  url: p.url,
                  codeRepository: p.repo,
                  programmingLanguage: p.language,
                  author: { '@id': 'https://qed-it.com/#organization' },
                },
              })),
            },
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
        <p className="text-sm uppercase tracking-widest text-[#38b1df] font-medium">Open source</p>

        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-gray-900 mt-4 mb-8 max-w-4xl">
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
