// External links are nofollow by default.
// Only the external domains below get a `follow` link attribute (good for SEO)
/** @type {string[]} */
export const FOLLOW = [
  'zkproof.org',        // the whole site
  'github.com/QED-it',  // that path and everything under it
  'x.com/qeditzkp',
  'linkedin.com/company/qedit',
];

const SITE_HOST = 'qed-it.com';

/** @param {string} href */
function parse(href) {
  try {
    const { protocol, hostname, pathname } = new URL(href, `https://${SITE_HOST}`);
    if (!/^https?:$/.test(protocol)) return null;
    return { host: hostname.replace(/^www\./, ''), path: pathname.toLowerCase().replace(/\/+$/, '') };
  } catch {
    return null;
  }
}

/** @param {string} href */
export function isExternal(href) {
  const url = parse(href);
  return !!url && url.host !== SITE_HOST && !url.host.endsWith(`.${SITE_HOST}`);
}

/** @param {string} href */
export function isNofollow(href) {
  const url = parse(href);
  if (!url || !isExternal(href)) return false;
  return !FOLLOW.some((entry) => {
    const allowed = parse(/^https?:\/\//.test(entry) ? entry : `https://${entry}`);
    return (
      !!allowed &&
      url.host === allowed.host &&
      (url.path === allowed.path || url.path.startsWith(`${allowed.path}/`))
    );
  });
}

/**
 * The rel attribute for a link written in JSX.
 * @param {string} [href]
 */
export function linkRel(href = '') {
  return isNofollow(href) ? 'noopener noreferrer nofollow' : 'noopener noreferrer';
}

/**
 * Add nofollow to the external links of an HTML string, keeping any existing rel.
 * @param {string} html
 */
export function addNofollow(html) {
  return html.replace(/<a\s[^>]*>/gi, (tag) => {
    const href = /\shref=(["'])(.*?)\1/i.exec(tag)?.[2];
    if (!href || !isNofollow(href)) return tag;
    const rel = /\srel=(["'])(.*?)\1/i.exec(tag);
    if (!rel) return tag.replace(/^<a/i, '$& rel="nofollow"');
    if (rel[2].split(/\s+/).includes('nofollow')) return tag;
    return tag.replace(rel[0], ` rel="${`${rel[2]} nofollow`.trim()}"`);
  });
}
