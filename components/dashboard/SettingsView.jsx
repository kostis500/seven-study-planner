export default function SettingsView() {
  return (
    <section className="df df--settings" data-page="settings" aria-labelledby="main-title" hidden>
      <figure className="df__week-preview">
        <figcaption>
          <h2>Your study week</h2>
          <p className="df__week-total" />
          <p className="df__week-hint">The preview updates as you edit your study hours.</p>
        </figcaption>
        <div className="df__week-plot">
          <div className="df__plot-axis" aria-hidden="true">
            <span>00:00</span>
            <span>12:00</span>
            <span>24:00</span>
          </div>
          <ol className="df__plot-days" aria-label="Study availability by day" />
        </div>
      </figure>
      <div className="df__settings-body">
        <div className="df__study-settings">
          <section className="df__panel" aria-labelledby="settings-dream">
            <h2 id="settings-dream">Dream university</h2>
            <p className="df__description" id="settings-dream-help">
              Pick where you’d love to study. Seven raises your goals and study pace to match. It never lowers
              anything you’ve set.
            </p>
            <form className="df__form" id="dream-form" aria-labelledby="settings-dream">
              <div className="df__full uni">
                <label htmlFor="dream-search">University</label>
                <input
                  id="dream-search"
                  type="text"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded="false"
                  aria-controls="dream-options"
                  aria-describedby="settings-dream-help"
                  autoComplete="off"
                  spellCheck="false"
                  maxLength="160"
                  placeholder="Search about 10,000 universities"
                />
                <ul className="uni__list" id="dream-options" role="listbox" aria-label="Universities" hidden />
              </div>
              <label className="df__full" hidden>
                How hard is it to get in?
                <select name="tier">
                  <option value="top">Very selective</option>
                  <option value="high">Selective</option>
                  <option value="standard">Standard entry</option>
                </select>
              </label>
              <div className="df__full df__dream-changes" hidden>
                <h3>What changes when you save</h3>
                <ul />
              </div>
              <div className="df__actions">
                <button type="submit">Save dream university</button>
                <button type="button" className="df__dream-remove" hidden>
                  Remove
                </button>
              </div>
              <p className="df__message" role="status" hidden />
            </form>
          </section>
          <section className="df__panel" aria-labelledby="settings-program">
            <h2 id="settings-program">Study program</h2>
            <p className="df__description" id="settings-program-help">
              Choose how many new sessions Dot can add per day when planning your week.
            </p>
            <form className="df__form" id="study-program-form" aria-labelledby="settings-program">
              <label className="df__full">
                Pace
                <select name="mode" defaultValue="normal" aria-describedby="settings-program-help">
                  <option value="strict">Strict · up to 3 sessions per day</option>
                  <option value="normal">Normal · up to 2 sessions per day</option>
                  <option value="easy">Easy · up to 1 session per day</option>
                  <option value="custom">Custom</option>
                </select>
              </label>
              <label hidden>
                Sessions per day
                <input name="sessionsPerDay" type="number" min="1" max="6" required disabled />
              </label>
              <label hidden>
                Minutes per session
                <input name="sessionMinutes" type="number" min="10" max="120" step="5" required disabled />
              </label>
              <div className="df__actions">
                <button type="submit">Save study program</button>
              </div>
              <p className="df__message" role="status" hidden />
            </form>
          </section>
          <section className="df__panel" aria-labelledby="settings-hours">
            <h2 id="settings-hours">Study hours</h2>
            <p className="df__description" id="settings-hours-hint">
              Set the times Seven can use to plan study sessions.
            </p>
            <form
              className="df__form"
              id="availability-form"
              aria-labelledby="settings-hours"
              aria-describedby="settings-hours-hint"
            >
              <div className="df__hours df__full">
                <div className="df__hours-labels" aria-hidden="true">
                  <span>Day</span>
                  <span>From</span>
                  <span>Until</span>
                  <span>Off</span>
                </div>
              </div>
              <div className="df__actions">
                <button type="submit">Save study hours</button>
                <button type="button" id="copy-weekdays">
                  Copy Monday to weekdays
                </button>
              </div>
              <p className="df__message" role="status" hidden />
            </form>
          </section>
          <section className="df__panel" aria-labelledby="settings-subjects">
            <h2 id="settings-subjects">Subjects</h2>
            <p className="df__description">Organize your grades, tests, and study sessions by subject.</p>
            <ul className="df__list" id="subject-list" />
            <form className="df__form" id="subject-form">
              <label>
                Subject name
                <input
                  name="name"
                  maxLength="60"
                  list="subject-names"
                  placeholder="e.g. Biology HL"
                  required
                />
              </label>
              <datalist id="subject-names" />
              <label>
                <span>
                  Short name <small>(optional)</small>
                </span>
                <input name="short" maxLength="60" />
              </label>
              <label>
                Graded
                <select name="scale" />
              </label>
              <label>
                Your goal
                <select name="target" />
              </label>
              <label className="df__full">
                <span>
                  Topics <small>(optional, one per line)</small>
                </span>
                <textarea name="topics" rows="4" maxLength="4800" />
              </label>
              <div className="df__actions">
                <button type="submit">Add subject</button>
                <button type="reset" hidden>
                  Cancel
                </button>
              </div>
              <p className="df__message" role="status" hidden />
            </form>
          </section>
        </div>
        <div className="df__personal-settings">
          <section className="df__panel" aria-labelledby="settings-profile">
            <h2 id="settings-profile">Study profile</h2>
            <form className="df__form" id="profile-form">
              <label>
                First name
                <input name="name" autoComplete="given-name" maxLength="80" />
              </label>
              <label>
                Study level
                <input name="level" maxLength="160" placeholder="e.g. IB Diploma, US tests" />
              </label>
              <label className="df__full">
                Study goal
                <input name="goal" maxLength="80" placeholder="e.g. Build a study routine" />
              </label>
              <label>
                Country
                <select name="country" />
              </label>
              <fieldset className="df__full df__looks">
                <legend>Dot’s look</legend>
                <div />
              </fieldset>
              <p className="df__description df__full">
                Friends can see your first name, study level, and study goal. Your first name also appears on
                friend requests.
              </p>
              <label>
                Usual session length (minutes)
                <input name="sessionMinutes" type="number" min="10" max="120" step="5" aria-describedby="session-length-help" required />
              </label>
              <p className="df__description df__full" id="session-length-help">
                Seven combines this with recent timer lengths and ratings to suggest time for new study sessions.
              </p>
              <div className="df__actions">
                <button type="submit">Save study profile</button>
              </div>
              <p className="df__message" role="status" hidden />
            </form>
            <form className="df__form" id="study-preferences-form">
              <label>
                Subject
                <select name="subject" required />
              </label>
              <label>
                Preferred start time
                <input name="preferredStart" type="time" step="300" />
              </label>
              <label>
                Preferred session length (minutes)
                <input name="preferredMinutes" type="number" min="10" max="120" step="5" />
              </label>
              <p className="df__description df__full">
                Automatic plans use your preferred time when it fits. Clear either field to go back to your usual settings.
              </p>
              <div className="df__actions">
                <button type="submit">Save subject preferences</button>
              </div>
              <p className="df__message" role="status" hidden />
            </form>
          </section>
          <section className="df__panel" aria-labelledby="settings-appearance">
            <h2 id="settings-appearance">Appearance</h2>
            <p className="df__description">These preferences apply to this browser.</p>
            <div className="df__form">
              <fieldset className="df__theme-options df__full">
                <legend>Color theme</legend>
                <div>
                  <label>
                    <input type="radio" name="settings-theme" data-theme-choice="" defaultValue="light" />
                    <span>Light</span>
                  </label>
                  <label>
                    <input type="radio" name="settings-theme" data-theme-choice="" defaultValue="dark" />
                    <span>Dark</span>
                  </label>
                  <label>
                    <input type="radio" name="settings-theme" data-theme-choice="" defaultValue="system" />
                    <span>System</span>
                  </label>
                </div>
              </fieldset>
              <label className="df__full">
                Desktop sidebar{' '}
                <select id="settings-sidebar">
                  <option value="">Automatic</option>
                  <option value="open">Expanded</option>
                  <option value="folded">Collapsed</option>
                </select>
              </label>
            </div>
          </section>
          <section className="df__panel" aria-labelledby="settings-account">
            <h2 id="settings-account">Account</h2>
            <p className="df__description db__account-name" />
            <button type="button" id="settings-download">
              Download study data
            </button>
            <p className="df__export-hint">
              Your profile, subjects, grades, tests, tasks, and study plan in a JSON file.
            </p>
            <p className="df__export-hint">
              <a href="/docs">Docs</a> · <a href="/privacy.html">Privacy Policy</a> ·{' '}
              <a href="/help.html">Help</a>
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
