import ThemeToggle from './ThemeToggle';
import { useEffect, useRef, useState } from 'react';
import { createLoginDot } from './create-login-dot';

const usernameError = 'Use 3 to 32 letters, numbers, underscores or hyphens, or enter an email address.';
const passwordError = 'Use 8 to 128 characters for your password.';
const messages = {
  wrong: 'Check your username or email and password, then try again.',
  unavailable: 'Choose a different username or email, or log in if you already have an account.',
  slow: 'Too many tries. Wait a little, then try again.',
  broken: 'Something went wrong on our side. Try again in a minute.',
  down: "We couldn't reach Seven. Check your connection and try again.",
};

async function submitAccount(mode, details) {
  try {
    const response = await fetch(`/api/${mode}`, {
      method: 'POST',
      credentials: 'same-origin',
      signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details),
    });
    if (response.ok) return 'ok';
    if (response.status === 429) return 'slow';
    if (mode === 'signup') {
      if (response.status === 409) return 'unavailable';
      if (response.status === 400) {
        const { field } = await response.json();
        if (field === 'email' || field === 'password') return field;
      }
    } else if ([400, 401, 403, 422].includes(response.status)) return 'wrong';
    return 'broken';
  } catch {
    return 'down';
  }
}

export default function AccountPage({ mode }) {
  const signup = mode === 'signup';
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState('');
  const [stage, setStage] = useState('idle');
  const [revealed, setRevealed] = useState(false);
  const [caps, setCaps] = useState(false);
  const [ready, setReady] = useState(false);
  const art = useRef(null);
  const email = useRef(null);
  const password = useRef(null);
  const show = useRef(null);
  const dot = useRef(null);
  const working = useRef(false);
  const redirect = useRef(null);

  useEffect(() => {
    const animation = createLoginDot(art.current);
    dot.current = animation;
    setReady(true);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      email.current.focus({ preventScroll: true });
    }
    const restore = (event) => {
      if (event.persisted) location.reload();
    };
    addEventListener('pageshow', restore);

    return () => {
      animation.dispose();
      dot.current = null;
      clearTimeout(redirect.current);
      removeEventListener('pageshow', restore);
    };
  }, []);

  function watch(target = document.activeElement, visible = revealed) {
    if (stage === 'done') return;
    const onPassword = target === password.current || target === show.current;
    const field = onPassword ? password.current : target === email.current ? email.current : null;
    dot.current?.feel(onPassword ? (visible ? 'peek' : 'closed') : 'open');
    dot.current?.look(field, field ? Math.min(1, field.value.length / 28) : 0);
  }

  function edit(event) {
    const { name } = event.currentTarget;
    setErrors((current) => ({ ...current, [name]: '' }));
    setAlert('');
    watch();
  }

  async function submit(event) {
    event.preventDefault();
    if (working.current) return;
    const address = email.current.value.trim();
    const secret = password.current.value;
    const length = [...secret].length;
    const emailProblem = address ? '' : 'Enter your username or email.';
    const passwordProblem = !length
      ? 'Enter your password.'
      : signup && (length < 8 || length > 128)
        ? passwordError
        : '';
    setAlert('');
    setErrors({ email: emailProblem, password: passwordProblem });

    if (emailProblem || passwordProblem) {
      (emailProblem ? email.current : password.current).focus();
      dot.current?.no();
      return;
    }

    working.current = true;
    setStage('pending');
    const result = await submitAccount(mode, {
      email: address,
      password: secret,
      remember: event.currentTarget.elements.remember.checked,
    });

    if (result === 'ok') {
      setStage('done');
      setRevealed(false);
      dot.current?.yes();
      redirect.current = setTimeout(() => location.assign(signup ? '/setup.html' : '/dashboard.html'), 1100);
      return;
    }

    working.current = false;
    setStage('idle');
    dot.current?.no();
    if (result === 'email' || result === 'password') {
      setErrors({ [result]: result === 'email' ? usernameError : passwordError });
      (result === 'email' ? email.current : password.current).focus();
    } else {
      setAlert(messages[result]);
      const field = result === 'unavailable' ? email.current : result === 'wrong' ? password.current : null;
      field?.focus();
      field?.select();
    }
  }

  function checkCaps(event) {
    setCaps(event.getModifierState('CapsLock'));
  }

  const submitLabel = {
    idle: signup ? 'Create account' : 'Log in',
    pending: signup ? 'Creating account' : 'Logging in',
    done: signup ? 'Account created' : 'Logged in',
  }[stage];

  return (
    <>
      <header className="nav nav--login">
        <div className="wrap nav__bar">
          <a className="skip-link" href={`#${mode}`}>
            Skip to the form
          </a>
          <a className="nav__logo" href="/" aria-label="Seven, home">
            <span className="mark" data-mark="seven" aria-hidden="true" />
            Seven
          </a>
          <ThemeToggle />
        </div>
      </header>
      <main className="lg">
        <div className="wrap lg__wrap">
          <div className="lg__side">
            <div className="lg__box">
              <h1 className="lg__title">
                {signup ? 'Make your week yours' : 'Log in to your week'}
                <i className="hx__stop" aria-hidden="true" />
              </h1>
              <p className="lg__lead">
                {signup
                  ? 'Create an account to keep your tasks, grades and study plan together.'
                  : 'Your grades, tests and sessions are where you left them.'}
              </p>

              <form
                className="lg__form"
                id={mode}
                method="post"
                noValidate
                onSubmit={submit}
                onFocus={(event) => watch(event.target)}
                onBlur={(event) => watch(event.relatedTarget)}
                data-state={stage === 'done' ? 'in' : undefined}
              >
                <p className="lg__alert" role="alert" hidden={!alert}>
                  {alert}
                </p>
                <div className="lg__field">
                  <label htmlFor="email">Username or email</label>
                  <input
                    className="lg__input"
                    id="email"
                    name="email"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    aria-describedby="email-error"
                    aria-invalid={errors.email ? true : undefined}
                    maxLength={signup ? 254 : undefined}
                    ref={email}
                    onChange={edit}
                  />
                  <p className="lg__error" id="email-error" hidden={!errors.email}>
                    {errors.email}
                  </p>
                </div>
                <div className="lg__field">
                  <label htmlFor="password">Password</label>
                  <div className="lg__pass">
                    <input
                      className="lg__input"
                      id="password"
                      name="password"
                      type={revealed ? 'text' : 'password'}
                      autoComplete={signup ? 'new-password' : 'current-password'}
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      aria-describedby={
                        signup ? 'password-help password-error password-caps' : 'password-error password-caps'
                      }
                      aria-invalid={errors.password ? true : undefined}
                      ref={password}
                      onChange={edit}
                      onKeyDown={checkCaps}
                      onKeyUp={checkCaps}
                      onBlur={() => setCaps(false)}
                    />
                    <button
                      className="lg__show"
                      type="button"
                      aria-controls="password"
                      ref={show}
                      aria-label={revealed ? 'Hide password' : 'Show password'}
                      hidden={!ready}
                      onClick={() => {
                        setRevealed(!revealed);
                        watch(document.activeElement, !revealed);
                      }}
                    >
                      {revealed ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {signup ? (
                    <p className="lg__hint" id="password-help">
                      Use 8 to 128 characters. A few unrelated words work well.
                    </p>
                  ) : (
                    <a className="lg__forgot" href="/help.html#password">
                      Forgot your password?
                    </a>
                  )}
                  <p className="lg__error" id="password-error" hidden={!errors.password}>
                    {errors.password}
                  </p>
                  <p className="lg__hint" id="password-caps" hidden={!caps}>
                    Caps Lock is on.
                  </p>
                </div>
                <label className="lg__keep">
                  <input type="checkbox" name="remember" />
                  <span>Keep me logged in on this device</span>
                </label>
                <button className="lg__submit" type="submit" aria-disabled={stage !== 'idle'}>
                  {submitLabel}
                </button>
                {signup ? (
                  <p className="lg__terms">
                    By creating an account, you agree to the <a href="/terms.html">Terms of Use</a>. See the{' '}
                    <a href="/privacy.html">Privacy Policy</a> for how Seven handles your data.
                  </p>
                ) : null}
                <p className="lg__status" role="status">
                  {stage === 'done' ? (signup ? 'Opening your study setup.' : 'Opening Seven.') : ''}
                </p>
              </form>
              <p className="lg__new">
                {signup ? 'Already have an account? ' : 'New to Seven? '}
                <a className="hx__link" href={signup ? '/login.html' : '/signup.html'}>
                  {signup ? 'Log in' : 'Create an account'}
                </a>
              </p>
            </div>
            <footer className="lg__legal">
              <span>© 2026 Seven</span>
              <nav aria-label="Policies and help">
                <a href="/privacy.html">Privacy</a>
                <a href="/terms.html">Terms</a>
                <a href="/help.html">Help</a>
              </nav>
            </footer>
          </div>
          <div className="lg__art" aria-hidden="true" ref={art}>
            <canvas className="lg__canvas" />
          </div>
        </div>
      </main>
    </>
  );
}
