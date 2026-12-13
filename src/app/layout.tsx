import localFont from 'next/font/local';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CookieConsentBanner from '@/components/CookieConsent';
import { OG_DEFAULTS, TWITTER_DEFAULTS } from '@/lib/seo';
import './globals.css';
import 'katex/dist/katex.min.css';

// Self-hosted (latin subset) so builds do not depend on Google Fonts
const redHatText = localFont({
  src: './fonts/red-hat-text-latin.woff2',
  weight: '300 700',
  display: 'swap',
  fallback: ['sans-serif'],
});

const redHatDisplay = localFont({
  src: './fonts/red-hat-display-latin.woff2',
  weight: '700 900',
  display: 'swap',
  fallback: ['sans-serif'],
  variable: '--font-display',
});

const poppins = localFont({
  src: './fonts/poppins-600-latin.woff2',
  weight: '600',
  display: 'swap',
  fallback: ['sans-serif'],
  variable: '--font-accent',
});

// Site-wide Organization schema. This is what feeds Google's knowledge panel,
// so it belongs in the layout (every page) rather than on the homepage only.
const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://qed-it.com/#organization',
  name: 'QEDIT',
  alternateName: ['QED-it', 'QED It', 'Quedit', 'Q Edit'],
  url: 'https://qed-it.com/',
  logo: {
    '@type': 'ImageObject',
    url: 'https://qed-it.com/images/logos/qedit-logo.svg',
  },
  description:
    'QEDIT is an applied cryptography firm. We formally verify critical Rust and cryptographic code with machine-checked proofs in Lean, audit cryptographic protocols and their implementations, and help organizations migrate to post-quantum cryptography.',
  foundingDate: '2016',
  knowsAbout: [
    'Zero-Knowledge Proofs',
    'Applied Cryptography',
    'Formal Verification',
    'Cryptographic Protocol Design',
    'Security Audits',
    'Zcash Shielded Assets',
    'Post-Quantum Cryptography',
    'Post-Quantum Cryptography Migration',
    'Crypto Agility',
    'Rust Formal Verification',
    'Lean 4',
  ],
  sameAs: [
    'https://x.com/qeditzkp',
    'https://www.linkedin.com/company/qedit',
    'https://github.com/QED-it',
    'https://medium.com/qed-it',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    url: 'https://qed-it.com/contact-us/',
  },
};

export const metadata = {
  title: 'QEDIT - Formal Verification, Cryptography Audits & Post-Quantum Migration',
  description:
    'QEDIT formally verifies critical Rust and cryptographic code with machine-checked proofs in Lean, audits cryptographic protocols, and helps teams migrate to post-quantum cryptography.',
  metadataBase: new URL('https://qed-it.com'),
  // No site-wide canonical: a default here is inherited by every page that
  // doesn't override it, pointing them all at the homepage. Each page sets its own.
  openGraph: {
    ...OG_DEFAULTS,
    title: 'QEDIT - Formal Verification, Cryptography Audits & Post-Quantum Migration',
    description:
      'Formal verification of critical Rust and cryptographic code, cryptography audits, and post-quantum cryptography migration.',
    url: 'https://qed-it.com/',
  },
  twitter: {
    ...TWITTER_DEFAULTS,
    title: 'QEDIT - Formal Verification, Cryptography Audits & Post-Quantum Migration',
    description:
      'Formal verification of critical Rust and cryptographic code, cryptography audits, and post-quantum cryptography migration.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ORGANIZATION_SCHEMA),
          }}
        />
      </head>
      <body className={`${redHatText.className} ${redHatDisplay.variable} ${poppins.variable}`}>
        <Header />
        <main className="min-h-screen pt-20 md:pt-32">
          {children}
        </main>
        <Footer />
        <CookieConsentBanner />
      </body>
    </html>
  );
}