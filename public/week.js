/* Seven's week: point at (or choose) a subject and the week shows only its sessions. */
(() => {
  const board = document.querySelector('.wk__board');
  if (!board) return;
  const subjects = [...board.querySelectorAll('.wk__subj')];
  const sessions = [...board.querySelectorAll('.wk__days .wk__s')];
  let pinned = null;

  const show = (key) => {
    sessions.forEach((s) => s.classList.toggle('is-off', !!key && s.dataset.s !== key));
    subjects.forEach((b) => b.classList.toggle('is-lit', b.dataset.s === key));
  };

  subjects.forEach((b) => {
    const key = b.dataset.s;
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(key); });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') show(pinned); });
    b.addEventListener('focus', () => show(key));
    b.addEventListener('blur', () => show(pinned));
    b.addEventListener('click', () => {
      pinned = pinned === key ? null : key;
      subjects.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.s === pinned)));
      show(pinned);
    });
  });

  // a session under the mouse picks out the rest of its subject
  sessions.forEach((s) => {
    if (!s.dataset.s) return;
    s.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !pinned) show(s.dataset.s); });
    s.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !pinned) show(null); });
  });

  // where the week scrolls sideways (tablet and phone), start with today in view
  const days = board.querySelector('.wk__days');
  const today = board.querySelector('.wk__day.is-today');
  if (days && today && days.scrollWidth > days.clientWidth) {
    days.scrollLeft = today.offsetLeft - days.offsetLeft;
  }
})();
