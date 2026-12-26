/*!
 * <vortex-spiral>: the VortexFlow switcher as a working example in a web page.
 *
 * The geometry is RadialLayout.spiral from the app: eight seats to a turn, a radius that grows
 * by a step per seat, annular cards with rounded corners, and a hub that names the card under the
 * pointer. Nothing here opens, sends or stores anything; js/showcase.js supplies made-up windows
 * and decides what a choice does.
 *
 *   <vortex-spiral glass searchable></vortex-spiral>
 *   element.setExample(items, { selected, pins, query, search })
 *
 *   glass        the hub breathes while it is on screen, as in the app
 *   searchable   typing filters, and the search field can be shown
 *   appearance   "light" or "dark", independent of the page, as in the app
 */
(function () {
  'use strict';

  const GLASS = window.VortexGlass;
  const TAU = Math.PI * 2;
  const n3 = (value) => +value.toFixed(3);
  const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const at = (radius, angle) => [radius * Math.cos(angle), radius * Math.sin(angle)];

  // RadialLayout, at scale 1. The unit is a point in the app.
  const SEATS = 8;
  const SWEEP = TAU / SEATS;
  const GAP = 0.05;
  const HUB = 89;
  const FIRST_RING = 104;
  const THICKNESS = 120;
  const STEP = (THICKNESS + 16) / SEATS;
  const CORNER = 13;
  const LABEL = 15;
  const LABEL_WIDTH = 106;
  const MAX_PINS = 3;

  function seat(index) {
    const start = -Math.PI / 2 + (index % SEATS) * SWEEP + GAP / 2;
    const end = start + SWEEP - GAP;
    const inner = FIRST_RING + index * STEP;
    const outer = inner + THICKNESS;
    const [cx, cy] = at((inner + outer) / 2, (start + end) / 2);
    return { start, end, inner, outer, mid: (start + end) / 2, cx, cy };
  }

  /** An annular sector with a quadratic fillet through each true corner, as WedgeShape draws it. */
  function sector(inner, outer, start, end, corner) {
    const c = Math.min(corner, (outer - inner) / 2, inner * (end - start) / 2);
    const p = (radius, angle) => at(radius, angle).map(n3).join(' ');
    const i = c / inner;
    const o = c / outer;
    return `M${p(inner + c, start)}Q${p(inner, start)} ${p(inner, start + i)}`
      + `A${n3(inner)} ${n3(inner)} 0 0 1 ${p(inner, end - i)}Q${p(inner, end)} ${p(inner + c, end)}`
      + `L${p(outer - c, end)}Q${p(outer, end)} ${p(outer, end - o)}`
      + `A${n3(outer)} ${n3(outer)} 0 0 0 ${p(outer, start + o)}Q${p(outer, start)} ${p(outer - c, start)}Z`;
  }

  /**
   * The box a spiral of `count` cards fills. It is not centred on the hub: later cards sit further out.
   * The search field goes above the first card, so an example that can be searched keeps room there.
   */
  function frameOf(count, searchable) {
    let [left, top, right, bottom] = [-HUB, searchable ? -seat(0).outer - 88 : -HUB, HUB, HUB];
    for (let index = 0; index < count; index += 1) {
      const s = seat(index);
      for (let step = 0; step <= 8; step += 1) {
        const [x, y] = at(s.outer, s.start + (s.end - s.start) * step / 8);
        left = Math.min(left, x); right = Math.max(right, x);
        top = Math.min(top, y); bottom = Math.max(bottom, y);
      }
    }
    const margin = 10;
    return { x: left - margin, y: top - margin, width: right - left + margin * 2, height: bottom - top + margin * 2 };
  }

  const ruler = document.createElement('canvas').getContext('2d');
  function widthOf(text, size) {
    ruler.font = `560 ${size}px -apple-system, "SF Pro Text", system-ui, sans-serif`;
    return ruler.measureText(text).width;
  }
  function shorten(text, size) {
    if (widthOf(text, size) <= LABEL_WIDTH) return text;
    let end = text.length;
    while (end > 2 && widthOf(text.slice(0, end) + '…', size) > LABEL_WIDTH) end -= 1;
    return text.slice(0, end).trimEnd() + '…';
  }
  /** One line when it fits, otherwise two broken at a space, otherwise cut short. */
  function labelLines(text, size) {
    if (widthOf(text, size) <= LABEL_WIDTH || !text.includes(' ')) return [shorten(text, size)];
    const words = text.split(' ');
    let first = words.shift();
    while (words.length > 1 && widthOf(`${first} ${words[0]}`, size) <= LABEL_WIDTH) first += ` ${words.shift()}`;
    return [shorten(first, size), shorten(words.join(' '), size)];
  }

  const GLYPHS = {
    search: '<path d="M27 11a16 16 0 1 1 0 32 16 16 0 0 1 0-32ZM39 39l13 13" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>',
    open: '<rect x="12" y="12" width="40" height="40" rx="9" fill="none" stroke="currentColor" stroke-width="3.2"/><path d="M27 24h13v13M25 39l15-15" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    ask: '<path d="M37 19c1.7 12.5 5.5 16.3 18 18-12.5 1.7-16.3 5.5-18 18-1.7-12.5-5.5-16.3-18-18 12.5-1.7 16.3-5.5 18-18ZM19 9c.8 5.6 2.4 7.2 8 8-5.6.8-7.2 2.4-8 8-.8-5.6-2.4-7.2-8-8 5.6-.8 7.2-2.4 8-8Z" fill="currentColor"/>',
    link: '<path d="M27 37a10 10 0 0 0 14.5 1l7-7A10 10 0 0 0 34.3 17l-4 4M37 27a10 10 0 0 0-14.5-1l-7 7A10 10 0 0 0 29.7 47l4-4" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>'
  };
  const BADGES = {
    audio: '<path d="M-4.5-1.5h2.2L.6-4v8l-2.9-2.5h-2.2zM2.6-2.2a3 3 0 0 1 0 4.4" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>',
    minimised: '<path d="M-3.8 0h7.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'
  };

  const TEMPLATE = `
<style>
  :host { display: block; position: relative; aspect-ratio: 1; container-type: size; outline: 0;
    font-family: -apple-system, "SF Pro Text", system-ui, "Segoe UI", sans-serif;
    -webkit-user-select: none; user-select: none; touch-action: pan-y;
    --ink: #12181a; --quiet: #434e53; --edge: #ffffffd9; --body: .84; --well: #ececebe0; --chip: #fffffff0;
    --chip-line: #0b11131f; --shade: #1629331f; --focus: #006f89; --ring: color-mix(in srgb, var(--glow) 68%, #fff); }
  :host([appearance="dark"]) { --ink: #f7fafa; --quiet: #cbd5d9; --edge: #ffffff38; --body: .9; --well: #050809e6;
    --chip: #12181bf2; --chip-line: #ffffff2e; --shade: #0000005c; --focus: #6cd3e6; --ring: var(--glow); }
  .stage { position: absolute; inset: 0; margin: auto; aspect-ratio: var(--w) / var(--h);
    width: min(100cqw, 100cqh * var(--w) / var(--h)); height: min(100cqh, 100cqw * var(--h) / var(--w)); }
  .lights { position: absolute; inset: 0; pointer-events: none; opacity: var(--intensity, .65); }
  .light { position: absolute; width: 82%; aspect-ratio: 1; transform: translate(-50%, -50%); }
  .light::after { content: ""; position: absolute; inset: -15%; background: var(--focus-light);
    opacity: 0; transition: opacity .22s ease-out; }
  .light.on::after { opacity: 1; }
  .list { position: absolute; inset: 0; border-radius: 28px; outline: 0; }
  .list:focus-visible { outline: 3px solid var(--focus); outline-offset: 8px; }
  svg { display: block; overflow: visible; }
  .list > svg { width: 100%; height: 100%; }

  .wedge { cursor: pointer; }
  .card { fill: var(--light); fill-opacity: var(--body); filter: drop-shadow(0 7px 9px var(--shade)); }
  .sel { fill: var(--on-light); opacity: 0; transition: opacity .2s; }
  .on .sel { opacity: 1; }
  :host([appearance="dark"]) .card { fill: var(--dark); }
  :host([appearance="dark"]) .sel { fill: var(--on-dark); }
  .rim { fill: none; stroke-width: 15; filter: blur(5px); opacity: .8; pointer-events: none; }
  .on .rim { opacity: 1; }
  .wedge.on .edge { stroke: var(--focus); stroke-width: 3; }
  .edge { fill: none; stroke: var(--edge); stroke-width: 1.2; pointer-events: none; }
  text { fill: var(--ink); font-weight: 560; text-anchor: middle; }
  .icon { color: var(--ink); transform-box: fill-box; transform-origin: center; transition: transform .28s cubic-bezier(.2,.75,.2,1); }
  .on .icon { transform: scale(1.1); }
  .badge circle { fill: #262d31; stroke: #ffffff59; }
  .badge { color: #fff; }

  .pin .card { fill: var(--chip); fill-opacity: 1; filter: none; }
  .pin .sel { fill: color-mix(in srgb, var(--focus) 24%, var(--chip)); }
  .pin .icon { color: var(--quiet); }
  .pin.on .icon { color: var(--ink); }
  .pin .edge { stroke: var(--chip-line); }
  .plus { cursor: pointer; color: var(--quiet); }
  .plus .dash { fill: transparent; stroke: currentColor; stroke-dasharray: 3 3; }
  .plus.on { color: var(--focus); }

  .hub-light { fill: none; stroke: var(--ring); pointer-events: none; transition: stroke .3s; }
  .halo { stroke-width: 26; opacity: calc(var(--intensity, .65) * (.3 + var(--energy, .55) * .34)); filter: blur(13px); }
  .shoulder { stroke-width: 9; opacity: calc(var(--intensity, .65) * (.61 + var(--energy, .55) * .38)); filter: blur(4px); }
  .core { stroke-width: 2.4; }
  .sheen { stroke: #fff; stroke-width: 2.4; stroke-dasharray: 14 86; opacity: .75; }

  .hub { position: absolute; transform: translate(-50%, -50%); aspect-ratio: 1; border-radius: 50%; pointer-events: none;
    display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; overflow: hidden;
    background: var(--well); color: var(--ink); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); }
  .hub > * { max-width: 86%; overflow: hidden; }
  .where, .state { color: var(--quiet); font-size: max(13px, 13 * var(--u)); line-height: 1.35; font-weight: 500; white-space: nowrap; text-overflow: ellipsis; }
  .title { font-size: max(13.5px, 18 * var(--u)); line-height: 1.2; font-weight: 660; letter-spacing: -.015em; overflow-wrap: anywhere;
    display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; margin: .1em 0 .14em; }
  .small .where, .small .state { display: none; }
  .small .title { max-width: 90%; }

  .field { position: absolute; left: var(--hub-x); top: 1.5%; transform: translateX(-50%); z-index: 2; display: none; align-items: center; gap: 9px;
    max-width: 92cqw; padding: 10px 17px 10px 14px; border: 1px solid var(--chip-line); border-radius: 999px;
    background: var(--chip); color: var(--ink); box-shadow: 0 10px 30px var(--shade); cursor: text; }
  :host([search]) .field { display: flex; }
  .field:focus-within { outline: 3px solid var(--focus); outline-offset: 3px; }
  .field svg { flex: none; }
  input { width: 22ch; min-width: 0; padding: 0; border: 0; outline: 0; background: none; color: inherit; font-family: inherit; font-size: 16px; font-weight: 560; line-height: 1.3; }
  input::placeholder { color: var(--quiet); opacity: 1; }
  @media (prefers-contrast: more), (prefers-reduced-transparency: reduce) {
    :host { --body: 1; --edge: #0b1113b3; --well: #fff; --chip: #fff; --quiet: #222b2f; }
    :host([appearance="dark"]) { --edge: #ffffffb3; --well: #000; --chip: #0b0f11; --quiet: #e6edf0; }
    .lights, .halo, .shoulder { display: none; }
    .hub { -webkit-backdrop-filter: none; backdrop-filter: none; }
  }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
</style>
<div class="stage">
  <div class="lights" aria-hidden="true"></div>
  <div class="list" role="listbox" tabindex="0">
    <svg role="none">
      <defs><path id="contour" pathLength="100"/></defs>
      <g class="cards" role="none"></g>
      <g aria-hidden="true"><use class="hub-light halo" href="#contour"/><use class="hub-light shoulder" href="#contour"/><use class="hub-light core" href="#contour"/><use class="hub-light sheen" href="#contour"/></g>
    </svg>
  </div>
  <div class="hub" aria-hidden="true"><span class="where"></span><span class="title"></span><span class="state"></span></div>
  <label class="field"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="6.7" cy="6.7" r="4.6"/><path d="M10.2 10.2l4 4"/></svg><input class="qinput" type="text" aria-label="Search the example spiral" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search windows and tabs"></label>
</div>`;

  class VortexSpiral extends HTMLElement {
    constructor() {
      super();
      const shadow = this.attachShadow({ mode: 'open', delegatesFocus: true });
      shadow.innerHTML = TEMPLATE;
      const $ = (selector) => shadow.querySelector(selector);
      this._stage = $('.stage');
      this._lights = $('.lights');
      this._list = $('.list');
      this._svg = $('.list > svg');
      this._cards = $('.cards');
      this._contour = $('#contour');
      this._sheen = $('.sheen');
      this._hub = $('.hub');
      this._input = $('.qinput');
      this._items = [];
      this._pins = [];
      this._options = [];
      this._active = -1;
      this._query = '';
      this._label = LABEL;
      this._reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
      this._listen();
      this._drawHub(GLASS.resting);
    }

    connectedCallback() {
      this._resize = new ResizeObserver(() => this._measure());
      this._resize.observe(this._stage);
      this._onVisibility = () => this._breathe();
      document.addEventListener('visibilitychange', this._onVisibility);
      this._reducedQuery.addEventListener('change', this._onVisibility);
      this._seen = new IntersectionObserver((entries) => {
        this._onScreen = entries.at(-1).isIntersecting;
        this._breathe();
      });
      this._seen.observe(this);
    }

    disconnectedCallback() {
      this._resize.disconnect();
      this._seen.disconnect();
      document.removeEventListener('visibilitychange', this._onVisibility);
      this._reducedQuery.removeEventListener('change', this._onVisibility);
      this._breathe();
    }

    // --- what the page calls -------------------------------------------------------------------

    /**
     * Show these windows. `frame` is how many seats to leave room for. Without it the last frame is
     * kept, so the hub stays where it is while a search narrows the cards around it.
     */
    setExample(items, { selected = 1, pins = [], plus = false, query = '', search = false, animate = false, frame = 0 } = {}) {
      const key = JSON.stringify([items.map((item) => item.id), pins.map((pin) => pin.id), plus, frame]);
      const same = key === this._key;
      this._key = key;
      this._items = items;
      this._pins = pins.slice(0, MAX_PINS);
      this._plus = plus && this._pins.length < MAX_PINS;
      this._frameSeats = Math.max(items.length, frame || this._frameSeats || 0);
      this.setQuery(query, search);
      this._list.setAttribute('aria-label', this.hasAttribute('searchable') ? 'Example windows. Type to search.' : 'Example windows');
      if (same) {
        items.forEach((item, index) => this._options[index].setAttribute('aria-label', nameOf(item)));
        this._active = -1;
      } else {
        this._build();
        if (animate) this._arrive(14, 300, -7);
      }
      if (!this._options.length) {
        this.style.setProperty('--glow', '#dbe8fa');
        this._list.removeAttribute('aria-activedescendant');
        const [where, title, state] = this._hub.children;
        where.hidden = state.hidden = true;
        title.textContent = query.trim().toLowerCase() === 'app:' ? 'Type an app name' : 'No matches';
        return;
      }
      this.select(Math.min(selected, this._options.length - 1), false);
    }

    setAppearance(appearance) { this.setAttribute('appearance', appearance === 'dark' ? 'dark' : 'light'); }

    setAmbientPaused(paused) { this._paused = paused; this._breathe(); }

    setQuery(query, visible) {
      this._query = query;
      this.toggleAttribute('search', visible || Boolean(query));
      if (this._input.value !== query) this._input.value = query;
      this._input.style.width = `${Math.max(query ? 5 : 22, query.length + 1)}ch`;
    }

    focusSearch() {
      this.setQuery(this._query, true);
      this._input.focus({ preventScroll: true });
    }

    /** Point at a card. Pins follow the windows in the same order, and the plus comes last. */
    select(index, announce = true) {
      if (index < 0 || index >= this._options.length || index === this._active) return;
      this._active = index;
      this._options.forEach((option, i) => {
        option.classList.toggle('on', i === index);
        this._lights.children[i]?.classList.toggle('on', i === index);
        option.setAttribute('aria-selected', String(i === index));
      });
      this._list.setAttribute('aria-activedescendant', `o${index}`);
      const chosen = this._chosen();
      const [where, title, state] = this._hub.children;
      where.textContent = chosen.pin ? chosen.item.kind : chosen.plus ? '' : chosen.item.where || '';
      title.textContent = chosen.plus ? 'Add a pin' : chosen.item.title;
      state.textContent = chosen.pin || chosen.plus ? '' : chosen.item.state || '';
      where.hidden = !where.textContent;
      state.hidden = !state.textContent;
      this.style.setProperty('--glow', chosen.pin || chosen.plus ? '#cfe9ee' : GLASS.aurora(chosen.item.src).ring);
      if (announce) this._send('vortex-select', chosen);
    }

    /** Let go: open whatever is being pointed at. */
    activate() { if (this._active >= 0) this._send('vortex-open', this._chosen()); }

    get activeIndex() { return this._active; }

    /** Where a card's icon is on screen, so a drawn pointer can travel to it. */
    targetPoint(index) {
      const box = this._options[index]?.querySelector('.icon')?.getBoundingClientRect();
      return box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : null;
    }

    hubPoint() {
      const box = this._hub.getBoundingClientRect();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    }

    /** Open around the pointer, card by card. */
    playEntrance() {
      this._stage.getAnimations().forEach((animation) => animation.cancel());
      this._stage.style.visibility = '';
      this.inert = false;
      this._arrive(26, 460, -26);
    }

    /** Close, and stay closed until playEntrance. */
    dismiss(animate = true) {
      const hide = () => { this._stage.style.visibility = 'hidden'; };
      this.inert = true;
      if (!animate || this._reducedQuery.matches) { hide(); return; }
      this._stage.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }],
        { duration: 190, easing: 'ease-in', fill: 'forwards' }).finished.then(hide, () => {});
    }

    // --- drawing -------------------------------------------------------------------------------

    _chosen() {
      const index = this._active;
      const pin = index - this._items.length;
      if (pin < 0) return { item: this._items[index], index };
      return pin < this._pins.length ? { item: this._pins[pin], pin: true, index } : { item: null, plus: true, index };
    }

    _build() {
      const frame = frameOf(this._frameSeats, this.hasAttribute('searchable'));
      this._svg.setAttribute('viewBox', [frame.x, frame.y, frame.width, frame.height].map(n3).join(' '));
      this._stage.style.setProperty('--w', n3(frame.width));
      this._stage.style.setProperty('--h', n3(frame.height));
      this._stage.style.setProperty('--hub-x', `${n3(-frame.x / frame.width * 100)}%`);
      this._hub.style.left = `${n3(-frame.x / frame.width * 100)}%`;
      this._hub.style.top = `${n3(-frame.y / frame.height * 100)}%`;
      this._hub.style.width = `${n3((HUB - 5) * 2 / frame.width * 100)}%`;
      this._frame = frame;
      this._measure(false);
      this._lights.replaceChildren(...this._items.map((item, i) => this._light(item, i)));
      this._cards.innerHTML = this._items.map((item, index) => this._window(item, index)).join('')
        + this._pins.map((pin, index) => this._pin(pin, index)).join('')
        + (this._plus ? this._plusMark() : '');
      this._options = [...this._cards.querySelectorAll('[role="option"]')];
      this._active = -1;
    }

    // Labels are drawn in the app's units and the drawing is scaled to its box, so on a small
    // screen they are given more units: at least 13 pixels, whatever the scale.
    _measure(rebuild = true) {
      const width = this._stage.clientWidth;
      if (!width || !this._frame) return;
      const scale = width / this._frame.width;
      this._stage.style.setProperty('--u', `${n3(scale)}px`);
      this._stage.classList.toggle('small', scale < 0.74);
      const label = Math.min(24, Math.max(LABEL, 13 / scale));
      if (Math.abs(label - (this._label || 0)) < 0.4) return;
      this._label = label;
      if (!rebuild) return;
      const active = this._active;
      this._build();
      this.select(active, false);
    }

    // Match AdaptiveField. Every window contributes a steady light. Only the
    // selected icon shows its secondary colors, crossfading as the pointer moves.
    _light(item, index) {
      const { cx, cy } = seat(index);
      const { colors, strength } = GLASS.aurora(item.src);
      const spot = (color, opacity, radius, x = 50, y = 50) => {
        const tint = a => `color-mix(in srgb, ${color} ${n3(100 * opacity * strength * a)}%, transparent)`;
        return `radial-gradient(${radius}% ${radius}% at ${x}% ${y}%, ${tint(1)}, ${tint(.76)} 33%, ${tint(.22)} 70%, transparent)`;
      };
      const focus = colors.slice(1).map((color, i) => {
        const [x, y] = at(19, i * TAU / 3 - Math.PI / 2);
        return spot(color, .55, 28, 50 + x, 50 + y);
      });
      focus.push(spot(colors[0], .79, 50));
      const light = document.createElement('div');
      light.className = 'light';
      light.style.left = `${(cx - this._frame.x) / this._frame.width * 100}%`;
      light.style.top = `${(cy - this._frame.y) / this._frame.height * 100}%`;
      light.style.background = spot(colors[0], Math.min(.67, 1.22 / Math.sqrt(this._items.length)), 50);
      light.style.setProperty('--focus-light', focus.join(','));
      return light;
    }

    _window(item, index) {
      const s = seat(index);
      const colour = GLASS.palette(item.fill);
      const shape = sector(s.inner, s.outer, s.start, s.end, CORNER);
      // Keep short app names whole on phones when a small adjustment is enough.
      const ratio = LABEL_WIDTH / widthOf(item.label, this._label);
      const size = ratio < 1 && ratio >= .84 && !item.label.includes(' ')
        ? Math.floor(this._label * ratio * 10) / 10 : this._label;
      const lines = labelLines(item.label, size);
      const icon = lines.length > 1 && size > 17 ? 40 : 52;
      const height = icon + 5 + lines.length * size * 1.14;
      const top = s.cy - height / 2;
      const text = lines.map((line, i) =>
        `<text x="${n3(s.cx)}" y="${n3(top + icon + 5 + size * (0.86 + i * 1.14))}" font-size="${n3(size)}">${escape(line)}</text>`).join('');
      return `<g class="wedge" id="o${index}" role="option" data-i="${index}" aria-label="${escape(nameOf(item))}" aria-selected="false"
        style="--light:${colour.light};--on-light:${colour.selectedLight};--dark:${colour.dark};--on-dark:${colour.selectedDark}">
        <clipPath id="c${index}"><path d="${shape}"/></clipPath>
        <radialGradient id="g${index}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${n3(s.outer)}">
          <stop offset="${n3(s.inner / s.outer)}" stop-color="${colour.rim}"/><stop offset="${n3((s.inner + 34) / s.outer)}" stop-color="${colour.rim}" stop-opacity=".42"/><stop offset="1" stop-color="${colour.rim}" stop-opacity=".3"/>
        </radialGradient>
        <path class="card" d="${shape}"/><path class="sel" d="${shape}"/>
        <g clip-path="url(#c${index})"><path class="rim" d="${shape}" stroke="url(#g${index})"/></g>
        <path class="edge" d="${shape}"/>
        <g class="icon">${this._icon(item, s.cx - icon / 2, top, icon, index)}</g>${text}</g>`;
    }

    _icon(item, x, y, side) {
      const image = (href, ix, iy, size) => `<image href="${escape(href)}" x="${n3(ix)}" y="${n3(iy)}" width="${n3(size)}" height="${n3(size)}"/>`;
      if (item.glyph) return glyph(item.glyph, x + side * 0.06, y + side * 0.06, side * 0.88);
      // A browser window wears the icon of the site open in it, with the browser in front.
      if (item.site) return image(item.site, x + side * 0.36, y - side * 0.02, side * 0.68) + image(item.src, x - side * 0.04, y + side * 0.32, side * 0.7);
      const mark = BADGES[item.badge]
        ? `<g class="badge" transform="translate(${n3(x + side - 1)} ${n3(y + side - 5)})"><circle r="9.5"/>${BADGES[item.badge]}</g>` : '';
      return image(item.src, x, y, side) + mark;
    }

    _pin(pin, index) {
      const s = seat(SEATS - 1 - index);
      const outer = s.inner - 8;
      const [x, y] = at((FIRST_RING + outer) / 2, s.mid);
      const shape = sector(FIRST_RING, outer, s.start, s.end, 9);
      const size = Math.max(13, this._label * 0.87);
      const name = outer - FIRST_RING > 70 && this._label < 17;
      const icon = 34;
      const top = name ? y - (icon + size + 2) / 2 : y - icon / 2;
      const art = pin.glyph ? glyph(pin.glyph, x - icon / 2, top, icon)
        : pin.src ? `<image href="${escape(pin.src)}" x="${n3(x - icon / 2)}" y="${n3(top)}" width="${icon}" height="${icon}"/>`
          : `<text x="${n3(x)}" y="${n3(top + 25)}" font-size="22">${escape(pin.keys)}</text>`;
      return `<g class="wedge pin" id="o${this._items.length + index}" role="option" data-i="${this._items.length + index}" aria-label="${escape(`${pin.kind}: ${pin.title}`)}" aria-selected="false">
        <path class="card" d="${shape}"/><path class="sel" d="${shape}"/><path class="edge" d="${shape}"/>
        <g class="icon">${art}</g>${name ? `<text x="${n3(x)}" y="${n3(top + icon + size)}" font-size="${n3(size)}">${escape(shorten(pin.label, size))}</text>` : ''}</g>`;
    }

    _plusMark() {
      const s = seat(SEATS - 1 - this._pins.length);
      const [x, y] = at((FIRST_RING + s.inner - 8) / 2, s.mid);
      const index = this._items.length + this._pins.length;
      return `<g class="plus" id="o${index}" role="option" data-i="${index}" aria-label="Add a pin" aria-selected="false">
        <circle cx="${n3(x)}" cy="${n3(y)}" r="34" fill="transparent"/><circle class="dash" cx="${n3(x)}" cy="${n3(y)}" r="16"/>
        <path class="icon" d="M${n3(x - 6)} ${n3(y)}h12M${n3(x)} ${n3(y - 6)}v12" stroke="currentColor" stroke-width="1.6"/></g>`;
    }

    _arrive(stagger, duration, turn) {
      if (this._reducedQuery.matches) return;
      this._options.forEach((option, index) => option.animate(
        [{ opacity: 0, transform: `rotate(${turn}deg)` }, { opacity: 1, transform: 'none' }],
        { duration, delay: index * stagger, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' }));
      if (turn < -20) this._hub.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
    }

    // The light around the hub, at the app's own pace, and only while somebody can see it.
    _breathe() {
      cancelAnimationFrame(this._raf);
      const running = this.hasAttribute('glass') && GLASS.shouldAnimate({ connected: this.isConnected,
        visible: this._onScreen, hidden: document.hidden, reduced: this._reducedQuery.matches, paused: this._paused });
      this.dataset.motion = running ? 'running' : 'still';
      if (!running) { this._drawHub(GLASS.resting); return; }
      let last = 0;
      const frame = (now) => {
        if (now - last >= GLASS.frameInterval) { last = now; this._drawHub(GLASS.sample(now / 1000)); }
        this._raf = requestAnimationFrame(frame);
      };
      this._raf = requestAnimationFrame(frame);
    }

    _drawHub(motion) {
      this._contour.setAttribute('d', GLASS.contour(HUB, motion));
      this._stage.style.setProperty('--energy', motion.energy.toFixed(3));
      this._sheen.setAttribute('stroke-dashoffset', n3(-motion.phase / TAU * 100));
    }

    // --- input ---------------------------------------------------------------------------------

    _send(name, detail) { this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true })); }
    _touched(kind) { this._send('vortex-interaction', { kind }); }
    _search(query) { this._send('vortex-query', query); }

    _listen() {
      const optionAt = (event) => {
        const option = event.target.closest?.('[role="option"]');
        return option ? Number(option.dataset.i) : -1;
      };
      this._cards.addEventListener('pointerover', (event) => {
        const index = optionAt(event);
        if (index < 0) return;
        this._touched('hover');
        this.select(index);
      });
      this._cards.addEventListener('click', (event) => {
        const index = optionAt(event);
        if (index < 0) return;
        this._touched('click');
        this.select(index);
        this.activate();
      });
      this._input.addEventListener('input', () => { this._touched('typing'); this._search(this._input.value); });
      this._list.addEventListener('focus', () => this._touched('focus'));

      this.shadowRoot.addEventListener('keydown', (event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.key === 'Tab') return;
        const typing = event.target === this._input;
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        const searchable = this.hasAttribute('searchable');
        if (step && this._options.length && !(typing && /Left|Right/.test(event.key))) {
          this.select((this._active + step + this._options.length) % this._options.length);
        } else if (event.key === 'Home' && !typing) this.select(0);
        else if (event.key === 'End' && !typing) this.select(this._options.length - 1);
        else if (event.key === 'Enter' || (event.key === ' ' && !typing)) this.activate();
        else if (event.key === 'Escape' && searchable && this.hasAttribute('search')) {
          if (typing) this._list.focus({ preventScroll: true });
          this._search('');
        } else if (!typing && searchable && event.key.length === 1) {
          this._search(this._query + event.key);
          this.focusSearch();
        } else return;
        event.preventDefault();
        this._touched('keyboard');
      });
    }
  }

  function nameOf(item) {
    if (item.action) return `${item.label}: ${item.title}`;
    return [item.title, item.label === item.title ? '' : item.label, item.where, item.state].filter(Boolean).join(', ');
  }
  function glyph(name, x, y, side) {
    return `<svg x="${n3(x)}" y="${n3(y)}" width="${n3(side)}" height="${n3(side)}" viewBox="0 0 64 64">${GLYPHS[name]}</svg>`;
  }

  if (!customElements.get('vortex-spiral')) customElements.define('vortex-spiral', VortexSpiral);
})();
