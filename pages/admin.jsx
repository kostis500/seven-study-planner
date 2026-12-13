import { useEffect, useRef, useState } from 'react';
import { protectedPage } from '../server/page-access.mjs';

const setupStatus = (user) => (user.inSetup ? 'In setup' : 'Ready to study');

function Accounts() {
  const [accounts, setAccounts] = useState(null);
  const [status, setStatus] = useState('Loading accounts…');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [reset, setReset] = useState(null);
  const [resetError, setResetError] = useState('');
  const [working, setWorking] = useState(false);
  const [selfReset, setSelfReset] = useState(false);
  const dialog = useRef(null);
  const cancel = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const restore = (event) => {
      if (event.persisted) location.reload();
    };
    addEventListener('pageshow', restore);

    async function loadAccounts() {
      try {
        const response = await fetch('/api/admin/users', {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
        });
        if (response.status === 401) {
          location.replace('/login.html');
          return;
        }
        if (response.status === 403) {
          setStatus('Admin access is required.');
          return;
        }
        if (!response.ok) throw new Error('Account list could not be loaded');
        setAccounts(await response.json());
        setStatus('');
      } catch {
        if (!controller.signal.aborted) {
          setStatus('Seven could not load accounts. Refresh this page to try again.');
        }
      }
    }

    loadAccounts();
    return () => {
      controller.abort();
      removeEventListener('pageshow', restore);
    };
  }, []);

  const users = accounts?.users ?? [];
  const account = accounts?.account;
  const inSetup = users.filter((user) => user.inSetup).length;
  const matches = users.filter((user) => user.email.toLowerCase().includes(query.trim().toLowerCase()));
  const selected = matches.find((user) => user.id === selectedId);

  function openReset() {
    setReset(selected);
    setResetError('');
    dialog.current.showModal();
    cancel.current.focus();
  }

  async function submitReset(event) {
    event.preventDefault();
    if (!reset || working) return;
    setWorking(true);
    setResetError('');
    try {
      const response = await fetch('/api/admin/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account, target: reset.id }),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 401 || response.status === 403) {
        throw new Error('Your admin session changed. Sign in again and reopen the panel.');
      }
      if (!response.ok)
        throw new Error('Seven could not reset this account. Refresh the panel and try again.');
      setAccounts((current) => ({
        ...current,
        users: current.users.map((user) => (user.id === reset.id ? { ...user, inSetup: true } : user)),
      }));
      const resetMyAccount = reset.id === account;
      if (resetMyAccount) setSelfReset(true);
      dialog.current.close();
      setStatus(
        resetMyAccount
          ? `${reset.email} was reset. Start your setup to begin again.`
          : `${reset.email} was reset. The user will start at step one after signing in.`,
      );
    } catch (error) {
      setResetError(
        error instanceof TypeError || error.name === 'TimeoutError'
          ? 'Seven could not confirm the reset. Refresh the panel to check the account.'
          : error.message,
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <>
      <header className="admin__bar">
        <div className="admin__wrap admin__nav">
          <a className="nav__logo" href="/dashboard.html">
            <span className="mark" data-mark="seven" aria-hidden="true" />
            Seven
          </a>
          <a href="/dashboard.html">Back to Seven</a>
        </div>
      </header>
      <main className="admin__wrap">
        <header className="admin__intro">
          <h1>
            Admin panel
            <i className="hx__stop" aria-hidden="true" />
          </h1>
          <p>Manage Seven accounts and restart a user’s setup.</p>
        </header>
        <noscript>
          <p>Turn on JavaScript to manage accounts.</p>
        </noscript>
        <p id="admin-status" role="status">
          {status}
        </p>
        {accounts ? (
          <>
            <dl className="admin__overview" id="admin-overview" aria-label="Account overview">
              <div>
                <dt>Total accounts</dt>
                <dd>{users.length.toLocaleString()}</dd>
              </div>
              <div>
                <dt>In setup</dt>
                <dd>{inSetup.toLocaleString()}</dd>
              </div>
              <div>
                <dt>Ready to study</dt>
                <dd>{(users.length - inSetup).toLocaleString()}</dd>
              </div>
            </dl>
            <div className="admin__workspace" id="admin-workspace">
              <section className="admin__panel" aria-labelledby="manage-heading">
                <h2 id="manage-heading">Manage users</h2>
                <label className="admin__search">
                  Search by username or email{' '}
                  <input
                    type="search"
                    id="admin-search"
                    placeholder="Search accounts"
                    autoComplete="off"
                    value={query}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (!selected?.email.toLowerCase().includes(value.trim().toLowerCase()))
                        setSelectedId(null);
                      setQuery(value);
                    }}
                  />
                </label>
                {matches.length ? (
                  <fieldset className="admin__accounts">
                    <legend>Select an account</legend>
                    <div id="admin-users">
                      {matches.map((user) => (
                        <label className="admin__row" key={user.id}>
                          <input
                            type="radio"
                            name="account"
                            value={user.id}
                            checked={selectedId === user.id}
                            onChange={() => setSelectedId(user.id)}
                          />
                          <span className="admin__row-name">
                            {user.email}
                            {user.id === account ? ' (you)' : ''}
                          </span>
                          <span className="admin__row-status">{setupStatus(user)}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ) : (
                  <p id="admin-empty" role="status">
                    {query.trim() ? 'No accounts match your search.' : 'No accounts found.'}
                  </p>
                )}
              </section>
              <section className="admin__panel admin__details" aria-labelledby="selection-heading">
                <h2 id="selection-heading">Selected account</h2>
                {selected ? (
                  <div id="selection-details">
                    <p className="admin__identity">{selected.email}</p>
                    <dl className="admin__facts">
                      <div>
                        <dt>Role</dt>
                        <dd>{selected.admin ? 'Admin' : 'User'}</dd>
                      </div>
                      <div>
                        <dt>Status</dt>
                        <dd>{setupStatus(selected)}</dd>
                      </div>
                      <div>
                        <dt>Joined</dt>
                        <dd>
                          {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
                            selected.createdAt,
                          )}
                        </dd>
                      </div>
                    </dl>
                    <div className="admin__reset">
                      <h3>Reset study data</h3>
                      <p>Clear this account’s study data and restart the full setup guide at step one.</p>
                      <button
                        type="button"
                        className="admin__button admin__button--danger"
                        onClick={openReset}
                      >
                        Reset study data
                      </button>
                      {selfReset && selected.id === account ? (
                        <a className="admin__setup" href="/setup.html">
                          Start my setup
                        </a>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <p>Choose an account to see its details and reset its study data.</p>
                )}
              </section>
            </div>
          </>
        ) : null}
      </main>
      <dialog
        className="admin__dialog"
        ref={dialog}
        aria-labelledby="reset-heading"
        aria-describedby="reset-explanation"
        onCancel={(event) => {
          if (working) event.preventDefault();
        }}
      >
        <form onSubmit={submitReset}>
          <h2 id="reset-heading">Reset this account?</h2>
          <p>
            Account <strong>{reset?.email}</strong>
          </p>
          <p id="reset-explanation">
            This permanently clears the study profile, subjects, grades, tests, tasks, and weekly plans. The
            user keeps their login and starts at step one of setup.
          </p>
          <p id="reset-error" role="alert" hidden={!resetError}>
            {resetError}
          </p>
          <div className="admin__actions">
            <button
              type="button"
              className="admin__button"
              ref={cancel}
              disabled={working}
              onClick={() => dialog.current.close()}
            >
              Cancel
            </button>
            <button type="submit" className="admin__button admin__button--confirm" disabled={working}>
              {working ? 'Resetting…' : 'Reset study data'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export default function Admin({ forbidden }) {
  if (forbidden)
    return (
      <main className="wrap">
        <h1>Admin access is required.</h1>
      </main>
    );
  return <Accounts />;
}

export const getServerSideProps = protectedPage('admin');
