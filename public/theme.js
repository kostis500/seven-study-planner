(() => {
  const root = document.documentElement;
  const key = 'seven:theme';
  const storedTheme = () => {
    try { return localStorage.getItem(key) || 'light'; } catch { return 'light'; }
  };
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference = storedTheme();
  let buttons = [];
  let choices = [];

  function apply() {
    const theme = preference === 'dark' || (preference === 'system' && system.matches) ? 'dark' : 'light';
    const changed = root.dataset.theme !== theme;
    root.dataset.theme = theme;
    root.dataset.tone = theme;
    const dark = theme === 'dark';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#181817' : '#ffffff';
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(dark)));
    choices.forEach((radio) => { radio.checked = radio.value === preference; });
    if (changed) document.dispatchEvent(new Event('seven:theme'));
  }

  function choose(value) {
    preference = value;
    try { localStorage.setItem(key, value); } catch {}
    apply();
  }

  window.SevenTheme = {
    colors(...names) {
      const css = getComputedStyle(root);
      return names.map((name) => css.getPropertyValue(`--hx-${name}`).trim());
    },
    fieldColors() {
      return this.colors('field-g1', 'field-g2', 'field-g3', 'field-g4', 'field-g5', 'field-g6', 'field-g7');
    },
  };

  apply();
  system.addEventListener('change', apply);
  addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      preference = storedTheme();
      apply();
    }
  });
  document.addEventListener('seven:ready', () => {
    buttons = [...document.querySelectorAll('[data-theme-toggle]')];
    choices = [...document.querySelectorAll('[data-theme-choice]')];
    apply();
    choices.forEach((radio) => radio.addEventListener('change', () => choose(radio.value)));
    buttons.forEach((button) => {
      button.hidden = false;
      button.addEventListener('click', () => choose(root.dataset.theme === 'dark' ? 'light' : 'dark'));
    });
  }, { once: true });
})();
