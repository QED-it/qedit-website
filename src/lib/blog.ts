import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const BLOG_DIR = path.join(process.cwd(), 'src', 'content', 'blog');

export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string; // last substantive revision, if after `date`
  authors: string[];
  image?: string;
  topics: string[];
  content: string;
}

function readPost(slug: string): Post {
  const { data, content } = matter(fs.readFileSync(path.join(BLOG_DIR, `${slug}.md`), 'utf8'));
  return {
    slug,
    title: data.title,
    description: data.description,
    date: data.date,
    updated: data.updated,
    authors: data.authors ?? [],
    image: data.image,
    topics: data.topics ?? [],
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

/** Newest posts with at least one of `topics`, excluding `exclude`. */
export function getPostsByTopics(topics: string[], limit = 3, exclude?: string): Post[] {
  return getPosts()
    .filter((p) => p.slug !== exclude && p.topics.some((t) => topics.includes(t)))
    .slice(0, limit);
}

/** Posts sharing the most topics with `post`, newest first on ties, topped up with the latest posts. */
export function getRelatedPosts(post: Post, limit = 3): Post[] {
  const others = getPosts().filter((p) => p.slug !== post.slug);
  const shared = (p: Post) => p.topics.filter((t) => post.topics.includes(t)).length;
  const related = others
    .filter((p) => shared(p) > 0)
    .sort((a, b) => shared(b) - shared(a) || b.date.localeCompare(a.date));
  const rest = others.filter((p) => !related.includes(p));
  return [...related, ...rest].slice(0, limit);
}
