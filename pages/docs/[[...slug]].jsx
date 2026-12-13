import ThemeToggle from '../../components/ThemeToggle';
import { useEffect, useRef, useState } from 'react';
import { handbook } from '../../components/handbook';

const guides = handbook.flatMap(({ title, guides }) => guides.map((guide) => ({ ...guide, group: title })));
const overview = {
  slug: '',
  title: 'Seven Docs',
  description: 'Learn how to plan your week, track grades and tests, and get help with Seven.',
  sections: [
    { id: 'guides', title: 'Guides' },
    { id: 'support', title: 'Help' },
  ],
};
const href = (guide) => (guide.slug ? `/docs/${guide.slug}` : '/docs');

const iconPaths = {
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 4 4" />
    </>
  ),
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  back: <path d="M20 12H5m6-6-6 6 6 6" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  link: (
    <path
      d="m10 13 4-4m-5 6-2 2a3.54 3.54 0 1 1-5-5l4-4a3.54 3.54 0 0 1 5 0m2 1 2-2a3.54 3.54 0 1 1 5 5l-4 4a3.54 3.54 0 0 1-5 0"
      transform="translate(1 -1)"
    />
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};

function Icon({ name, className = '' }) {
  return (
    <svg
      className={`docs-icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

function GuideLink({ guide, selected, title = guide.title }) {
  return (
    <a href={href(guide)} aria-current={selected === guide.slug ? 'page' : undefined}>
      {title}
    </a>
  );
}

function Navigation({ selected }) {
  return (
    <nav className="docs-nav" aria-label="Documentation" id="docs-nav">
      {handbook.map(({ title, guides }, index) => (
        <div className="docs-nav-group" key={title}>
          <h2>{title}</h2>
          <ul>
            {index === 0 ? (
              <li>
                <GuideLink guide={overview} selected={selected} title="Overview" />
              </li>
            ) : null}
            {guides.map((guide) => (
              <li key={guide.slug}>
                <GuideLink guide={guide} selected={selected} />
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="docs-nav-help">
        <a href="/help.html">Help</a>
      </div>
    </nav>
  );
}

function Overview() {
  return (
    <div className="docs-overview">
      <section aria-labelledby="guides">
        <h2 id="guides">Guides</h2>
        {handbook.map(({ title, guides }) => (
          <div className="docs-guide-group" key={title}>
            <h3>{title}</h3>
            <ul>
              {guides.map((guide) => (
                <li key={guide.slug}>
                  <a href={href(guide)}>
                    <span>
                      <strong>{guide.title}</strong>
                      <span>{guide.description}</span>
                    </span>
                    <Icon name="arrow" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <section className="docs-support" aria-labelledby="support">
        <h2 id="support">Help</h2>
        <p>
          Find help with <a href="/docs/account#reset-a-password">password resets</a>,{' '}
          <a href="/docs/account#download-your-data">study data</a>, or{' '}
          <a href="/help.html#contact">contact your Seven operator</a>.
        </p>
      </section>
    </div>
  );
}

function Article({ guide, index }) {
  const previous = guides[index - 1] ?? overview;
  const next = guides[index + 1];

  return (
    <div className="docs-article">
      {guide.sections.map(({ id, title, body }) => (
        <section key={id} aria-labelledby={id}>
          <h2 id={id}>
            {title}
            <a className="docs-permalink" href={`#${id}`} aria-label={`Link to ${title}`}>
              <Icon name="link" />
            </a>
          </h2>
          {body}
        </section>
      ))}
      <nav className="docs-pagination" aria-label="More guides">
        <a href={href(previous)}>
          <Icon name="back" />
          <span>
            <small>Previous</small>
            {previous === overview ? 'Overview' : previous.title}
          </span>
        </a>
        {next ? (
          <a href={href(next)}>
            <span>
              <small>Next</small>
              {next.title}
            </span>
            <Icon name="arrow" />
          </a>
        ) : null}
      </nav>
    </div>
  );
}

const normalize = (text) =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

function readText(node) {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(readText).join(' ');
  return node?.props ? readText(node.props.children) : '';
}

const searchEntries = guides
  .flatMap((guide) => [
    { path: href(guide), title: guide.title, subtitle: guide.description },
    ...guide.sections.map(({ id, title, body }) => ({
      path: `${href(guide)}#${id}`,
      title,
      subtitle: guide.title,
      content: readText(body),
    })),
  ])
  .map((entry, order) => ({
    ...entry,
    order,
    searchTitle: normalize(entry.title),
    searchSubtitle: normalize(entry.subtitle),
    text: normalize(`${entry.title} ${entry.subtitle} ${entry.content ?? ''}`),
  }));

function Search({ dialog, input, query, setQuery, scrollArea }) {
  const list = useRef(null);
  const words = normalize(query).split(' ').filter(Boolean);
  const search = words.join(' ');
  const matches = search
    ? searchEntries
        .filter((entry) => words.every((word) => entry.text.includes(word)))
        .sort((a, b) => score(b) - score(a) || a.order - b.order)
    : searchEntries.filter((entry) => entry.content === undefined);

  function score(entry) {
    if (entry.searchTitle === search) return 3;
    if (entry.searchTitle.includes(search)) return 2;
    return entry.searchSubtitle.includes(search) ? 1 : 0;
  }

  function handleKeys(event) {
    const links = [...list.current.querySelectorAll('a')];
    const index = links.indexOf(document.activeElement);
    if (event.key === 'Enter' && document.activeElement === input.current && links.length) {
      event.preventDefault();
      links[0].click();
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || !links.length) return;
    if (index === -1 && document.activeElement !== input.current) return;
    event.preventDefault();
    if (event.key === 'ArrowDown') links[Math.min(index + 1, links.length - 1)].focus();
    else if (index > 0) links[index - 1].focus();
    else if (index === 0) input.current.focus();
    else links.at(-1).focus();
  }

  const status = matches.length
    ? `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`
    : 'No results. Try a different search.';

  return (
    <dialog
      className="docs-search"
      ref={dialog}
      aria-labelledby="docs-search-title"
      onKeyDown={handleKeys}
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current.close();
      }}
    >
      <h2 className="docs-visually-hidden" id="docs-search-title">
        Search documentation
      </h2>
      <div className="docs-search-field">
        <Icon name="search" />
        <input
          ref={input}
          type="search"
          aria-label="Search guides and sections"
          placeholder="Search guides and sections…"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <form method="dialog">
          <button className="docs-icon-button" aria-label="Close search">
            <Icon name="close" />
          </button>
        </form>
      </div>
      <div className="docs-search-body" ref={scrollArea}>
        <p className="docs-search-status" role="status">
          {search ? status : 'Guides'}
        </p>
        <ul className="docs-search-results" ref={list}>
          {matches.map(({ path, title, subtitle }) => (
            <li key={path}>
              <a href={path} onClick={() => dialog.current.close()}>
                <span>
                  <strong>{title}</strong>
                  <small>{subtitle}</small>
                </span>
                <Icon name="chevron" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}

function Contents({ guide, activeId }) {
  return (
    <ul>
      {guide.sections.map(({ id, title }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={activeId === id ? 'location' : undefined}>
            {title}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Docs({ slug }) {
  const index = guides.findIndex((guide) => guide.slug === slug);
  const guide = guides[index] ?? overview;

  const dialog = useRef(null);
  const input = useRef(null);
  const scrollArea = useRef(null);
  const mobileToggle = useRef(null);
  const header = useRef(null);
  const [query, setQuery] = useState('');
  const [apple, setApple] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState(null);

  function openSearch() {
    if (dialog.current.open) return;
    setQuery('');
    scrollArea.current.scrollTop = 0;
    dialog.current.showModal();
    input.current.focus();
  }

  useEffect(() => {
    setApple(/Mac|iPhone|iPad/.test(navigator.platform));
    const viewport = matchMedia('(max-width: 760px)');
    const onResize = () => setMobileOpen(false);
    const onShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    };
    viewport.addEventListener('change', onResize);
    document.addEventListener('keydown', onShortcut);
    return () => {
      viewport.removeEventListener('change', onResize);
      document.removeEventListener('keydown', onShortcut);
    };
  }, []);

  useEffect(() => {
    const headings = guide.sections.map(({ id }) => document.getElementById(id));
    let frame;
    function update() {
      const top = header.current.offsetHeight + 44;
      const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
      const anchor = atBottom && headings.find((heading) => `#${heading.id}` === location.hash);
      const current = anchor || headings.findLast((heading) => heading.getBoundingClientRect().top <= top);
      setActiveId(current?.id ?? null);
    }
    function schedule() {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = null;
          update();
        });
    }
    update();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    addEventListener('hashchange', schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      removeEventListener('hashchange', schedule);
    };
  }, [guide]);

  return (
    <>
      <a className="docs-skip" href="#main">
        Skip to content
      </a>
      <header className="nav docs-header" ref={header}>
        <div className="wrap nav__bar docs-header-inner">
          <div className="docs-header-brand">
            <a className="nav__logo" href="/" aria-label="Seven home">
              <span className="mark" data-mark="seven" aria-hidden="true" />
              Seven
            </a>
            <a
              className="docs-brand-label"
              href="/docs"
              aria-current={guide === overview ? 'page' : undefined}
            >
              Docs
            </a>
          </div>
          <button
            className="docs-search-button"
            type="button"
            aria-label="Search docs"
            aria-haspopup="dialog"
            aria-keyshortcuts={apple ? 'Meta+K' : 'Control+K'}
            onClick={openSearch}
          >
            <Icon name="search" />
            <span>Search docs</span>
            <kbd aria-hidden="true">{apple ? '⌘ K' : 'Ctrl K'}</kbd>
          </button>
          <div className="docs-header-actions">
            <ThemeToggle />
            <a className="docs-open" href="/dashboard.html">
              Open Seven
            </a>
          </div>
        </div>
      </header>
      <div
        className="wrap docs-shell"
        data-mobile-nav={mobileOpen ? 'open' : 'closed'}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && mobileOpen && !event.defaultPrevented) {
            setMobileOpen(false);
            mobileToggle.current.focus();
          }
        }}
      >
        <div className="docs-mobile">
          <button
            className="docs-mobile-toggle"
            type="button"
            ref={mobileToggle}
            aria-expanded={mobileOpen}
            aria-controls="docs-nav"
            onClick={() => setMobileOpen((open) => !open)}
          >
            <Icon name="menu" /> Guides
          </button>
        </div>
        <Navigation selected={slug} />
        <main className="docs-main" id="main" tabIndex={-1}>
          <div className="info__head docs-heading">
            {guide === overview ? null : (
              <nav className="docs-crumb" aria-label="Breadcrumb">
                <a href="/docs">Docs</a>
                <Icon name="chevron" />
                <span>{guide.group}</span>
              </nav>
            )}
            <h1>
              {guide.title}
              <i className="hx__stop" aria-hidden="true" />
            </h1>
            <p className="info__lead">{guide.description}</p>
          </div>
          <div className="docs-reading">
            {guide === overview ? (
              <Overview />
            ) : (
              <>
                <details className="docs-inline-toc">
                  <summary>On this page</summary>
                  <Contents guide={guide} />
                </details>
                <Article guide={guide} index={index} />
              </>
            )}
          </div>
          <aside className="docs-toc">
            <nav aria-labelledby="docs-toc-title">
              <h2 id="docs-toc-title">On this page</h2>
              <Contents guide={guide} activeId={activeId} />
            </nav>
          </aside>
          <footer className="docs-footer">
            <a href="/help.html">Help</a>
            <a href="/privacy.html">Privacy</a>
            <a href="/terms.html">Terms</a>
            <a href="/cookies.html">Cookies</a>
            <a href="/accessibility.html">Accessibility</a>
          </footer>
        </main>
      </div>
      <Search dialog={dialog} input={input} scrollArea={scrollArea} query={query} setQuery={setQuery} />
    </>
  );
}

export function getStaticPaths() {
  return {
    paths: [{ params: { slug: [] } }, ...guides.map((guide) => ({ params: { slug: [guide.slug] } }))],
    fallback: false,
  };
}

export function getStaticProps({ params }) {
  const slug = params.slug?.[0] ?? '';
  const guide = guides.find((guide) => guide.slug === slug) ?? overview;
  return {
    props: {
      slug,
      title: slug ? `${guide.title} | Seven Docs` : guide.title,
      description: guide.description,
    },
  };
}
