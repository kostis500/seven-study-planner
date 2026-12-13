/* Dot's looks: the same two eyes, worn a few ways. Setup, the Dot page and the picker all draw with this, in squares.
   paint() gets where the eyes are, x from the left and y up from the foot, and a block(x, y, wide, tall, tone) to draw with. */
globalThis.SevenLooks = (() => {
  const DARK = '#0d1330';
  const LIST = [['classic', 'Classic'], ['glasses', 'Glasses'], ['shades', 'Sunglasses'], ['wide', 'Wide awake'], ['sleepy', 'Sleepy'], ['lashes', 'Lashes']];
  // feel is open, shut, happy or anything else a page draws itself; what comes back says whether the eyes still need drawing
  function paint(look, { left, right, w, h, foot, glance = 0, feel = 'open', block }) {
    const open = feel === 'open', gap = right - left - w, mid = foot + Math.floor(h / 2);
    if (look === 'shades') {
      const edge = w > 2 ? 2 : 1, low = mid - Math.max(1, Math.floor(h / 4)), tall = Math.max(2, Math.ceil(h / 2) + 1);
      for (const x of [left, right]) { block(x - edge, low, w + edge * 2, tall, DARK); block(x - edge + 1, low - 1, w + edge * 2 - 2, 1, DARK); block(x, low + tall - 2, 1, 1, 'eye'); }
      block(left - edge - 1, low + tall - 1, w * 2 + gap + edge * 2 + 2, 1, DARK);
      return false;
    }
    if (look === 'glasses') {
      const low = foot - 2, tall = h + 4;
      for (const x of [left, right]) { block(x - 2, low + 1, 1, tall - 2, 'eye'); block(x + w + 1, low + 1, 1, tall - 2, 'eye'); block(x - 1, low, w + 2, 1, 'eye'); block(x - 1, low + tall - 1, w + 2, 1, 'eye'); }
      if (gap > 4) block(left + w + 2, mid, gap - 4, 1, 'eye');
      return true;
    }
    if (!open) return true;
    if (look === 'wide') {
      const pupil = Math.max(1, Math.floor(w / 2)), side = Math.sign(glance);
      for (const x of [left, right]) { block(x - 1, foot, w + 2, h, 'eye'); block(x, foot - 1, w, h + 2, 'eye'); block(x + Math.floor((w - pupil) / 2) + side, mid - Math.floor(pupil / 2), pupil, pupil + (h > 4 ? 1 : 0), DARK); }
      return false;
    }
    if (look === 'sleepy') {
      const tall = Math.max(1, Math.round(h * .45));
      for (const x of [left, right]) { block(x, foot, w, tall, 'eye'); block(x - 1, foot + tall, w + 2, 1, 'eye'); }
      return false;
    }
    if (look === 'lashes') { block(left - 1, foot + h, 1, 1, 'eye'); block(left - 2, foot + h - 2, 1, 1, 'eye'); block(right + w, foot + h, 1, 1, 'eye'); block(right + w + 1, foot + h - 2, 1, 1, 'eye'); }
    return true;
  }
  // Dot's face on its own, as a small drawing
  function portrait(look) {
    const size = 15, out = [], eye = { w: 2, h: 4, foot: 5 };
    const block = (x, y, a, b, tone) => out.push(`<path fill="${tone === 'eye' ? 'var(--hx-dot-eyes, #fff)' : tone}" d="M${x} ${size - y - b}h${a}v${b}h${-a}z"/>`);
    if (paint(look, { left: 4, right: 9, ...eye, block })) for (const x of [4, 9]) block(x, eye.foot, eye.w, eye.h, 'eye');
    return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" aria-hidden="true"><path fill="var(--hx-blue)" d="M0 0h${size}v${size}h-${size}z"/>${out.join('')}</svg>`;
  }
  return { LIST, paint, portrait };
})();
