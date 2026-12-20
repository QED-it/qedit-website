import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import type { WorkType } from '@/types/blocks';

// Base directory for service content. Align this with however lib/markdown
// resolves content on your setup (your tree has content under src/content).
const SERVICES_DIR = path.join(process.cwd(), 'src', 'content', 'services');

export interface ServiceMeta {
  slug: string;
  title: string;
  shortTitle?: string; // short label for CTAs / nav, e.g. "security audits"
  tagline?: string;
  intro?: string;
  metaTitle?: string; // SEO <title>, independent of on-page <h1>
  metaDescription?: string; // SEO meta description
  ogImage?: string; // social share image, defaults to the QEDIT image
  ogImageAlt?: string;
  order?: number;
  blogTitle?: string; // heading of the blog posts block
  blogTopics?: string[]; // blog topics shown on the service and its work pages
  content: string; // markdown body (long-form intro)
}

export interface WorkMeta {
  slug: string;
  service: string;
  title: string;
  context?: string;
  types?: WorkType[];
  summary?: string;
  metaTitle?: string; // SEO <title>, independent of on-page <h1>
  metaDescription?: string; // SEO meta description
  canonical?: string; // SEO canonical URL override; defaults to self
  ogImage?: string; // social share image, defaults to the QEDIT image
  ogImageAlt?: string;
  blogTopics?: string[]; // overrides the service's blog topics; [] hides the block
  heroImage?: string; // image above the write-up, 1200x630
  heroImageAlt?: string;
  date?: string;
  report?: string; // link to the report / repo / talk
  reportLabel?: string; // report button text, default "Read the report"
  order?: number;
  content: string; // markdown body = the write-up
}

function readMd(file: string) {
  return matter(fs.readFileSync(file, 'utf8'));
}

/** All service slugs = the directories under content/services. */
export function getServiceSlugs(): string[] {
  if (!fs.existsSync(SERVICES_DIR)) return [];
  return fs
    .readdirSync(SERVICES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
}

/** The intro/meta for one service, from its index.md. */
export function getServiceMeta(slug: string): ServiceMeta | null {
  const file = path.join(SERVICES_DIR, slug, 'index.md');
  if (!fs.existsSync(file)) return null;
  const { data, content } = readMd(file);
  return {
    slug,
    title: data.title ?? slug,
    shortTitle: data.shortTitle,
    tagline: data.tagline,
    intro: data.intro,
    metaTitle: data.metaTitle,
    metaDescription: data.metaDescription,
    ogImage: data.ogImage,
    ogImageAlt: data.ogImageAlt,
    order: data.order,
    blogTitle: data.blogTitle,
    blogTopics: data.blogTopics,
    content,
  };
}

export function getAllServices(): ServiceMeta[] {
  return getServiceSlugs()
    .map(getServiceMeta)
    .filter((s): s is ServiceMeta => s !== null)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

/** Every work file under a service (everything except index.md), sorted. */
export function getServiceWorks(slug: string): WorkMeta[] {
  const dir = path.join(SERVICES_DIR, slug);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .map((f) => {
      const workSlug = f.replace(/\.md$/, '');
      const { data, content } = readMd(path.join(dir, f));
      return {
        slug: workSlug,
        service: slug,
        title: data.title ?? workSlug,
        context: data.context,
        types: data.types,
        summary: data.summary,
        canonical: data.canonical,
        date: data.date,
        report: data.report,
        order: data.order,
        content,
      };
    })
    .sort(
      (a, b) =>
        (a.order ?? 999) - (b.order ?? 999) ||
        (b.date ?? '').localeCompare(a.date ?? '')
    );
}

/** A single work + its write-up. */
export function getWork(service: string, work: string): WorkMeta | null {
  const file = path.join(SERVICES_DIR, service, `${work}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = readMd(file);
  return {
    slug: work,
    service,
    title: data.title ?? work,
    context: data.context,
    types: data.types,
    summary: data.summary,
    metaTitle: data.metaTitle,
    metaDescription: data.metaDescription,
    canonical: data.canonical,
    ogImage: data.ogImage,
    ogImageAlt: data.ogImageAlt,
    heroImage: data.heroImage,
    blogTopics: data.blogTopics,
    heroImageAlt: data.heroImageAlt,
    date: data.date,
    report: data.report,
    reportLabel: data.reportLabel,
    order: data.order,
    content,
  };
}

/** Flat list of { service, work } for generateStaticParams on the detail route. */
export function getAllWorkParams(): { service: string; work: string }[] {
  return getServiceSlugs().flatMap((service) =>
    getServiceWorks(service).map((w) => ({ service, work: w.slug }))
  );
}