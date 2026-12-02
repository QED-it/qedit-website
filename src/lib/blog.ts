import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const BLOG_DIR = path.join(process.cwd(), 'src', 'content', 'blog');

export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  authors: string[];
  image?: string;
  content: string;
}

function readPost(slug: string): Post {
  const { data, content } = matter(fs.readFileSync(path.join(BLOG_DIR, `${slug}.md`), 'utf8'));
  return {
    slug,
    title: data.title,
    description: data.description,
    date: data.date,
    authors: data.authors ?? [],
    image: data.image,
    content,
  };
}

/** All posts, newest first. */
export function getPosts(): Post[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => readPost(f.replace(/\.md$/, '')))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | null {
  return fs.existsSync(path.join(BLOG_DIR, `${slug}.md`)) ? readPost(slug) : null;
}
