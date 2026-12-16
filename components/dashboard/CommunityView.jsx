export default function CommunityView() {
  return (
    <section className="cm" data-page="community" aria-label="Community" hidden>
      <div className="cm__bar">
        <p className="cm__range" />
        <div className="cm__weeks" role="group" aria-label="Which week">
          <button type="button" data-week="this" aria-pressed="true">
            This week
          </button>
          <button type="button" data-week="last" aria-pressed="false">
            Last week
          </button>
        </div>
      </div>

      <section className="cm__wrap" aria-labelledby="cm-head">
        <div className="cm__words">
          <p className="cm__kicker">Week wrapped</p>
          <h2 className="cm__head" id="cm-head" />
          <p className="cm__sub" />
          <p className="cm__win" hidden>
            <span>Your win</span>
            <b />
          </p>
          <ul className="cm__topics" aria-label="Topics you practised" />
        </div>
        <figure className="cm__field">
          <div className="cm__days" aria-hidden="true" />
          <figcaption>One square is five minutes you studied.</figcaption>
        </figure>
      </section>
      <div className="cm__next cm__adjust" hidden>
        <p />
        <div className="cm__acts">
          <button type="button" className="cm__save-length" />
          <button type="button" className="cm__skip-length">Dismiss</button>
        </div>
      </div>
      <p className="cm__adjust-status" role="status" hidden />
      <div className="cm__next" hidden>
        <p>
          <b /> <span>Want to give it 25 minutes next week?</span>
        </p>
        <div className="cm__acts">
          <button type="button" className="cm__add">
            Add to next week
          </button>
          <button type="button" className="cm__ask">
            Study with a friend
          </button>
        </div>
        <p className="cm__note" role="status" hidden>
          <span />
          <button type="button">Undo</button>
        </p>
      </div>

      <section className="cm__streak" aria-labelledby="cm-streak">
        <div>
          <h2 id="cm-streak" />
          <p>Rest days keep your streak, and a short session counts.</p>
        </div>
        <ol className="cm__run" aria-label="The last two weeks" />
        <ul className="cm__key" aria-hidden="true">
          <li>
            <i className="is-study" />
            Studied
          </li>
          <li>
            <i className="is-rest" />
            Rest day
          </li>
          <li>
            <i className="is-missed" />
            Missed
          </li>
        </ul>
      </section>

      <section className="cm__together" aria-labelledby="cm-together">
        <h2 id="cm-together">Study together</h2>
        <p className="cm__lead">
          Pick a friend and a time. You each work on your own thing, the timer runs for both of you, and it
          counts in both your plans.
        </p>
        <p className="cm__status" role="status" aria-atomic="true" />
        <div className="cm__room" hidden />
        <ul className="cm__invites" />
        <ul className="cm__soon" />
        <form className="cm__form" id="cm-form">
          <label>
            Friend
            <select name="friend" required />
          </label>
          <label>
            Day
            <select name="day" required />
          </label>
          <label className="cm__time">
            Time
            <input name="time" type="time" step="300" required />
          </label>
          <label>
            Length
            <select name="minutes">
              <option value="25">25 minutes</option>
              <option value="50">50 minutes</option>
            </select>
          </label>
          <label>
            Subject
            <select name="subject" required />
          </label>
          <label className="cm__what">
            What you’ll work on
            <input
              name="note"
              maxLength="80"
              required
              autoComplete="off"
              placeholder="e.g. Three calculus questions"
            />
          </label>
          <div className="cm__send">
            <button type="submit">Send invite</button>
            <p>Your friend sees your first name and what you’ll work on. Grades stay private.</p>
          </div>
        </form>
        <div className="cm__lonely" hidden>
          <p>Add a friend first, then you can study together.</p>
          <button type="button">Add a friend</button>
        </div>
      </section>
    </section>
  );
}
