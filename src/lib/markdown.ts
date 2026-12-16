import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { marked, type Tokens } from 'marked';
import katex from 'katex';
import { addNofollow } from './links.mjs';

const contentDirectory = path.join(process.cwd(), 'src/content');

interface CalloutToken extends Tokens.Generic {
  meta: string;
  text: string;
}

interface MathToken extends Tokens.Generic {
  text: string;
}

// Hackmd-style blocks like :::danger etc
const CALLOUTS: Record<string, { cls: string; label: string }> = {
  danger:  { cls: 'border-red-300 bg-red-50 text-red-900',        label: 'Critical' },
  warning: { cls: 'border-amber-300 bg-amber-50 text-amber-900',  label: 'Warning' },
  info:    { cls: 'border-blue-300 bg-blue-50 text-blue-900',     label: 'Note' },
  success: { cls: 'border-green-300 bg-green-50 text-green-900',  label: 'No issue' },
};
const calloutExtension = {
  name: 'callout',
  level: 'block' as const,
  start(src: string) {
    return src.match(/^:::/)?.index;
  },
  tokenizer(src: string) {
    const rule = /^:::(danger|warning|info|success)\s*\n([\s\S]*?)\n:::/;
    const match = rule.exec(src);
    if (match) {
      return {
        type: 'callout',
        raw: match[0],
        meta: match[1],
        text: match[2].trim(),
        tokens: [],
      };
    }
  },
  renderer(token: CalloutToken) {
    const c = CALLOUTS[token.meta] ?? CALLOUTS.info;
    const inner = marked.parse(token.text);
    return `<div class="not-prose callout mb-4 min-w-0 max-w-full rounded-lg border px-5 py-4 ${c.cls} [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:min-w-0 [&_p]:break-words [&_p]:overflow-wrap-anywhere">${inner}</div>`;
  },
};

const escapeAttr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

interface CtaToken extends Tokens.Generic {
  href: string;
  label: string;
  text: string;
}

// A call to action: `:::cta /contact-us/ Get in touch`, then the text, then `:::`.
// The link and button label are optional: they default to the contact page.
const CTA_HREF = '/contact-us/';
const CTA_LABEL = 'Get in touch';
const ctaExtension = {
  name: 'cta',
  level: 'block' as const,
  start(src: string) {
    return src.match(/^:::cta/m)?.index;
  },
  tokenizer(src: string) {
    const m = /^:::cta(?:[ \t]+(\S+)(?:[ \t]+([^\n]+?))?)?[ \t]*\n([\s\S]*?)\n:::/.exec(src);
    if (m) {
      return {
        type: 'cta',
        raw: m[0],
        href: m[1] ?? CTA_HREF,
        label: m[2]?.trim() || CTA_LABEL,
        text: m[3].trim(),
        tokens: [],
      };
    }
  },
  renderer(token: CtaToken) {
    const inner = marked.parse(token.text);
    return `<aside class="not-prose my-12 rounded-2xl border border-sky-100 bg-sky-50 px-6 py-8 md:px-10 md:py-10">
<div class="text-lg leading-relaxed text-gray-800 [&_a]:text-[#38b1df] [&_a]:underline [&_p+p]:mt-3 [&_strong]:text-gray-900">${inner}</div>
<a href="${escapeAttr(token.href)}" class="mt-6 inline-block rounded-full bg-[#38b1df] px-8 py-3 text-lg font-medium text-white no-underline transition-colors hover:bg-[#2c97c2]">${escapeAttr(token.label)} &rarr;</a>
</aside>`;
  },
};

// Config to nicely render latex equations in markdown
const mathBlock = {
  name: 'mathBlock',
  level: 'block' as const,
  start(src: string) { return src.indexOf('$$'); },
  tokenizer(src: string) {
    const m = /^\$\$([\s\S]+?)\$\$/.exec(src);
    if (m) return { type: 'mathBlock', raw: m[0], text: m[1].trim(), tokens: [] };
  },
  renderer(token: MathToken) {
    return katex.renderToString(token.text, { displayMode: true, throwOnError: false });
  },
};
const mathInline = {
  name: 'mathInline',
  level: 'inline' as const,
  start(src: string) { return src.indexOf('$'); },
  tokenizer(src: string) {
    const m = /^\$([^\$\n]+?)\$/.exec(src);
    if (m) return { type: 'mathInline', raw: m[0], text: m[1].trim(), tokens: [] };
  },
  renderer(token: MathToken) {
    return katex.renderToString(token.text, { displayMode: false, throwOnError: false });
  },
};

marked.use({
  extensions: [calloutExtension, ctaExtension, mathBlock, mathInline],
  hooks: { postprocess: addNofollow },
});

export function getMarkdownData<T>(subFolder: string, fileName: string): { data: T; content: string } {
    const filePath = path.join(contentDirectory, subFolder, fileName);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContents);
    return { data: data as T, content };
}

export function getMarkdownFiles<T>(subFolder: string): Array<{ fileName: string; data: T; content: string }> {
    const directoryPath = path.join(contentDirectory, subFolder);
    const fileNames = fs.readdirSync(directoryPath);
    return fileNames.map((fileName) => {
        const filePath = path.join(directoryPath, fileName);
        const fileContents = fs.readFileSync(filePath, 'utf8');
        const { data, content } = matter(fileContents);
        return { fileName, data: data as T, content };
    });
}

export async function markdownToHtml(md: string): Promise<string> {
  return marked.parse(md);
}

export interface Heading {
  id: string;
  text: string;
  depth: number;
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}

const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();

/** Markdown to HTML with an id on each h2 and h3, and those headings for a table of contents. */
export async function markdownToArticle(md: string): Promise<{ html: string; headings: Heading[] }> {
  const headings: Heading[] = [];
  const used = new Map<string, number>();
  const html = (await marked.parse(md)).replace(
    /<h([23])>([\s\S]*?)<\/h\1>/g,
    (_, depth: string, inner: string) => {
      const text = plainText(inner);
      const base = slugify(text);
      const n = used.get(base) ?? 0;
      used.set(base, n + 1);
      const id = n ? `${base}-${n + 1}` : base;
      headings.push({ id, text, depth: Number(depth) });
      return `<h${depth} id="${id}">${inner}</h${depth}>`;
    },
  );
  return { html, headings };
}
