import ThemeToggle from '../components/ThemeToggle';
import { protectedPage } from '../server/page-access.mjs';
import DashboardData from '../components/DashboardData';

export default function Setup({ admin, data, forbidden }) {
  if (forbidden)
    return (
      <main className="wrap">
        <h1>Access is restricted.</h1>
      </main>
    );

  return (
    <>
      <DashboardData data={data} />
      <header className="setup__nav">
        <div className="setup__nav-inner">
          <a className="skip-link" href="#setup-form">
            Skip to setup
          </a>
          <a className="nav__logo" href="/" aria-label="Seven, home">
            <span className="mark" data-mark="seven" aria-hidden="true" />
            Seven
          </a>

          {admin ? (
            <>
              <a href="/admin.html">Admin panel</a>
            </>
          ) : null}

          <ThemeToggle />
        </div>
      </header>
      <main className="setup">
        <noscript>
          <p>Turn on JavaScript to set up your Seven account.</p>
        </noscript>
        <div className="setup__layout" hidden>
          <aside className="scene" aria-label="Your setup so far">
            <canvas aria-hidden="true" />
            <p className="scene__say" aria-live="polite" />
            <ul className="scene__pile" aria-label="Your pile of subjects" hidden />
          </aside>
          <form className="setup__form" id="setup-form" noValidate>
            <ol className="setup__steps" aria-label="Setup progress">
              <li>You</li>
              <li>Subjects</li>
              <li>Time</li>
              <li>Goals</li>
              <li>First week</li>
            </ol>
            <div className="setup__questions">
              <section className="setup__step" aria-labelledby="setup-you" hidden>
                <header>
                  <h1 id="setup-you" tabIndex="-1">
                    Make Seven yours
                  </h1>
                  <p>A few quick things, so your subjects, dates and first week fit you.</p>
                </header>
                <div className="setup__pair">
                  <label className="setup__field">
                    What should Dot call you?{' '}
                    <input
                      name="name"
                      autoComplete="given-name"
                      maxLength="80"
                      placeholder="Your first name"
                    />
                  </label>
                  <label className="setup__field">
                    Where do you study? <select name="country" />
                  </label>
                </div>
                <div className="setup__part">
                  <h2 id="setup-paths">What are you studying for?</h2>
                  <p>Pick everything that fits. You can mix, say, school and the SAT.</p>
                  <div className="paths" role="group" aria-labelledby="setup-paths" />
                </div>
                <fieldset className="looks">
                  <legend>Pick Dot’s look</legend>
                  <div className="looks__list" />
                </fieldset>
              </section>
              <section className="setup__step" aria-labelledby="setup-subjects" hidden>
                <header>
                  <h1 id="setup-subjects" tabIndex="-1">
                    Stack up your subjects
                  </h1>
                  <p className="setup__how" />
                </header>
                <div className="finder">
                  <label className="setup__field" htmlFor="finder">
                    Find a subject or an exam
                  </label>
                  <input
                    id="finder"
                    type="search"
                    maxLength="60"
                    autoComplete="off"
                    spellCheck="false"
                    placeholder="Try “English B”, “SAT” or “φυσική”"
                  />
                </div>
                <div className="finder__results" hidden />
                <div className="shelf">
                  <div className="shelf__tabs" role="group" aria-label="Show subjects for" />
                  <div className="shelf__groups" />
                </div>
                <div className="extras" hidden>
                  <h2>Also in your pile</h2>
                  <ul />
                </div>
              </section>
              <section className="setup__step" aria-labelledby="setup-time" hidden>
                <header>
                  <h1 id="setup-time" tabIndex="-1">
                    When can you study?
                  </h1>
                  <p>Seven only plans inside these hours. Start from one of these, then adjust any day.</p>
                </header>
                <div className="setup__choices presets" role="group" aria-label="Quick choices" />
                <div className="setup__hours">
                  <div className="setup__hours-head" aria-hidden="true">
                    <span>Day</span>
                    <span>From</span>
                    <span>Until</span>
                    <span>Off</span>
                  </div>
                </div>
                <fieldset>
                  <legend>How long is a good session for you?</legend>
                  <div className="setup__choices">
                    <label>
                      <input type="radio" name="sessionMinutes" defaultValue="15" />
                      <span>15 min</span>
                    </label>
                    <label>
                      <input type="radio" name="sessionMinutes" defaultValue="25" />
                      <span>25 min</span>
                    </label>
                    <label>
                      <input type="radio" name="sessionMinutes" defaultValue="35" />
                      <span>35 min</span>
                    </label>
                    <label>
                      <input type="radio" name="sessionMinutes" defaultValue="45" />
                      <span>45 min</span>
                    </label>
                    <label>
                      <input type="radio" name="sessionMinutes" defaultValue="60" />
                      <span>60 min</span>
                    </label>
                  </div>
                </fieldset>
              </section>
              <section className="setup__step" aria-labelledby="setup-goals" hidden>
                <header>
                  <h1 id="setup-goals" tabIndex="-1">
                    What are you aiming for?
                  </h1>
                  <p>Fill the squares up to the grade you want. Leave any of it for later.</p>
                </header>
                <div className="setup__part dream">
                  <h2 id="setup-dream">Got a dream university?</h2>
                  <p id="setup-dream-help">Optional. Pick one and Seven sets your goals and pace to match.</p>
                  <div className="uni">
                    <input
                      id="dream-search"
                      type="text"
                      role="combobox"
                      aria-labelledby="setup-dream"
                      aria-describedby="setup-dream-help"
                      aria-autocomplete="list"
                      aria-expanded="false"
                      aria-controls="dream-options"
                      autoComplete="off"
                      spellCheck="false"
                      maxLength="160"
                      placeholder="Search about 10,000 universities"
                    />
                    <ul className="uni__list" id="dream-options" role="listbox" aria-label="Universities" hidden />
                  </div>
                  <div className="dream__picked" hidden>
                    <label className="setup__field">
                      How hard is it to get in?
                      <select name="dreamTier">
                        <option value="top">Very selective</option>
                        <option value="high">Selective</option>
                        <option value="standard">Standard entry</option>
                      </select>
                    </label>
                    <p className="dream__note" role="status" />
                  </div>
                </div>
                <p className="setup__no-subjects" hidden>
                  Add a subject in the Subjects step to set a goal here.
                </p>
                <ul className="goals" />
                <div className="setup__part dates">
                  <h2>Any tests at school?</h2>
                  <ul className="dates__list" />
                  <button type="button" className="setup__secondary" id="add-date">
                    Add a school test
                  </button>
                </div>
                <fieldset>
                  <legend>What matters most right now?</legend>
                  <div className="setup__choices">
                    <label>
                      <input type="radio" name="goal" defaultValue="Keep up with schoolwork" />
                      <span>Keep up with schoolwork</span>
                    </label>
                    <label>
                      <input type="radio" name="goal" defaultValue="Improve my grades" />
                      <span>Improve my grades</span>
                    </label>
                    <label>
                      <input type="radio" name="goal" defaultValue="Prepare for exams" />
                      <span>Prepare for exams</span>
                    </label>
                    <label>
                      <input type="radio" name="goal" defaultValue="Build a study routine" />
                      <span>Build a study routine</span>
                    </label>
                  </div>
                </fieldset>
              </section>
              <section className="setup__step" aria-labelledby="setup-plan" hidden>
                <header>
                  <h1 id="setup-plan" tabIndex="-1">
                    Your first week
                  </h1>
                  <p>Dot can fill it in for you. You can move or remove anything later.</p>
                </header>
                <fieldset>
                  <legend>How much each day?</legend>
                  <div className="setup__choices">
                    <label>
                      <input type="radio" name="pace" defaultValue="easy" />
                      <span>Easy, 1 session</span>
                    </label>
                    <label>
                      <input type="radio" name="pace" defaultValue="normal" defaultChecked />
                      <span>Normal, 2 sessions</span>
                    </label>
                    <label>
                      <input type="radio" name="pace" defaultValue="strict" />
                      <span>Strict, 3 sessions</span>
                    </label>
                    <label>
                      <input type="radio" name="pace" defaultValue="" />
                      <span>I’ll plan it myself</span>
                    </label>
                  </div>
                </fieldset>
                <fieldset className="focus">
                  <legend>Which ones need the most work?</legend>
                  <p>Pick up to three. They come up more often.</p>
                  <div className="setup__choices focus__list" />
                </fieldset>
                <div className="setup__part preview">
                  <h2>What’s coming up</h2>
                  <ul className="preview__list" />
                  <p className="preview__more" />
                </div>
              </section>
            </div>
            <div className="setup__foot">
              <p className="setup__error" id="setup-error" role="alert" hidden />
              <div className="setup__actions">
                <button type="button" className="setup__secondary" id="setup-back" hidden>
                  Back
                </button>
                <button type="submit" className="setup__primary">
                  Continue
                </button>
                <button type="button" className="setup__skip" id="setup-skip">
                  Skip setup
                </button>
                <p className="setup__status" role="status" />
              </div>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}

export const getServerSideProps = protectedPage('setup');
