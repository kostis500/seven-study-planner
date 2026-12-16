const pageAssets = {
  '/': (
    <>
      <meta property="og:type" content="website" />
      <meta property="og:title" content="Seven: a study planner for students and exams" />
      <meta
        property="og:description"
        content="Your grades and tests in, a week of study sessions out, weak topics first."
      />
      <meta property="og:image" content="share.jpg" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="site-kind" content="software" />
      <meta name="page-type" content="software" />
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/assets/ui/cards.css" />
      <link rel="stylesheet" href="/assets/motion/motion.css" />
      <link rel="stylesheet" href="/assets/backgrounds/backgrounds.css" />
      <link rel="stylesheet" href="/assets/layout/layout.css" />
      <link rel="stylesheet" href="/assets/icons/icon.css" />
      <style>
        {
          ':root {\n  --p-bg: #ffffff; --p-surface: #f3f3f2; --p-ink: #111111; --p-muted: #686868;\n  --p-accent: #4cc38a; --p-accent-ink: #111111; --p-action: #111111; --p-action-ink: #ffffff;\n  --p-inv-bg: #111111; --p-inv-surface: #1e1e1e; --p-inv-ink: #ffffff; --p-inv-muted: #9a9a9a;\n  --p-inv-accent: #4cc38a; --p-inv-accent-ink: #111111; --p-inv-action: #ffffff; --p-inv-action-ink: #111111;\n  --font-display: "Geist", system-ui, sans-serif;\n  --font-text: "Geist", system-ui, sans-serif;\n  --font-mono: "Geist Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;\n  --display-weight: 500;\n  --display-tracking: -0.035em;\n  --display-tracking-xl: -0.045em;\n}'
        }
      </style>
      <link rel="stylesheet" href="/assets/ui/base.css" />
      <link rel="stylesheet" href="/seven.css" />
      <link rel="stylesheet" href="/hero.css" />
      <link rel="stylesheet" href="/week.css" />
      <link rel="stylesheet" href="/grades.css" />
      <link rel="stylesheet" href="/planning.css" />
      <link rel="stylesheet" href="/dot.css" />
      <link rel="stylesheet" href="/faq.css" />
      <link rel="stylesheet" href="/close.css" />
      <link rel="stylesheet" href="/theme.css" />
      <script
        dangerouslySetInnerHTML={{
          __html:
            "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)",
        }}
      />
      <script src="/assets/backgrounds/backgrounds.js" />
      <script
        dangerouslySetInnerHTML={{
          __html:
            "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)",
        }}
      />
      <link rel="modulepreload" href="/assets/moments/moments.js" />
      <link rel="modulepreload" href="/assets/moments/lib.js" />
      <link rel="modulepreload" href="/assets/moments/iris-opens/moment.js" />
    </>
  ),
  '/login': (
    <>
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/study-brand.css" />
      <link rel="stylesheet" href="/seven.css" />
      <link rel="stylesheet" href="/hero.css" />
      <link rel="stylesheet" href="/login.css" />
      <link rel="stylesheet" href="/theme.css" />
    </>
  ),
  '/admin': (
    <>
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/seven.css" />
      <link rel="stylesheet" href="/hero.css" />
      <link rel="stylesheet" href="/theme.css" />
      <link rel="stylesheet" href="/admin.css" />
    </>
  ),
  '/setup': (
    <>
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/seven.css" />
      <link rel="stylesheet" href="/hero.css" />
      <link rel="stylesheet" href="/theme.css" />
      <link rel="stylesheet" href="/setup.css" />
      <link rel="stylesheet" href="/universities.css" />
    </>
  ),
  '/dashboard': (
    <>
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/study-brand.css" />
      <link rel="stylesheet" href="/seven.css" />
      <link rel="stylesheet" href="/hero.css" />
      <link rel="stylesheet" href="/sidebar.css" />
      <link rel="stylesheet" href="/topbar.css" />
      <link rel="stylesheet" href="/today.css" />
      <link rel="stylesheet" href="/thisweek.css" />
      <link rel="stylesheet" href="/gradebook.css" />
      <link rel="stylesheet" href="/tests.css" />
      <link rel="stylesheet" href="/subject.css" />
      <link rel="stylesheet" href="/askdot.css" />
      <link rel="stylesheet" href="/community.css" />
      <link rel="stylesheet" href="/theme.css" />
      <link rel="stylesheet" href="/dashboard-forms.css" />
      <link rel="stylesheet" href="/universities.css" />
      <link rel="stylesheet" href="/inbox.css" />
      <link rel="stylesheet" href="/friends.css" />
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try { if ((localStorage.getItem('seven:sidebar') ?? (innerWidth < 1100 ? 'folded' : 'open')) === 'folded') document.documentElement.dataset.sidebar = 'folded'; } catch {}",
        }}
      />
    </>
  ),
  info: (
    <>
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/seven.css" />
      <link rel="stylesheet" href="/hero.css" />
      <link rel="stylesheet" href="/information.css" />
      <link rel="stylesheet" href="/theme.css" />
    </>
  ),
  '/docs/[[...slug]]': (
    <>
      <link rel="stylesheet" href="/assets/system.css" />
      <link rel="stylesheet" href="/seven.css" />
      <link rel="stylesheet" href="/hero.css" />
      <link rel="stylesheet" href="/information.css" />
      <link rel="stylesheet" href="/theme.css" />
      <link rel="stylesheet" href="/docs.css" />
    </>
  ),
};

const informationPages = new Set(['/accessibility', '/cookies', '/help', '/privacy', '/terms']);
const unindexedPages = new Set(['/admin', '/dashboard', '/login', '/setup', '/signup']);

export const bodyClasses = {
  '/admin': 'admin',
  '/dashboard': 'db',
  '/docs/[[...slug]]': 'info-page docs-page',
  ...Object.fromEntries([...informationPages].map((page) => [page, 'info-page'])),
};

export const tonalPages = new Set(['/', '/dashboard', '/login', '/setup', '/signup']);

export default function DocumentHead({ page }) {
  const fonts = page === '/' ? 'Geist:wght@400..700&family=Geist+Mono:wght@400..500' : 'Geist:wght@400..700';
  const assets = informationPages.has(page) ? 'info' : page === '/signup' ? '/login' : page;

  return (
    <>
      {unindexedPages.has(page) ? <meta name="robots" content="noindex" /> : null}
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <meta name="theme-color" content="#ffffff" />
      <script src="/theme.js" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href={`https://fonts.googleapis.com/css2?family=${fonts}&display=swap`} rel="stylesheet" />
      {pageAssets[assets]}
    </>
  );
}
