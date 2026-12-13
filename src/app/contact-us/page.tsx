import Image from 'next/image';
import Script from 'next/script';
import { getMarkdownData } from '@/lib/markdown';
import { OG_DEFAULTS, TWITTER_DEFAULTS } from '@/lib/seo';

interface ContactContent {
  title: string;
  intro: string;
  email: string;
  emailLabel: string;
  emailNote: string;
  formTitle: string;
  tallyFormId: string;
}

export default function ContactUs() {
  const { data } = getMarkdownData<ContactContent>('pages', 'contact-us.md');
  const tallySrc = `https://tally.so/embed/${data.tallyFormId}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: 'Contact QEDIT',
            url: 'https://qed-it.com/contact-us/',
            about: { '@id': 'https://qed-it.com/#organization' },
            mainEntity: {
              '@type': 'ContactPoint',
              contactType: 'sales',
              email: data.email,
              url: 'https://qed-it.com/contact-us/',
            },
          }),
        }}
      />
      <div className="min-h-screen bg-white relative pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-4xl font-semibold text-gray-900 mb-6">{data.title}</h1>
            <p className="text-xl text-gray-600 mb-10">{data.intro}</p>

            <div className="rounded-2xl border border-[#38b1df] bg-[#EAF9FF] p-6 sm:p-8 mb-12">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#1E97C8] mb-2">
                {data.emailLabel}
              </p>
              <a
                href={`mailto:${data.email}`}
                className="block break-all text-2xl sm:text-3xl font-semibold text-gray-900 hover:text-[#1E97C8]"
              >
                {data.email}
              </a>
              <p className="text-gray-600 mt-3">{data.emailNote}</p>
            </div>

            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{data.formTitle}</h2>
            <iframe
              src={tallySrc}
              data-tally-src={tallySrc}
              loading="lazy"
              width="100%"
              height="600"
              title={data.formTitle}
              className="w-full border-0"
            />
            <noscript>
              <p className="text-gray-600 mt-4">
                The form needs JavaScript. Email us at{' '}
                <a href={`mailto:${data.email}`} className="text-[#38b1df]">{data.email}</a>.
              </p>
            </noscript>
          </div>
        </div>

        {/* Decorative stripes */}
        <div className="absolute bottom-0 right-0 pointer-events-none flex justify-end w-full">
          <Image
            src="/images/layout/stripes-02.png"
            alt="Decorative stripes"
            width={600}
            height={300}
            className="w-full h-auto md:w-[600px]"
            sizes="(max-width: 768px) 100vw, 600px"
            priority={false}
          />
        </div>
      </div>
      <Script src="https://tally.so/widgets/embed.js" strategy="lazyOnload" />
    </>
  );
}

export const metadata = {
  title: 'Contact QEDIT - Audits, Post-Quantum Migration & Formal Verification',
  description:
    'Talk to QEDIT about a security audit, a post-quantum cryptography migration, or a formal-verification engagement. Tell us what you are building and where you would like our expertise, and we will get back to you.',
  alternates: {
    canonical: 'https://qed-it.com/contact-us/',
  },
  openGraph: {
    ...OG_DEFAULTS,
    title: 'Contact QEDIT - Audits, Post-Quantum Migration & Formal Verification',
    description:
      'Talk to QEDIT about a security audit, a post-quantum cryptography migration, or a formal-verification engagement.',
    url: 'https://qed-it.com/contact-us/',
  },
  twitter: {
    ...TWITTER_DEFAULTS,
    title: 'Contact QEDIT - Audits, Post-Quantum Migration & Formal Verification',
  },
};
