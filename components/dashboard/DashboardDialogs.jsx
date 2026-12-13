export default function DashboardDialogs() {
  return (
    <>
      <div className="sb__tip" aria-hidden="true" hidden>
        <b />
        <span />
      </div>
      <dialog className="tb__find" aria-label="Find">
        <div className="tb__ask">
          <span className="sb__glyph" data-glyph="find" />
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="tb-found"
            aria-autocomplete="list"
            aria-label="Find a page, subject, session or test"
            placeholder="Page, subject, session or test"
            autoComplete="off"
            spellCheck="false"
            enterKeyHint="go"
          />
          <button type="button" className="tb__shut">
            Close
          </button>
        </div>
        <ul id="tb-found" role="listbox" aria-label="Results" />
        <p className="tb__none" role="status" hidden />
      </dialog>
      <dialog className="fr" id="friends-dialog" aria-labelledby="fr-title">
        <header className="fr__header">
          <h2 id="fr-title">Friends</h2>
          <form className="fr__header-actions" method="dialog">
            <button className="fr__quiet fr__refresh" type="button">
              Refresh
            </button>
            <button className="fr__quiet" type="submit" autoFocus>
              Close
            </button>
          </form>
        </header>
        <div className="fr__body">
          <p className="fr__status" role="status" aria-atomic="true" />
          <div className="fr__overview" hidden>
            <div className="fr__add">
              <form className="fr__send">
                <label htmlFor="fr-identifier">Add a friend</label>
                <div className="fr__field">
                  <input
                    id="fr-identifier"
                    name="identifier"
                    placeholder="Username or code"
                    required
                    maxLength="32"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck="false"
                  />
                  <button type="submit" className="fr__button fr__primary">
                    Send request
                  </button>
                </div>
              </form>
              <div className="fr__code">
                <div>
                  <span>Your friend code</span>
                  <code tabIndex="0" />
                </div>
                <button type="button" className="fr__button">
                  Copy code
                </button>
              </div>
              <p className="fr__note">
                Your first name appears on requests. Friends can also see your study level and goal.
              </p>
            </div>
            <section className="fr__section" aria-labelledby="fr-requests-title" hidden>
              <h3 id="fr-requests-title" tabIndex="-1">
                Requests
              </h3>
              <ul className="fr__rows fr__requests" />
            </section>
            <section className="fr__section" aria-labelledby="fr-list-title">
              <h3 id="fr-list-title" tabIndex="-1">
                Your friends
              </h3>
              <ul className="fr__rows fr__friends" />
              <p className="fr__empty">No friends yet. Send a request or share your friend code.</p>
            </section>
          </div>
          <section className="fr__profile" aria-labelledby="fr-profile-name" hidden>
            <button type="button" className="fr__quiet fr__back">
              Back to friends
            </button>
            <div className="fr__identity">
              <span className="fr__avatar" />
              <div>
                <h3 id="fr-profile-name" tabIndex="-1" />
                <p className="fr__handle" />
              </div>
            </div>
            <dl className="fr__details" />
            <p className="fr__blank">No study details added yet.</p>
            <div className="fr__remove">
              <button type="button" className="fr__quiet fr__remove-start">
                Remove friend
              </button>
              <div className="fr__confirm" hidden>
                <p>Remove this friend?</p>
                <button type="button" className="fr__button fr__remove-confirm">
                  Remove friend
                </button>
                <button type="button" className="fr__quiet fr__remove-cancel">
                  Keep friend
                </button>
              </div>
            </div>
          </section>
        </div>
      </dialog>
    </>
  );
}
