import type { Heading } from '@/lib/markdown';

const PROSE =
  'prose prose-lg max-w-none min-w-0 prose-headings:font-semibold prose-a:text-[#38b1df] [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto';

// Fewer sections than this: no table of contents
const MIN_SECTIONS = 3;

/** Long-form HTML, left-aligned, with a table of contents on the right on large screens. */
export default function ArticleBody({
  html,
  headings,
  label = 'On this page',
}: {
  html: string;
  headings: Heading[];
  label?: string;
}) {
  const toc = headings.filter((h) => h.depth === 2);
  const showToc = toc.length >= MIN_SECTIONS;

  return (
    <div className={showToc ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-16' : ''}>
      <div className="min-w-0 max-w-3xl overflow-hidden">
        <div className={PROSE} dangerouslySetInnerHTML={{ __html: html }} />
      </div>

      {showToc && (
        <nav aria-label={label} className="hidden lg:block">
          <div className="sticky top-40">
            <p className="text-sm font-semibold text-gray-900">{label}</p>
            <ol className="mt-4 space-y-2 border-l border-gray-200 text-sm">
              {toc.map((h) => (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    className="-ml-px block border-l-2 border-transparent pl-4 text-gray-600 hover:border-[#38b1df] hover:text-[#38b1df]"
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
      )}
    </div>
  );
}
