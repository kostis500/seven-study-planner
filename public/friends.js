(() => {
  const { $, make, avatar } = window.Seven;
  const dialog = $('#friends-dialog');
  const at = (selector) => $(selector, dialog);
  const overview = at('.fr__overview');
  const profile = at('.fr__profile');
  const status = at('.fr__status');
  const refresh = at('.fr__refresh');
  const form = at('.fr__send');
  const input = at('#fr-identifier');
  const code = at('.fr__code code');
  const copy = at('.fr__code button');
  const requests = at('.fr__requests');
  const friends = at('.fr__friends');
  const confirm = at('.fr__confirm');
  const remove = at('.fr__remove-start');
  const headings = { friends: at('#fr-list-title'), requests: at('#fr-requests-title') };
  const labels = { accept: 'Accept', decline: 'Decline', cancel: 'Cancel request' };
  const messages = {
    send: 'Friend request sent.',
    accept: 'Friend request accepted.',
    decline: 'Friend request declined.',
    cancel: 'Friend request canceled.',
    remove: 'Friend removed.',
  };
  let selected = null;
  let openProfileButton;
  let busy = false;

  function notice(message, error = false) {
    status.textContent = message;
    status.classList.toggle('is-error', error);
  }

  function actionButton(label, className, onClick) {
    const button = make('button', { type: 'button', className, textContent: label });
    button.addEventListener('click', onClick);
    return button;
  }

  const handle = (person) => person.username && person.username !== person.name ? '@' + person.username : '';

  function row(person) {
    const icon = make('span', { className: 'fr__avatar' });
    avatar(person.person, icon);
    const identity = make('div', { className: 'fr__identity' }, icon,
      make('div', {}, make('b', { textContent: person.name }),
        make('span', { className: 'fr__handle', textContent: handle(person) })));
    if (person.status === 'friend') {
      const view = actionButton('View profile', 'fr__quiet', (event) => {
        openProfileButton = event.currentTarget;
        selected = person.id;
        if (!busy) notice('');
        showProfile(person);
        at('#fr-profile-name').focus();
      });
      view.setAttribute('aria-label', `View profile for ${person.name}`);
      return make('li', {}, identity, view);
    }

    const incoming = person.status === 'received';
    const controls = make('div', { className: 'fr__actions' },
      make('span', { className: 'fr__direction', textContent: incoming ? 'Received' : 'Sent' }));
    for (const action of incoming ? ['accept', 'decline'] : ['cancel']) {
      const style = action === 'accept' ? 'fr__button fr__primary' : 'fr__quiet';
      const button = actionButton(labels[action], style, (event) =>
        update({ action, id: person.id }, event.currentTarget));
      button.setAttribute('aria-label', `${labels[action]} ${incoming ? 'request from' : 'to'} ${person.name}`);
      controls.append(button);
    }
    return make('li', {}, identity, controls);
  }

  function showProfile(person) {
    at('#fr-profile-name').textContent = person.name;
    at('.fr__profile .fr__handle').textContent = handle(person);
    avatar(person.person, at('.fr__profile .fr__avatar'));
    const details = [['Study level', person.level], ['Study goal', person.goal]].filter(([, value]) => value);
    at('.fr__details').replaceChildren(...details.map(([label, value]) => make('div', {},
      make('dt', { textContent: label }), make('dd', { textContent: value }))));
    at('.fr__blank').hidden = details.length > 0;
    overview.hidden = true;
    profile.hidden = false;
  }

  function showList() {
    selected = null;
    confirm.hidden = true;
    remove.hidden = false;
    profile.hidden = true;
    overview.hidden = !code.textContent;
  }

  function render(data) {
    code.textContent = data.code;
    const pending = data.connections.filter((person) => person.status !== 'friend');
    const connected = data.connections.filter((person) => person.status === 'friend');
    requests.replaceChildren(...['received', 'sent'].flatMap((side) =>
      pending.filter((person) => person.status === side).map(row)));
    requests.closest('section').hidden = pending.length === 0;
    headings.requests.textContent = `Requests (${pending.length})`;
    friends.replaceChildren(...connected.map(row));
    headings.friends.textContent = connected.length ? `Your friends (${connected.length})` : 'Your friends';
    at('.fr__empty').hidden = connected.length > 0;
    const person = connected.find((item) => item.id === selected);
    if (person) showProfile(person);
    else showList();
  }

  async function update(change, trigger) {
    if (busy) return;
    busy = true;
    const fromRow = trigger?.closest('.fr__rows');
    const headers = { 'X-Seven-Account': String(SevenData.account) };
    const options = { headers, signal: AbortSignal.timeout(10000) };
    if (change) {
      headers['Content-Type'] = 'application/json';
      Object.assign(options, { method: 'POST', body: JSON.stringify(change) });
    }
    (trigger || refresh).setAttribute('aria-disabled', 'true');
    notice(change ? 'Saving…' : 'Loading friends…');
    try {
      const response = await fetch('/api/friends', options);
      const data = await response.json();
      const restore = dialog.open && document.activeElement === trigger;
      if (data.connections) render(data);
      if (!response.ok) notice(data.error || 'Couldn’t load Friends. Try again.', true);
      else {
        notice(change ? messages[change.action] : '');
        if (change?.action === 'send' && input.value.trim() === change.identifier) form.reset();
      }
      if (restore && data.connections && (fromRow || (change?.action === 'remove' && !selected))) {
        const heading = change.action === 'accept' || requests.closest('section').hidden || !fromRow
          ? headings.friends : headings.requests;
        heading.focus();
      }
    } catch {
      notice(change ? 'Couldn’t confirm the change. Use Refresh to check.' : 'Couldn’t load Friends. Use Refresh to try again.', true);
    } finally {
      (trigger || refresh).removeAttribute('aria-disabled');
      busy = false;
    }
  }

  $('.tb__friends').addEventListener('click', () => {
    dialog.showModal();
    update();
  });
  dialog.addEventListener('close', () => {
    $('.tb__me').focus();
    showList();
    form.reset();
  });
  refresh.addEventListener('click', () => update());
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update({ action: 'send', identifier: input.value.trim() }, event.submitter || $('button', form));
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      notice('Friend code copied.');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      code.focus();
      notice('Copy the selected friend code.');
    }
  });
  at('.fr__back').addEventListener('click', () => {
    showList();
    (openProfileButton?.isConnected ? openProfileButton : headings.friends).focus();
  });
  remove.addEventListener('click', () => {
    remove.hidden = true;
    confirm.hidden = false;
    at('.fr__remove-cancel').focus();
  });
  at('.fr__remove-cancel').addEventListener('click', () => {
    confirm.hidden = true;
    remove.hidden = false;
    remove.focus();
  });
  at('.fr__remove-confirm').addEventListener('click', (event) =>
    update({ action: 'remove', id: selected }, event.currentTarget));
})();
