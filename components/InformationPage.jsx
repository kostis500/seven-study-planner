import ThemeToggle from './ThemeToggle';

const links = [
  ['privacy', 'Privacy'],
  ['terms', 'Terms'],
  ['cookies', 'Cookies'],
  ['accessibility', 'Accessibility'],
  ['help', 'Help'],
];

export default function InformationPage({ title, description, current, updated, children }) {
  return (
    <>
      <header className="nav info-nav">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#content">
            Skip to content
          </a>
          <a className="nav__logo" href="/" aria-label="Seven, home">
            <span className="mark" data-mark="seven" aria-hidden="true" />
            Seven
          </a>
          <ThemeToggle />
          <a className="info-nav__login" href="/login.html">
            Log in
          </a>
        </div>
      </header>
      <main className="info" id="content" tabIndex={-1}>
        <div className="wrap info__frame">
          <div className="info__head">
            <h1>
              {title}
              <i className="hx__stop" aria-hidden="true" />
            </h1>
            <p className="info__lead">{description}</p>
            {updated ? (
              <p className="info__updated">
                Updated <time dateTime="2026-12-10">December 10, 2026</time>
              </p>
            ) : null}
          </div>
          <div className="info__layout">
            <nav className="info__links" aria-label="Seven information">
              <ul>
                {links.map(([key, label]) => (
                  <li key={key}>
                    <a href={`/${key}.html`} aria-current={current === key ? 'page' : undefined}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <article className="info__copy" aria-label={title}>
              {children}
            </article>
          </div>
        </div>
      </main>
      <footer className="info__foot">
        <p className="wrap">© 2026 Seven</p>
      </footer>
    </>
  );
}
