export const OG_IMAGE = '/images/qedit-og.png';

export const OG_DEFAULTS = {
  locale: 'en_US',
  type: 'website' as const,
  siteName: 'QEDIT',
  images: [OG_IMAGE],
};

export const TWITTER_DEFAULTS = {
  card: 'summary_large_image' as const,
  images: [OG_IMAGE],
};

export interface SocialOptions {
  title: string;
  description?: string;
  url: string;
  // Page-specific share image (1200x630), e.g. from an `ogImage` front matter field.
  // Defaults to the QEDIT image.
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
}

/** Open Graph and Twitter metadata for a page, on top of the site defaults. */
export function socialMetadata({ title, description, url, image, imageAlt, type = 'website' }: SocialOptions) {
  const images = image ? [{ url: image, width: 1200, height: 630, alt: imageAlt ?? title }] : OG_DEFAULTS.images;
  return {
    openGraph: { ...OG_DEFAULTS, type, title, description, url, images },
    twitter: { ...TWITTER_DEFAULTS, title, description, images },
  };
}
