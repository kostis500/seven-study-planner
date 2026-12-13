export default function DashboardNavigation({ admin, demo }) {
  return (
    <>
      <a className="sb__skip" href="#main">
        Skip to content
      </a>
      <div className="sb">
        <div className="sb__bar">
          <a className="sb__logo" href="#today" aria-label="Seven, today">
            <span className="mark" data-mark="seven" aria-hidden="true" />
            <span className="sb__word">Seven</span>
          </a>
          <button className="sb__menu" type="button" aria-expanded="false" aria-controls="sb-panel">
            <span>Menu</span>
          </button>
        </div>
        <div className="sb__panel" id="sb-panel">
          <nav className="sb__nav" aria-label="Main">
            <a className="sb__new" href="#new-grade" data-tip="New grade">
              <span className="sb__glyph" data-glyph="plus" />
              <span className="sb__label">New grade</span>
            </a>
            <ul className="sb__list">
              <li>
                <a className="sb__row" href="#today">
                  <span className="sb__glyph" data-glyph="today" />
                  <span className="sb__label">Today</span>
                  <span className="sb__count" data-count="today" />
                </a>
              </li>
              <li>
                <a className="sb__row" href="#inbox">
                  <span className="sb__glyph" data-glyph="inbox" />
                  <span className="sb__label">Homework</span>
                </a>
              </li>
              <li>
                <a className="sb__row" href="#week">
                  <span className="sb__glyph" data-glyph="week" />
                  <span className="sb__label">This week</span>
                  <span className="sb__count" data-count="week" />
                </a>
              </li>
              <li>
                <a className="sb__row" href="#grades">
                  <span className="sb__glyph" data-glyph="grades" />
                  <span className="sb__label">Grades</span>
                  <span className="sb__count" data-count="grades" />
                </a>
              </li>
              <li>
                <a className="sb__row" href="#tests">
                  <span className="sb__glyph" data-glyph="tests" />
                  <span className="sb__label">Tests</span>
                  <span className="sb__count" data-count="tests" />
                </a>
              </li>
              <li>
                <a className="sb__row" href="#community">
                  <span className="sb__glyph" data-glyph="community" />
                  <span className="sb__label">Community</span>
                  <span className="sb__count" data-count="community" />
                </a>
              </li>
              <li>
                <a className="sb__row" href="#dot">
                  <span className="sb__glyph" data-glyph="dot" />
                  <span className="sb__label">Dot</span>
                </a>
              </li>
            </ul>
            <div className="sb__cap">
              <h2 id="sb-subjects">Subjects</h2>
              <span aria-hidden="true">Average</span>
            </div>
            <ul className="sb__list sb__subjects" aria-labelledby="sb-subjects" />
          </nav>
          <div className="sb__foot">
            <a className="sb__row" href="#settings">
              <span className="sb__glyph" data-glyph="settings" />
              <span className="sb__label">Settings</span>
            </a>

            {admin ? (
              <>
                <a className="sb__row" href="/admin.html" aria-label="Admin panel">
                  <span className="sb__glyph" data-glyph="admin" />
                  <span className="sb__label">Admin panel</span>
                </a>
              </>
            ) : null}

            <button className="sb__row sb__fold" type="button" aria-expanded="true" aria-controls="sb-panel">
              <span className="sb__glyph" data-glyph="fold" />
              <span className="sb__label">Fold sidebar</span>
            </button>
          </div>
        </div>

        <div className="sb__day">
          <canvas aria-hidden="true" />
          <ol className="sb__hours" aria-hidden="true" />
          <ol className="sb__sessions" aria-label="Today's sessions" />
          <a className="sb__dot" href="#dot">
            <i />
            <i />
          </a>
        </div>
      </div>
      <header className="tb">
        <div className="tb__row">
          <div className="tb__at">
            <button className="tb__btn tb__next" type="button" aria-expanded="false" aria-controls="tb-tests">
              <span className="sb__glyph" />
              <span className="tb__two">
                <b />
                <span />
              </span>
            </button>
            <div className="tb__pop tb__tests" id="tb-tests" hidden />
          </div>
          <div className="tb__study" hidden>
            <button className="tb__btn tb__play" type="button">
              <span className="sb__glyph" />
              <span className="tb__two">
                <b />
                <span />
              </span>
              <span className="tb__cells" aria-hidden="true" />
            </button>
            <button className="tb__btn tb__finish" type="button" hidden>
              Done
            </button>
          </div>
        </div>
        <div className="tb__acts">
          <a className="tb__btn tb__flame" href="#community">
            <span className="tb__fire" aria-hidden="true" />
            <b aria-hidden="true" />
            <span className="sb__sr" />
          </a>
          <button className="tb__btn tb__seek" type="button" aria-haspopup="dialog" aria-label="Find">
            <span className="sb__glyph" data-glyph="find" />
            <span className="tb__wide" aria-hidden="true">
              Find
            </span>
            <kbd aria-hidden="true" />
          </button>
          <div className="tb__at">
            <button
              className="tb__btn tb__plus"
              type="button"
              aria-expanded="false"
              aria-controls="tb-add"
              aria-label="Add test"
            >
              <span className="sb__glyph" data-glyph="plus" />
              <span className="tb__wide" aria-hidden="true">
                Add test
              </span>
            </button>
            <form className="tb__pop tb__add" id="tb-add" aria-label="Add a test" hidden>
              <label>
                Subject
                <select name="subject" required />
              </label>
              <label>
                What is it?
                <input name="what" required maxLength="60" autoComplete="off" placeholder="Paper 1" />
              </label>
              <label>
                Date
                <input name="date" type="date" required />
              </label>
              <label>
                Time (optional)
                <input name="time" type="time" />
              </label>
              <a className="tb__subjects-link" href="#settings" hidden>
                Add a subject in Settings
              </a>
              <p className="tb__oops" role="alert" hidden />
              <button className="tb__go" type="submit">
                Add test
              </button>
            </form>
          </div>
          <div className="tb__at">
            <button
              className="tb__btn tb__me"
              type="button"
              aria-expanded="false"
              aria-controls="tb-account"
              aria-label="Account"
            >
              <span className="sb__glyph" />
              <span className="tb__name" aria-hidden="true" />
            </button>
            <div className="tb__pop tb__account" id="tb-account" hidden>
              <div className="tb__id">
                <span className="tb__face" />
                <p>
                  <b>Account</b>
                  <span className="sb__who" />
                </p>
              </div>
              <div className="tb__points">
                <span className="tb__grid" aria-hidden="true" />
                <p>
                  <b />
                  <span />
                </p>
              </div>
              <button
                type="button"
                className="tb__friends"
                hidden={demo}
                aria-haspopup="dialog"
                aria-controls="friends-dialog"
              >
                <span className="sb__glyph" data-glyph="friends" />
                Friends
              </button>
              <button type="button" data-theme-toggle="" hidden>
                Dark theme
              </button>
              <a href="#settings">Settings</a>

              {admin ? (
                <>
                  <a href="/admin.html">Admin panel</a>
                </>
              ) : null}

              <button type="button" className="tb__out">
                {demo ? 'Exit demo' : 'Log out'}
              </button>
              <p className="tb__oops" role="alert" hidden />
            </div>
          </div>
        </div>

        <div className="tb__days" role="group" aria-label="Tests on the days ahead" />
        <p className="sb__sr" role="status" />
      </header>
    </>
  );
}
