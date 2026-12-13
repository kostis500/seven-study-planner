export default function WeekView() {
  return (
    <section className="tw" data-page="week" aria-label="This week's plan" hidden>
      <p className="tw__date" />
      <details className="df" id="week-entry">
        <summary>Plan a session or block time</summary>
        <form className="df__form" id="week-form">
          <label>
            Type
            <select name="kind">
              <option value="study">Study session</option>
              <option value="event">Busy time</option>
            </select>
          </label>
          <label>
            Subject
            <select name="subject" />
          </label>
          <label>
            Title
            <input name="title" maxLength="120" required />
          </label>
          <label>
            Day
            <select name="day" required />
          </label>
          <label>
            Start time
            <input name="start" type="time" step="300" required />
          </label>
          <label>
            Minutes
            <input name="minutes" type="number" min="5" max="720" step="5" defaultValue="35" required />
          </label>
          <div className="df__actions">
            <button type="submit">Add to week</button>
            <button type="reset" hidden>
              Cancel
            </button>
          </div>
          <p className="df__message" role="status" hidden />
        </form>
        <ul className="df__list" id="event-list" />
      </details>
      <div className="tw__plan" hidden>
        <p>
          <b>Nothing left this week.</b> Want Dot to fill your free study time?
        </p>
        <div>
          <button type="button" data-pace="1">
            Easy, 1 a day
          </button>
          <button type="button" data-pace="2">
            Steady, 2 a day
          </button>
          <button type="button" data-pace="3">
            Full on, 3 a day
          </button>
        </div>
      </div>
      <div className="tw__bar">
        <div className="tw__views" role="group" aria-label="Arrange the week">
          <button type="button" data-view="day" aria-pressed="true">
            By day
          </button>
          <button type="button" data-view="subject" aria-pressed="false">
            By subject
          </button>
        </div>
        <div className="tw__seek">
          <span className="sb__glyph" data-glyph="find" aria-hidden="true" />
          <input
            type="text"
            role="combobox"
            aria-expanded="false"
            aria-controls="tw-found"
            aria-autocomplete="list"
            aria-keyshortcuts="/"
            aria-label="Search this week, or move and add sessions"
            placeholder="Search, move or add a session"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            enterKeyHint="go"
          />
          <span className="tw__tally" aria-hidden="true" />
          <kbd aria-hidden="true">/</kbd>
          <button type="button" className="tw__wipe" hidden>
            Clear
          </button>
          <div className="tw__drop" hidden>
            <p className="tw__none" role="status" hidden />
            <ul id="tw-found" role="listbox" aria-label="Results" />
          </div>
        </div>
        <p className="tw__note">
          <span />
          <button type="button" hidden />
        </p>
      </div>
      <div className="tw__field">
        <canvas aria-hidden="true" />
        <div className="tw__axis" aria-hidden="true" />
        <ol className="tw__days" />
        <ol className="tw__subjects" hidden />
      </div>
      <p className="tw__after" />
      <div className="tw__pop" role="dialog" hidden />
    </section>
  );
}
