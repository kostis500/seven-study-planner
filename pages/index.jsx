import { useState } from 'react';
import ThemeToggle from '../components/ThemeToggle';

export default function Index() {
  const [openingDemo, setOpeningDemo] = useState(false);
  const [demoError, setDemoError] = useState('');

  async function tryDemo() {
    setOpeningDemo(true);
    setDemoError('');
    try {
      const now = new Date();
      const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
        .map((part) => String(part).padStart(2, '0')).join('-');
      const response = await fetch('/api/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date }),
        signal: AbortSignal.timeout(10000),
      });
      if (response.ok) {
        window.location.assign('/dashboard.html');
        return;
      }
      const { error } = await response.json();
      setDemoError(error || 'Seven couldn’t open the sample workspace. Try again.');
    } catch {
      setDemoError('Seven couldn’t open the sample workspace. Try again.');
    }
    setOpeningDemo(false);
  }

  return (
    <>
      <header className="nav nav--centre">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">
            Skip to content
          </a>
          <a className="nav__logo" href="#top">
            <span className="mark" data-mark="seven" aria-hidden="true" />
            Seven
          </a>
          <nav className="nav__links" aria-label="Main">
            <div className="nav__item">
              <a className="nav__link" href="#week">
                Week
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#grades">
                Grades
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#rules">
                Planning
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#dot">
                Dot
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#faq">
                Questions
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="/docs">
                Docs
              </a>
            </div>
          </nav>
          <div className="nav__actions">
            <ThemeToggle />
            <a className="nav__link" href="/login.html">
              Log in
            </a>
            <a className="btn btn--primary" href="/signup.html">
              Start your study plan
            </a>
          </div>
          <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>
      <main id="top">
        <section className="hero hx" aria-labelledby="hero-h">
          <div className="wrap hx__wrap">
            <div className="hx__head">
              <h1 id="hero-h" className="hx__title">
                Your grades in
                <i className="hx__stop" aria-hidden="true" />
                <span className="sr">.</span>
                <br />
                Your week out
                <i className="hx__stop" aria-hidden="true" />
                <span className="sr">.</span>
              </h1>
              <div className="hx__aside">
                <p className="hx__lead">
                  Seven reads the marks you get back and the tests coming up, then plans every study session
                  around them. Weak topics come first, and each subject gets time by how far it sits from a 7.
                </p>
                <div className="hx__actions">
                  <button className="btn btn--primary" type="button" onClick={tryDemo} disabled={openingDemo}>
                    {openingDemo ? 'Opening Seven…' : 'Try Seven'}
                  </button>
                  <a className="hx__link" href="/signup.html">
                    Start your study plan
                  </a>
                </div>
                <p className="hx__where">Explore a sample study week without signing up.</p>
                {demoError && <p className="hx__demo-error" role="alert">{demoError}</p>}
              </div>
            </div>
            <figure className="hx__field">
              <canvas className="hx__canvas" aria-hidden="true" />
              <i className="hx__plus hx__plus--l" aria-hidden="true" />
              <i className="hx__plus hx__plus--r" aria-hidden="true" />
              <figcaption className="hx__key">
                <span className="hx__scale" aria-hidden="true">
                  <i>1</i>
                  <i>2</i>
                  <i>3</i>
                  <i>4</i>
                  <i>5</i>
                  <i>6</i>
                  <i>7</i>
                </span>
                <span>One square per mark. The darker it is, the closer to a 7.</span>
              </figcaption>
            </figure>
          </div>
        </section>
        <section className="section wk" id="week" aria-labelledby="week-h">
          <div className="wrap wk__wrap">
            <div className="wk__head">
              <h2 className="wk__title" id="week-h">
                Your week, built from your grades
              </h2>
              <div className="wk__aside">
                <p className="wk__lead">
                  Seven fills the study time you set for each day. Tests get their sessions first. The rest
                  goes to the subjects furthest from a 7, so the paler a subject, the more of your week it
                  gets.
                </p>
                <a className="hx__link" href="#rules">
                  See how it comes together
                </a>
              </div>
            </div>
            <div className="wk__board fill">
              <i className="hx__plus hx__plus--l" aria-hidden="true" />
              <i className="hx__plus hx__plus--r" aria-hidden="true" />
              <i className="hx__plus hx__plus--l wk__foot" aria-hidden="true" />
              <i className="hx__plus hx__plus--r wk__foot" aria-hidden="true" />
              <div className="wk__rail">
                <p className="sr" id="wk-hint">
                  Choose a subject to pick out its sessions in the week.
                </p>
                <p className="wk__cap">
                  <span>Your subjects</span>
                  <span>Average</span>
                </p>
                <ul className="wk__subjects">
                  <li>
                    <button
                      className="wk__subj"
                      type="button"
                      data-s="gr"
                      aria-pressed="false"
                      aria-describedby="wk-hint"
                    >
                      <span className="wk__meter" aria-hidden="true">
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                      <b>Modern Greek</b>
                      <span className="wk__avg">3.0</span>
                      <span className="wk__n">6 sessions this week</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className="wk__subj"
                      type="button"
                      data-s="ma"
                      aria-pressed="false"
                      aria-describedby="wk-hint"
                    >
                      <span className="wk__meter" aria-hidden="true">
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i className="on" style={{ '--p': '80%' }} />
                        <i />
                        <i />
                        <i />
                      </span>
                      <b>Math HL</b>
                      <span className="wk__avg">3.8</span>
                      <span className="wk__n">6 sessions this week</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className="wk__subj"
                      type="button"
                      data-s="cs"
                      aria-pressed="false"
                      aria-describedby="wk-hint"
                    >
                      <span className="wk__meter" aria-hidden="true">
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i className="on" style={{ '--p': '80%' }} />
                        <i />
                        <i />
                        <i />
                      </span>
                      <b>Computer Science HL</b>
                      <span className="wk__avg">3.8</span>
                      <span className="wk__n">4 sessions this week</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className="wk__subj"
                      type="button"
                      data-s="ph"
                      aria-pressed="false"
                      aria-describedby="wk-hint"
                    >
                      <span className="wk__meter" aria-hidden="true">
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i />
                        <i />
                        <i />
                      </span>
                      <b>Physics</b>
                      <span className="wk__avg">4.0</span>
                      <span className="wk__n">7 sessions this week</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className="wk__subj"
                      type="button"
                      data-s="bm"
                      aria-pressed="false"
                      aria-describedby="wk-hint"
                    >
                      <span className="wk__meter" aria-hidden="true">
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i />
                        <i />
                      </span>
                      <b>Business Management</b>
                      <span className="wk__avg">5.0</span>
                      <span className="wk__n">2 sessions this week</span>
                    </button>
                  </li>
                  <li>
                    <button
                      className="wk__subj"
                      type="button"
                      data-s="en"
                      aria-pressed="false"
                      aria-describedby="wk-hint"
                    >
                      <span className="wk__meter" aria-hidden="true">
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i className="on" />
                        <i />
                        <i />
                      </span>
                      <b>English B HL</b>
                      <span className="wk__avg">5.0</span>
                      <span className="wk__n">2 sessions this week</span>
                    </button>
                  </li>
                </ul>
                <ul className="wk__legend">
                  <li>
                    <span className="wk__strip" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                    One 35-minute session, shaded by your grade in that subject
                  </li>
                  <li className="is-event">
                    <span className="wk__strip" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                    Already in your calendar
                  </li>
                  <li className="is-test">
                    <span className="wk__strip" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                    Practice for a test
                  </li>
                </ul>
              </div>
              <div className="wk__plan">
                <p className="wk__cap">
                  <span>7 to 13 December</span>
                  <span>27 sessions, 15 h 45 min</span>
                </p>
                <ol className="wk__days">
                  <li className="wk__day">
                    <h3 className="wk__day-h">
                      <span>Mon</span> <b>7</b>
                    </h3>
                    <ul>
                      <li className="wk__s is-done" data-s="ma">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>
                          <span className="sr">Done. </span>P1: Sequences &amp; series
                        </b>
                        <span>Math, 17:00</span>
                      </li>
                      <li className="wk__s is-done" data-s="ph">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>
                          <span className="sr">Done. </span>A.1 Kinematics
                        </b>
                        <span>Physics, 17:35</span>
                      </li>
                      <li className="wk__s is-done" data-s="gr">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>
                          <span className="sr">Done. </span>Paper 1: guided analysis
                        </b>
                        <span>Modern Greek, 18:10</span>
                      </li>
                      <li className="wk__s is-done" data-s="cs">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>
                          <span className="sr">Done. </span>A4 Machine learning
                        </b>
                        <span>Computer Science, 19:30</span>
                      </li>
                    </ul>
                  </li>
                  <li className="wk__day">
                    <h3 className="wk__day-h">
                      <span>Tue</span> <b>8</b>
                    </h3>
                    <ul>
                      <li className="wk__s is-done" data-s="gr">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>
                          <span className="sr">Done. </span>Paper 2: reading
                        </b>
                        <span>Modern Greek, 17:00</span>
                      </li>
                      <li className="wk__s is-done" data-s="ma">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>
                          <span className="sr">Done. </span>P1: Exponents &amp; logs
                        </b>
                        <span>Math, 17:35</span>
                      </li>
                      <li className="wk__s is-event">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>Football practice</b>
                        <span>18:15 to 19:45</span>
                      </li>
                      <li className="wk__s is-done" data-s="ph">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>
                          <span className="sr">Done. </span>A.2 Forces &amp; momentum
                        </b>
                        <span>Physics, 20:00</span>
                      </li>
                    </ul>
                  </li>
                  <li className="wk__day is-today">
                    <h3 className="wk__day-h">
                      <span>Wed</span> <b>9</b> <em>Today</em>
                    </h3>
                    <ul>
                      <li className="wk__s is-done" data-s="en">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>
                          <span className="sr">Done. </span>Paper 1: writing
                        </b>
                        <span>English B, 16:20</span>
                      </li>
                      <li className="wk__s" data-s="ma">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>P1: Sequences &amp; series</b>
                        <span>Math, 17:00</span>
                      </li>
                      <li className="wk__s" data-s="gr">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>Paper 1: guided analysis</b>
                        <span>Modern Greek, 17:35</span>
                      </li>
                      <li className="wk__s" data-s="cs">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>A1.1 Hardware &amp; CPU</b>
                        <span>Computer Science, 18:10</span>
                      </li>
                      <li className="wk__s" data-s="ph">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>P2: Forces &amp; momentum</b>
                        <span>Physics, 19:30</span>
                      </li>
                    </ul>
                  </li>
                  <li className="wk__day">
                    <h3 className="wk__day-h">
                      <span>Thu</span> <b>10</b>
                    </h3>
                    <ul>
                      <li className="wk__s" data-s="ph">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>A.1 Kinematics</b>
                        <span>Physics, 17:00</span>
                      </li>
                      <li className="wk__s" data-s="bm">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>P2: Finance &amp; accounts</b>
                        <span>Business, 17:35</span>
                      </li>
                      <li className="wk__s" data-s="ma">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>P1: Proofs</b>
                        <span>Math, 18:10</span>
                      </li>
                      <li className="wk__s" data-s="gr">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>Paper 2: reading</b>
                        <span>Modern Greek, 19:30</span>
                      </li>
                    </ul>
                  </li>
                  <li className="wk__day">
                    <h3 className="wk__day-h">
                      <span>Fri</span> <b>11</b>
                    </h3>
                    <ul>
                      <li className="wk__s" data-s="cs">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>A4 Machine learning</b>
                        <span>Computer Science, 16:30</span>
                      </li>
                      <li className="wk__s" data-s="gr">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>Paper 1: writing</b>
                        <span>Modern Greek, 17:05</span>
                      </li>
                      <li className="wk__s is-event">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>School concert</b>
                        <span>18:00 to 20:00</span>
                      </li>
                      <li className="wk__s" data-s="ph">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>A.2 Forces &amp; momentum</b>
                        <span>Physics, 20:15</span>
                      </li>
                    </ul>
                  </li>
                  <li className="wk__day">
                    <h3 className="wk__day-h">
                      <span>Sat</span> <b>12</b>
                    </h3>
                    <ul>
                      <li className="wk__s" data-s="ma">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>P2: Exponents &amp; logs</b>
                        <span>Math, 10:00</span>
                      </li>
                      <li className="wk__s" data-s="en">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>Paper 2: listening</b>
                        <span>English B, 10:35</span>
                      </li>
                      <li className="wk__s" data-s="gr">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>Paper 1: writing</b>
                        <span>Modern Greek, 11:10</span>
                      </li>
                      <li className="wk__s" data-s="ph">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>A.1 Kinematics</b>
                        <span>Physics, 12:30</span>
                      </li>
                    </ul>
                  </li>
                  <li className="wk__day">
                    <h3 className="wk__day-h">
                      <span>Sun</span> <b>13</b>
                    </h3>
                    <ul>
                      <li className="wk__s is-test" data-s="ph">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>Paper 2 questions, timed</b>
                        <span>Physics, 10:00, test on Monday</span>
                      </li>
                      <li className="wk__s" data-s="cs">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>A1.2 Data representation</b>
                        <span>Computer Science, 10:35</span>
                      </li>
                      <li className="wk__s" data-s="bm">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>P1: Marketing</b>
                        <span>Business, 11:10</span>
                      </li>
                      <li className="wk__s" data-s="ma">
                        <span className="wk__strip" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                        <b>P1: Sequences &amp; series</b>
                        <span>Math, 11:45</span>
                      </li>
                    </ul>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </section>
        <section className="section gr" id="grades" data-px="" aria-labelledby="grades-h">
          <div className="wrap gr__wrap">
            <div className="gr__head">
              <h2 className="gr__title" id="grades-h">
                <span className="gr__ln" style={{ '--i': '0' }}>
                  <span>Each grade tells</span>
                </span>{' '}
                <span className="gr__ln" style={{ '--i': '1' }}>
                  <span>Seven what to study</span>
                </span>
              </h2>
              <p className="gr__lead">
                Add a result and tick the topics that cost you marks. Those topics turn Weak and go to the
                front of your next plan, then deepen with every session you finish.
              </p>
            </div>
            <div className="gr__board fill">
              <i className="hx__plus hx__plus--l" aria-hidden="true" />
              <i className="hx__plus hx__plus--r" aria-hidden="true" />
              <i className="hx__plus hx__plus--l gr__foot" aria-hidden="true" />
              <i className="hx__plus hx__plus--r gr__foot" aria-hidden="true" />
              <p className="gr__cap">
                <span>
                  <b>Math HL</b>, 5 October to 13 December
                </span>
                <span>
                  <b data-n="q">3</b> grades, <b data-n="x">12</b> sessions done, 4 planned
                </span>
              </p>
              <div className="gr__scroll">
                <div className="gr__graph" aria-hidden="true">
                  <div className="gr__row gr__row--months">
                    <span className="gr__t" />
                    <span className="gr__cells">
                      <b style={{ '--c': '1' }}>Oct</b>
                      <b style={{ '--c': '28' }}>Nov</b>
                      <b style={{ '--c': '58' }}>Dec</b>
                      <b className="is-today" style={{ '--c': '66' }}>
                        Today
                      </b>
                    </span>
                  </div>
                  <ul className="gr__rows">
                    <li className="gr__row gr__row--grades">
                      <span className="gr__t">Grades</span>
                      <span className="gr__cells">
                        <i />
                        <i />
                        <i />
                        <i />
                        <i className="q">3</i>
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i className="q">4</i>
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i className="q">4</i>
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Sequences &amp; series</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="w g" />
                        <i className="w" />
                        <i className="w" />
                        <i className="m x" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="s x" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="m k" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="s x" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="m k" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="w g" />
                        <i className="w" />
                        <i className="w" />
                        <i className="m x" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="s x" />
                        <i className="s" />
                        <i className="s o" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f o" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Exponents &amp; logs</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="w g" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="m x" />
                        <i className="m" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f o" />
                        <i className="f" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Binomial theorem</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="w g" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="m x" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="s x" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="m k" />
                        <i className="m" />
                        <i className="m" />
                        <i className="s x" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="m k" />
                        <i className="m" />
                        <i className="m" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="m k" />
                        <i className="m" />
                        <i className="m" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Proofs</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="w g" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="w" />
                        <i className="m x" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="f o" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Functions</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Trigonometry</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="w g" />
                        <i className="w" />
                        <i className="w" />
                        <i className="m x" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="m" />
                        <i className="s x" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="m k" />
                        <i className="m" />
                        <i className="m" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Vectors</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Statistics</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Probability</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Differentiation</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Integration</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                      </span>
                    </li>
                    <li className="gr__row">
                      <span className="gr__t">Financial math</span>
                      <span className="gr__cells">
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="n" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s g" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="s" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                        <i className="f" />
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="gr__sum" id="gr-sum">
                <p className="sr">Math HL topics on 9 December, after three grades:</p>
                <ul className="sr">
                  <li>Sequences &amp; series: Solid</li>
                  <li>Exponents &amp; logs: Improving</li>
                  <li>Binomial theorem: Improving</li>
                  <li>Proofs: Improving</li>
                  <li>Functions: Solid</li>
                  <li>Trigonometry: Improving</li>
                  <li>Vectors: Solid</li>
                  <li>Statistics: Solid</li>
                  <li>Probability: Solid</li>
                  <li>Differentiation: Solid</li>
                  <li>Integration: Solid</li>
                  <li>Financial math: Solid</li>
                </ul>
              </div>
              <ul className="gr__key" aria-hidden="true">
                <li>
                  <i className="n" />
                  Not graded yet
                </li>
                <li>
                  <i className="w" />
                  Weak
                </li>
                <li>
                  <i className="m" />
                  Improving
                </li>
                <li>
                  <i className="s" />
                  Solid
                </li>
                <li>
                  <i className="s g" />
                  Graded that day
                </li>
                <li>
                  <i className="m x" />
                  Session done
                </li>
                <li>
                  <i className="f o" />
                  Session planned
                </li>
              </ul>
              <p className="sr" id="gr-hint">
                Choose a rule to pick out the days it changed in the graph.
              </p>
              <ul className="gr__rules">
                <li>
                  <button
                    className="gr__rule"
                    type="button"
                    data-r="g"
                    aria-pressed="false"
                    aria-describedby="gr-hint"
                  >
                    <b>Newer grades count more</b>
                    <span>Each older grade counts 30% less than the one after it.</span>
                    <span className="gr__eg">
                      Nov exam 4, Oct quiz 4 × 0.7, Oct test 3 × 0.49: a 3.8 average.
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    className="gr__rule"
                    type="button"
                    data-r="x"
                    aria-pressed="false"
                    aria-describedby="gr-hint"
                  >
                    <b>Sessions lift a topic</b>
                    <span>One finished session makes a topic Improving; two make it Solid.</span>
                    <span className="gr__eg">
                      Sequences &amp; series: Weak on 23 Nov, Improving on 26 Nov, Solid on 7 Dec.
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    className="gr__rule"
                    type="button"
                    data-r="k"
                    aria-pressed="false"
                    aria-describedby="gr-hint"
                  >
                    <b>Quiet topics come back</b>
                    <span>A topic you leave for about two weeks moves up again.</span>
                    <span className="gr__eg">
                      Trigonometry, untouched since 23 Nov, went back to Improving on 7 Dec.
                    </span>
                  </button>
                </li>
              </ul>
              <div className="gr__tip" role="presentation" aria-hidden="true" hidden />
            </div>
          </div>
        </section>
        <section className="section pl" id="rules" aria-labelledby="planning-h">
          <div className="pl__pin">
            <header className="pl__head">
              <h2 id="planning-h">From marks to a plan</h2>
              <span className="pl__hint" aria-hidden="true">
                <span className="pl__scroll">Scroll to explore</span>
                <span className="pl__swipe">Swipe to explore</span>
                <span>→</span>
              </span>
            </header>
            <div className="pl__view" role="group" aria-labelledby="planning-h" tabIndex="0">
              <div className="pl__wall">
                <div className="pl__row pl__row--opening">
                  <article className="pl__card pl__card--intro">
                    <div className="pl__intro">
                      <span className="pl__mark" aria-hidden="true" />
                      <div>
                        <h3>Know what to study next.</h3>
                        <p>A week built around your grades, tests and free time.</p>
                      </div>
                    </div>
                    <canvas data-pl-art="seven" aria-hidden="true" />
                  </article>
                  <article className="pl__card pl__card--blue pl__card--test">
                    <div>
                      <p className="pl__meta">Physics · Monday test</p>
                      <h3>Start with the test date.</h3>
                    </div>
                    <canvas data-pl-art="test" aria-hidden="true" />
                    <div className="pl__days" aria-hidden="true">
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span>Sat</span>
                      <span>Sun</span>
                    </div>
                    <p className="sr-only">
                      Practise the topics first, then do a timed paper the day before the test.
                    </p>
                  </article>
                  <article className="pl__card pl__card--dark pl__card--session">
                    <div>
                      <p className="pl__meta">Math HL · 35 minutes</p>
                      <h3>One session. One topic.</h3>
                    </div>
                    <div className="pl__blocks" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                    <p>Today’s practice is sequences and series.</p>
                  </article>
                </div>
                <div className="pl__row pl__row--middle">
                  <article className="pl__card pl__card--review">
                    <div className="pl__inset">
                      <h3>Weak topics first.</h3>
                      <canvas data-pl-art="topics" aria-hidden="true" />
                      <p>Topics that cost you marks go back into the plan.</p>
                    </div>
                  </article>
                  <article className="pl__card pl__card--progress">
                    <div>
                      <p className="pl__meta">Sequences &amp; series · Math HL</p>
                      <h3>See practice add up.</h3>
                    </div>
                    <canvas data-pl-art="progress" aria-hidden="true" />
                    <div
                      className="pl__days"
                      role="group"
                      aria-label="Two finished sessions take a topic from Weak to Improving to Solid"
                    >
                      <span>Weak</span>
                      <span>Improving</span>
                      <span>Solid</span>
                    </div>
                  </article>
                  <article className="pl__card pl__card--allocation">
                    <h3>Time goes where it’s needed.</h3>
                    <dl className="pl__subjects">
                      <div>
                        <dt>
                          Modern Greek <span>3.0</span>
                        </dt>
                        <dd>
                          <span style={{ '--sessions': '6' }} />6 sessions
                        </dd>
                      </div>
                      <div>
                        <dt>
                          Business <span>5.0</span>
                        </dt>
                        <dd>
                          <span style={{ '--sessions': '2' }} />2 sessions
                        </dd>
                      </div>
                    </dl>
                  </article>
                </div>
                <div className="pl__row pl__row--closing">
                  <article className="pl__card pl__card--calendar">
                    <div className="pl__slot">
                      <p className="pl__meta">Friday · After the concert</p>
                      <div>
                        <h3>20:15</h3>
                        <p>Room for Physics.</p>
                      </div>
                    </div>
                    <canvas data-pl-art="calendar" aria-hidden="true" />
                  </article>
                  <article className="pl__card pl__card--dark pl__card--rebuild">
                    <div>
                      <p className="pl__meta">When you miss a session</p>
                      <h3>Pick up from today.</h3>
                      <p>Rebuild the week around what’s left. Your finished sessions stay put.</p>
                    </div>
                    <canvas data-pl-art="rebuild" aria-hidden="true" />
                  </article>
                </div>
              </div>
            </div>
            <div className="pl__track" aria-hidden="true">
              <span />
            </div>
          </div>
        </section>
        <section className="section dt" id="dot" aria-labelledby="dot-h">
          <div className="wrap dt__wrap">
            <div className="dt__grid">
              <div className="dt__words">
                <h2 className="dt__title" id="dot-h">
                  Tell Dot, and the week makes room
                </h2>
                <p className="dt__lead">
                  Dot is the assistant inside Seven. It knows your subjects, grades, tests and this week's
                  sessions. A change comes as a card, and nothing happens until you press OK.
                </p>
                <p className="dt__try" id="dt-try">
                  Ask Dot
                </p>
                <ul className="dt__asks" aria-labelledby="dt-try">
                  <li>
                    <button className="dt__ask" type="button" data-q="test" aria-controls="dt-log">
                      Physics test on Monday, kinematics and forces. Can you fit it in?
                    </button>
                  </li>
                  <li>
                    <button className="dt__ask" type="button" data-q="why" aria-controls="dt-log">
                      Why so much Greek this week?
                    </button>
                  </li>
                  <li>
                    <button className="dt__ask" type="button" data-q="move" aria-controls="dt-log">
                      Can Friday's Greek move to the weekend?
                    </button>
                  </li>
                </ul>
              </div>
              <div className="dt__app">
                <i className="hx__plus hx__plus--l" aria-hidden="true" />
                <i className="hx__plus hx__plus--r" aria-hidden="true" />
                <p className="dt__bar">
                  <span className="dt__face" aria-hidden="true" />
                  <b>Dot</b>
                  <span>Wednesday 9 December, 18:52</span>
                </p>
                <div className="dt__log" id="dt-log" aria-live="polite" tabIndex="-1">
                  <p className="dt__me">Physics test on Monday, kinematics and forces. Can you fit it in?</p>
                  <p className="dt__bot">
                    Yes. I'd add it for Monday 14 December with A.1 and A.2, plan two sessions on each before
                    then, and a timed Paper 2 on Sunday.
                  </p>
                </div>
                <div className="dt__plan">
                  <p className="dt__plan-h">
                    <span>Your plan</span>
                    <span>Wednesday 9 to Monday 14</span>
                  </p>
                  <ol className="dt__days" />
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="section fq" id="faq" aria-labelledby="faq-h">
          <div className="wrap fq__wrap">
            <div className="fq__grid">
              <div className="fq__head">
                <h2 className="fq__title" id="faq-h">
                  Questions
                </h2>
                <p className="fq__lead">
                  About subjects, missed sessions and your calendar. For account questions, visit{' '}
                  <a className="hx__link" href="/help.html">
                    Help
                  </a>
                  .
                </p>
              </div>
              <div className="fq__list">
                <details className="fq__item" name="faq" open>
                  <summary>
                    <span className="fq__q">Which subjects does Seven know?</span>
                    <span className="fq__pm" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  </summary>
                  <div className="fq__a">
                    <p>
                      The IB at HL and SL, school from middle school to Λύκειο, AP, SAT, ACT, GCSE, A level,
                      Πανελλαδικές and more, each graded on its own scale. You can add anything else as your
                      own. For Math, Physics, Computer Science, Business Management, English and Greek it also
                      knows the exam papers, so a session says what to practise.
                    </p>
                  </div>
                </details>
                <details className="fq__item" name="faq">
                  <summary>
                    <span className="fq__q">What if I miss a session?</span>
                    <span className="fq__pm" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  </summary>
                  <div className="fq__a">
                    <p>
                      Rebuild the plan. Seven plans again from today, and sessions you've ticked off are never
                      touched.
                    </p>
                  </div>
                </details>
                <details className="fq__item" name="faq">
                  <summary>
                    <span className="fq__q">Does Seven change my calendar?</span>
                    <span className="fq__pm" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  </summary>
                  <div className="fq__a">
                    <p>
                      No. It reads your events to plan around them. All-day events and events marked Free
                      don't take study time.
                    </p>
                  </div>
                </details>
                <details className="fq__item" name="faq">
                  <summary>
                    <span className="fq__q">When does the plan change by itself?</span>
                    <span className="fq__pm" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  </summary>
                  <div className="fq__a">
                    <p>
                      When you add or edit a grade or a test, or change a setting. It rebuilds from today on.
                    </p>
                  </div>
                </details>
                <details className="fq__item" name="faq">
                  <summary>
                    <span className="fq__q">Is there a Mac app?</span>
                    <span className="fq__pm" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                  </summary>
                  <div className="fq__a">
                    <p>Yes. Seven started as a Mac app, and the browser version plans with the same rules.</p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer closing cl" id="contact" aria-labelledby="close-h">
        <div className="cl__band" data-px="rise">
          <div className="wrap cl__wrap">
            <h2 className="cl__title" id="close-h">
              Plan next week around your grades
              <i className="hx__stop" aria-hidden="true" />
            </h2>
            <div className="cl__aside">
              <p className="cl__lead">
                Add your six subjects and your last grades. The first week is ready straight away.
              </p>
              <a className="cl__btn" href="/signup.html">
                Start your study plan
              </a>
            </div>
            <p className="cl__scale" aria-hidden="true">
              <i>1</i>
              <i>2</i>
              <i>3</i>
              <i>4</i>
              <i>5</i>
              <i>6</i>
              <i>7</i>
            </p>
          </div>
        </div>
        <div className="cl__foot">
          <div className="wrap cl__cols">
            <div className="cl__brand">
              <a className="nav__logo" href="#top">
                <span className="mark" data-mark="seven" aria-hidden="true" />
                Seven
              </a>
              <p>Weekly study plans for every kind of exam.</p>
            </div>
            <nav className="cl__nav" aria-label="Footer">
              <div>
                <h3>Week</h3>
                <ul>
                  <li>
                    <a href="#week">This week</a>
                  </li>
                  <li>
                    <a href="#dot">Dot</a>
                  </li>
                </ul>
              </div>
              <div>
                <h3>Grades</h3>
                <ul>
                  <li>
                    <a href="#grades">New grade</a>
                  </li>
                </ul>
              </div>
              <div>
                <h3>Planning</h3>
                <ul>
                  <li>
                    <a href="#rules">How the plan comes together</a>
                  </li>
                </ul>
              </div>
              <div>
                <h3>Resources</h3>
                <ul>
                  <li>
                    <a href="/docs">Docs</a>
                  </li>
                  <li>
                    <a href="#faq">Answers</a>
                  </li>
                  <li>
                    <a href="/help.html">Help</a>
                  </li>
                </ul>
              </div>
            </nav>
            <div className="cl__legal">
              <span>© 2026 Seven</span>
              <nav className="cl__policies" aria-label="Policies">
                <a href="/privacy.html">Privacy</a>
                <a href="/terms.html">Terms</a>
                <a href="/cookies.html">Cookies</a>
                <a href="/accessibility.html">Accessibility</a>
              </nav>
              <span>In your browser and on the Mac</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
