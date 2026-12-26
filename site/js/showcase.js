/* The examples on the home page. Every window, tab and app here is made up, and nothing a visitor
   does leaves the page: a choice changes the drawing and the caption, and that is all. */
(function () {
  'use strict';
  const root = document.querySelector('.home main');
  if (!root) return;
  const $ = (selector) => root.querySelector(selector);
  const all = (selector) => [...root.querySelectorAll(selector)];

  // Most recent first, as the app orders them. `text` is what the window says when it comes forward.
  const WINDOWS = [
    { id: 'slack', src: '/img/icons/slack.png', label: 'Slack', title: '#launch', where: 'Slack', state: 'Current window', fill: '#f4e9ee', text: 'The build is up. Can you check the brief before four?' },
    { id: 'brief', src: '/img/icons/chrome.png', site: '/img/icons/notion.png', label: 'Release brief', title: 'Release brief', where: 'notion.so', state: 'Previous window', fill: '#f4ece1', text: 'Ship on Friday. The checklist is on the second page.' },
    { id: 'figma', src: '/img/icons/figma.png', label: 'Figma', title: 'Onboarding v3', where: 'Figma', fill: '#e6f1f0', text: 'Frame 12, mobile checkout.' },
    { id: 'safari', src: '/img/icons/safari.png', label: 'Safari', title: 'Why nearby targets are quick to hit', where: 'Safari', fill: '#e7edf7', text: 'Distance and size, and what they do to your aim.' },
    { id: 'notes', src: '/img/icons/notes.png', label: 'Notes', title: 'Interview notes', where: 'Notes', state: 'Another desktop', fill: '#f3f0df', text: 'Forgets which desktop a window is on.' },
    { id: 'issue', src: '/img/icons/chrome.png', site: '/img/icons/linear.png', label: 'NS-214', title: 'NS-214 Remember the last filter', where: 'linear.app', fill: '#eae9f6', text: 'In review. Two comments.' },
    { id: 'cursor', src: '/img/icons/cursor.png', label: 'Cursor', title: 'Checkout.swift', where: 'Cursor', fill: '#eef0e6', text: 'Three files changed.' },
    { id: 'finder', src: '/img/icons/finder.png', label: 'Finder', title: 'Downloads', where: 'Finder', fill: '#e4eff6', text: 'Release brief.pdf, screenshots, export.' },
    { id: 'music', src: '/img/icons/music.png', label: 'Music', title: 'Focus', where: 'Music', state: 'Playing', badge: 'audio', fill: '#f6e8eb', text: 'Playing now.' },
    { id: 'terminal', src: '/img/icons/terminal.png', label: 'Terminal', title: 'swift test', where: 'Terminal', state: 'Minimised', badge: 'minimised', fill: '#ebebf4', text: 'All tests passed.' }
  ];
  // Open, but inside a window: only a search brings them out.
  const TABS = [
    { id: 'usage', src: '/img/icons/chrome.png', site: '/img/icons/snowflake.png', label: 'Usage', title: 'Usage', where: 'snowflake.com', path: '/worksheets/usage', state: 'Browser tab', fill: '#e2f1f7', text: 'Checkout latency, last 24 hours.' },
    { id: 'credits', src: '/img/icons/chrome.png', site: '/img/icons/snowflake.png', label: 'Credits by team', title: 'Credits by team', where: 'snowflake.com', path: '/worksheets/credits', state: 'Browser tab', fill: '#e2f1f7', text: 'This month, by warehouse.' },
    { id: 'plan', src: '/img/icons/safari.png', site: '/img/icons/notion.png', label: 'Northstar plan', title: 'Northstar plan', where: 'notion.so', path: '/plan', state: 'Browser tab', fill: '#f0eee9', text: 'Three milestones, two owners.' },
    { id: 'board', src: '/img/icons/chrome.png', site: '/img/icons/figma.png', label: 'Welcome screens', title: 'Welcome screens', where: 'figma.com', path: '/northstar/welcome', state: 'Browser tab', fill: '#e6f1f0', text: 'Four frames.' },
    { id: 'chat', src: '/img/icons/chrome.png', site: '/img/icons/claude.png', label: 'Refactor plan', title: 'Refactor plan', where: 'claude.ai', path: '/chat', state: 'Browser tab', fill: '#f6eae3', text: 'Split the controller in two.' }
  ];
  const APPS = [
    { id: 'app-linear', src: '/img/icons/linear.png', label: 'Linear', title: 'Linear', where: 'Installed app', fill: '#eae9f6', text: 'Opened from the switcher.' },
    { id: 'app-chatgpt', src: '/img/icons/chatgpt.png', label: 'ChatGPT', title: 'ChatGPT', where: 'Installed app', fill: '#eeeeec', text: 'Opened from the switcher.' }
  ];
  const PINS = [
    { id: 'pin-link', kind: 'Pinned link', title: 'linear.app', label: 'linear.app', glyph: 'link' },
    { id: 'pin-app', kind: 'Pinned app', title: 'Claude', label: 'Claude', src: '/img/icons/claude.png' },
    { id: 'pin-keys', kind: 'Pinned shortcut', title: 'Lock the screen', label: 'Lock', keys: '⌃⌘Q' }
  ];
  const ACTIONS = [
    { id: 'web', label: 'Search the web', glyph: 'search', text: 'Your browser opens the results.' },
    { id: 'first', label: 'Open first result', glyph: 'open', text: 'Your browser opens the first result.' },
    { id: 'chatgpt', label: 'Prompt on ChatGPT', glyph: 'ask', text: 'Your browser opens ChatGPT with the question.' },
    { id: 'claude', label: 'Prompt on Claude', glyph: 'ask', text: 'Your browser opens Claude with the question.' },
    { id: 'grok', label: 'Prompt on Grok', glyph: 'ask', text: 'Your browser opens Grok with the question.' }
  ];

  const narrow = matchMedia('(max-width: 620px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Seven cards keep their labels readable on a phone. Ten show the spiral's second turn.
  const onDesk = () => WINDOWS.slice(0, narrow.matches ? 7 : 10);

  function results(query) {
    const fold = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const prefix = query.slice(0, 4).toLowerCase();
    const pools = new Map([
      ['win:', WINDOWS], ['tab:', TABS], ['app:', APPS],
      ['min:', WINDOWS.filter((item) => item.badge === 'minimised')],
    ]);
    const pool = pools.get(prefix);
    const term = fold(pool ? query.slice(4) : query).trim();
    const words = term.split(/\s+/);
    const matches = (items) => items.map((item) => {
      const app = item.src.split('/').pop().split('.')[0];
      const fields = [item.title, item.label, app, item.where, item.path || ''].map(fold);
      const contains = (word) => fields.some((field) => field.includes(word));
      return { item, rank: contains(term) ? 2 : words.every(contains) ? 1 : 0 };
    }).filter(({ rank }) => rank).sort((a, b) => b.rank - a.rank).map(({ item }) => item);
    if (pool) return prefix === 'app:' && !term ? [] : matches(pool).slice(0, onDesk().length);
    let found = matches([...WINDOWS, ...TABS]);
    if (!found.length) found = matches(APPS);
    const room = onDesk().length - ACTIONS.length;
    return [...found.slice(0, room), ...ACTIONS.map((action) => ({ ...action, action: true, title: query.trim(), fill: '#f8fafa' }))];
  }

  /** Fill a widget for a query, or with every window when there is none. */
  function fill(widget, query, options = {}) {
    const items = query.trim() ? results(query) : onDesk();
    widget.setExample(items, { selected: query.trim() ? 0 : 1, query, animate: true, frame: onDesk().length, ...options });
    return items;
  }

  // --- appearance ------------------------------------------------------------------------------

  // The examples start in the page's theme and can then differ from it, which is what the setting
  // in the app does: dark glass on a light Mac, or the other way round.
  function setAppearance(appearance) {
    all('vortex-spiral').forEach((widget) => widget.setAppearance(appearance));
    all('[data-appearance-choice]').forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.appearanceChoice === appearance)));
  }
  all('[data-appearance-choice]').forEach((button) =>
    button.addEventListener('click', () => setAppearance(button.dataset.appearanceChoice)));
  document.addEventListener('vf-theme', (event) => setAppearance(event.detail.theme));

  // Keep the same eight windows in the same seats as the opening shot.
  const aurora = $('#aurora-spiral');
  const examples = [WINDOWS[0], WINDOWS[7], WINDOWS[4], WINDOWS[8],
    { ...WINDOWS[1], label: 'Chrome' },
    { id: 'messages', label: 'Messages', title: 'Priya', src: '/img/icons/messages.png', fill: '#e6f4e8' },
    WINDOWS[9],
    { id: 'mail', label: 'Mail', title: 'Inbox', src: '/img/icons/mail.png', fill: '#e5eff9' }];
  aurora.setExample(examples, { selected: 0 });
  const choices = all('[data-aurora]');
  const intensity = $('#glow-level');
  const minimal = matchMedia('(prefers-contrast: more), (prefers-reduced-transparency: reduce)');
  function updateIntensity() {
    intensity.disabled = minimal.matches;
    $('#glow-access').hidden = !minimal.matches;
    const value = minimal.matches ? 0 : intensity.valueAsNumber;
    $('#glow-value').value = value + '%';
    intensity.setAttribute('aria-valuetext', value + '%');
    aurora.style.setProperty('--intensity', value / 100);
  }
  intensity.addEventListener('input', updateIntensity);
  minimal.addEventListener('change', updateIntensity);
  updateIntensity();
  // A single silent pass previews the change. Any interaction takes priority.
  let previewTimer;
  let previewStep = 0;
  const preview = new IntersectionObserver(([entry]) => {
    clearTimeout(previewTimer);
    if (entry.intersectionRatio < .65 || reduced.matches || minimal.matches) return;
    function advance() {
      if (document.hidden || reduced.matches || minimal.matches) return;
      previewStep += 1;
      aurora.select(previewStep, false);
      markChoice(previewStep);
      if (previewStep < choices.length - 1) previewTimer = setTimeout(advance, 1250);
      else preview.disconnect();
    }
    previewTimer = setTimeout(advance, 1250);
  }, { threshold: .65 });
  const stopPreview = () => {
    clearTimeout(previewTimer);
    preview.disconnect();
  };
  preview.observe(aurora);
  aurora.addEventListener('vortex-interaction', stopPreview);
  $('#aurora').addEventListener('focusin', stopPreview);
  $('#aurora').addEventListener('pointerdown', stopPreview);
  function markChoice(index) {
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  const names = ['pink and gold', 'blue', 'gold', 'coral', 'gold, red, green and blue', 'green', 'silver blue', 'blue'];
  aurora.addEventListener('vortex-select', ({ detail: { index, item } }) => {
    markChoice(index);
    $('#glow-status').textContent = minimal.matches || !intensity.valueAsNumber
      ? item.label : `${item.label}, ${names[index]} glow`;
  });
  choices.forEach(button => {
    const choose = () => { stopPreview(); aurora.select(Number(button.dataset.aurora)); };
    button.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') choose(); });
    button.addEventListener('click', choose);
  });

  // --- the story in the hero ---------------------------------------------------------------------

  const stage = $('#story-stage');
  const spiral = $('#hero-spiral');
  const front = $('#story-receipt');
  const pointer = $('#story-pointer');
  const trigger = $('#story-trigger');
  const play = $('#story-play');
  let loops = 0;
  let run = null;
  let resumable = false;
  let onScreen = false;
  let reopen = 0;

  function caption(text, hint) {
    $('#story-caption').textContent = text;
    if (hint != null) $('#story-instruction').textContent = hint;
  }
  function chapter(name) {
    all('[data-chapter]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.chapter === name)));
  }
  function bringForward(item) {
    $('#receipt-icon').src = item.site || item.src || '/img/icons/chrome.png';
    $('#receipt-title').textContent = item.action ? item.label : item.title;
    $('#receipt-text').textContent = item.text;
    front.hidden = false;
    if (!reduced.matches) front.animate([{ transform: 'scale(.975)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.75,.2,1)' });
  }
  const setOpen = (open) => { stage.dataset.open = String(open); };

  function place(point, duration = 0) {
    const box = stage.getBoundingClientRect();
    pointer.style.transitionDuration = `${duration}ms`;
    pointer.style.transform = `translate(${point.x - box.x}px, ${point.y - box.y}px)`;
  }
  function showPointer(visible) { pointer.classList.toggle('is-visible', visible); }
  function press() {
    pointer.classList.remove('is-pressing');
    void pointer.offsetWidth;
    pointer.classList.add('is-pressing');
  }

  function closedScene(mode) {
    spiral.dismiss(false);
    setOpen(false);
    trigger.dataset.mode = mode;
    trigger.classList.remove('is-pressed');
    trigger.hidden = false;
    place(spiral.hubPoint());
    showPointer(true);
    caption(mode === 'mouse' ? 'Press a mouse button.' : 'Or press a shortcut.', 'Any extra button works. So does the wheel.');
  }
  function openScene() {
    trigger.hidden = true;
    fill(spiral, '', { animate: false });
    setOpen(true);
    spiral.playEntrance();
    chapter('windows');
    caption('Try the switcher', 'Pick a card or try Search.');
  }
  function letGo(item, words) {
    press();
    spiral.dismiss();
    setOpen(false);
    showPointer(false);
    bringForward(item);
    caption(words, item.action ? '' : item.where === item.title ? '' : `${item.title}, ${item.where}`);
  }

  async function story(wait) {
    for (;;) {
      bringForward(WINDOWS[0]);
      closedScene(loops % 2 ? 'keys' : 'mouse');
      await wait(1100);
      trigger.classList.add('is-pressed');
      press();
      await wait(420);
      openScene();
      await wait(800);
      caption('Adaptive Aurora', 'The glow follows each app icon.');
      for (const index of [0, 3, 4]) {
        place(spiral.targetPoint(index), 480);
        await wait(400);
        spiral.select(index, false);
        await wait(880);
      }
      const goal = loops % 2 ? 2 : 1;
      place(spiral.targetPoint(goal), 620);
      await wait(520);
      spiral.select(goal, false);
      caption('Point at the one you want.', 'The name is in the middle.');
      await wait(1500);
      letGo(onDesk()[goal], 'Let go, and it comes forward.');
      await wait(2500);

      openScene();
      await wait(1000);
      chapter('search');
      caption('Or type a few letters.', 'Open browser tabs count too.');
      const word = 'snowfl';
      for (let end = 1; end <= word.length; end += 1) {
        fill(spiral, word.slice(0, end), { animate: end < 3 });
        await wait(150);
      }
      await wait(1700);
      letGo(results(word)[0], 'The tab, not just the browser.');
      await wait(2700);
      loops += 1;
    }
  }

  function start() {
    if (run || reduced.matches) return;
    clearTimeout(reopen);
    resumable = true;
    const controller = new AbortController();
    run = controller;
    const wait = (ms) => new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, ms);
      controller.signal.addEventListener('abort', () => { clearTimeout(timer); reject(controller.signal.reason); }, { once: true });
    });
    play.textContent = 'Pause';
    stage.dataset.playing = 'true';
    story(wait).catch((error) => { if (error !== controller.signal.reason) throw error; });
  }

  // Stopping always leaves the spiral open and usable, whatever the story was in the middle of.
  function pause(reason) {
    clearTimeout(reopen);
    if (reason !== 'offscreen') resumable = false;
    if (!run) return;
    run.abort(new Error(reason));
    run = null;
    play.textContent = 'Play';
    stage.dataset.playing = 'false';
    trigger.hidden = true;
    showPointer(false);
    settle();
  }
  function settle() {
    fill(spiral, '', { animate: false });
    setOpen(true);
    spiral.playEntrance();
    chapter('windows');
    caption('Try the switcher', 'Pick a card or try Search.');
  }

  play.addEventListener('click', () => { if (run) pause('button'); else start(); });
  all('[data-chapter]').forEach((button) => button.addEventListener('click', () => {
    pause('manual');
    if (stage.dataset.open !== 'true') settle();
    fill(spiral, '', { search: button.dataset.chapter === 'search' });
    chapter(button.dataset.chapter);
    if (button.dataset.chapter === 'search') {
      caption('Type a few letters.', 'Try snowfl, or a question.');
      spiral.focusSearch();
    } else caption('Try the switcher', 'Pick a card or try Search.');
  }));

  // Passing over the example is not a decision, so the story carries on. A click, a key or focus is.
  spiral.addEventListener('vortex-interaction', (event) => {
    if (run && event.detail.kind !== 'hover') pause('manual');
  });
  spiral.addEventListener('vortex-query', (event) => {
    pause('manual');
    const items = fill(spiral, event.detail, { search: true });
    chapter('search');
    const matches = items.filter((item) => !item.action).length;
    caption(!event.detail.trim() ? 'Type a few letters.' : matches ? 'Choose a result.' : items.length ? 'Try a web result.' : 'No matches. Try another filter.', '');
  });
  spiral.addEventListener('vortex-select', (event) => {
    if (run || !event.detail.item) return;
    const { item } = event.detail;
    caption(item.action ? item.label : item.title, item.action ? item.title : [item.where, item.state].filter(Boolean).join(', '));
  });
  spiral.addEventListener('vortex-open', (event) => {
    pause('manual');
    const { item } = event.detail;
    letGo(item, item.action ? `${item.label}.` : 'There it is.');
    $('#story-status').textContent = item.action ? `${item.label}. This is only an example.` : `${item.title} came forward. The example opens again in a moment.`;
    const held = spiral.shadowRoot.activeElement;
    reopen = setTimeout(() => { settle(); if (held) spiral.focus({ preventScroll: true }); }, 1900);
  });

  new IntersectionObserver((entries) => {
    onScreen = entries.at(-1).isIntersecting;
    if (!onScreen) pause('offscreen');
    else if (resumable && !document.hidden) start();
  }, { threshold: 0.3 }).observe(stage);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause('offscreen');
    else if (onScreen && resumable) start();
  });
  reduced.addEventListener('change', () => { if (reduced.matches) pause('manual'); play.hidden = reduced.matches; });

  // --- search ------------------------------------------------------------------------------------

  const searchWidget = $('#search-spiral');
  function search(query) {
    const items = fill(searchWidget, query, { search: true });
    const matches = items.filter((item) => !item.action).length;
    all('[data-try]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.try === query)));
    return !query.trim() ? 'Every window' : matches === 1 ? '1 match' : `${matches || 'No'} matches`;
  }
  all('[data-try]').forEach((button) => button.addEventListener('click', () => {
    $('#search-status').textContent = search(button.dataset.try);
  }));
  searchWidget.addEventListener('vortex-query', (event) => { $('#search-status').textContent = search(event.detail); });
  searchWidget.addEventListener('vortex-open', (event) => {
    $('#search-status').textContent = `Example only: ${event.detail.item.title} would open.`;
  });

  // --- pins --------------------------------------------------------------------------------------

  const pinWidget = $('#pin-spiral');
  const pinCaption = $('#pin-caption');
  function showPins(count, selected) {
    pinWidget.setExample(onDesk(), { pins: PINS.slice(0, count), plus: true, selected, frame: onDesk().length });
  }
  function resetPins() {
    showPins(2, onDesk().length);
    pinCaption.textContent = 'Point at a pin, or add one.';
  }
  pinWidget.addEventListener('vortex-select', (event) => {
    if (event.detail.pin) pinCaption.textContent = `${event.detail.item.kind}: ${event.detail.item.title}`;
  });
  pinWidget.addEventListener('vortex-open', (event) => {
    if (event.detail.plus) {
      showPins(3, onDesk().length + 2);
      pinCaption.textContent = `Added a shortcut: ${PINS[2].title}.`;
    } else pinCaption.textContent = `Example only: ${event.detail.item.title} would open.`;
  });
  $('#pin-reset').addEventListener('click', resetPins);

  // --- what a card can do ------------------------------------------------------------------------

  const contextWidget = $('#context-spiral');
  const contextStage = $('#context-stage');
  const menu = $('#context-menu');
  const placed = $('#context-result');
  const contextCaption = $('#context-caption');
  let target = WINDOWS[1];
  let remaining = [];

  function describe(item) {
    target = item;
    menu.querySelector('.popover-title img').src = item.src;
    menu.querySelector('.popover-title strong').textContent = item.title;
    menu.querySelector('.popover-preview strong').textContent = item.title;
    menu.querySelector('.popover-preview p').textContent = item.text;
  }
  function resetContext() {
    remaining = WINDOWS.slice(0, narrow.matches ? 7 : 8);
    contextWidget.setExample(remaining, { selected: 1, frame: remaining.length });
    contextStage.dataset.placement = 'rest';
    menu.hidden = false;
    placed.hidden = true;
    describe(WINDOWS[1]);
    contextCaption.textContent = 'Pick a card, then try an action.';
  }
  function pickCard(event) {
    contextStage.dataset.placement = 'rest';
    menu.hidden = false;
    placed.hidden = true;
    describe(event.detail.item);
  }
  contextWidget.addEventListener('vortex-select', pickCard);
  contextWidget.addEventListener('vortex-open', pickCard);
  contextWidget.addEventListener('contextmenu', (event) => event.preventDefault());
  const PLACES = { left: 'Left half', right: 'Right half', fill: 'Fill', display: 'Next display' };
  all('[data-window-action]').forEach((button) => button.addEventListener('click', () => {
    const action = button.dataset.windowAction;
    if (action === 'close') {
      const closed = target.title;
      remaining = remaining.filter((item) => item !== target);
      if (!remaining.length) { resetContext(); return; }
      contextWidget.setExample(remaining, { selected: 1, animate: true });
      describe(remaining[Math.min(1, remaining.length - 1)]);
      contextCaption.textContent = `Closed ${closed}. The rest move up.`;
      return;
    }
    menu.hidden = true;
    placed.hidden = false;
    placed.querySelector('img').src = target.src;
    placed.querySelector('strong').textContent = target.title;
    placed.querySelector('p').textContent = target.text;
    contextStage.dataset.placement = action;
    contextCaption.textContent = `${PLACES[action]}: ${target.title}.`;
    // The button that was pressed has just gone, so hand focus to the one that undoes it.
    $('#context-reset').focus({ preventScroll: true });
  }));
  $('#context-reset').addEventListener('click', resetContext);

  // --- layouts -----------------------------------------------------------------------------------

  const tabs = all('[data-layout]');
  function showLayout(tab) {
    tabs.forEach((other) => {
      const chosen = other === tab;
      other.setAttribute('aria-selected', String(chosen));
      other.tabIndex = chosen ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).hidden = !chosen;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showLayout(tab));
    tab.addEventListener('keydown', (event) => {
      const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const goal = tabs[(next + tabs.length) % tabs.length];
      showLayout(goal);
      goal.focus();
    });
  });

  // --- film --------------------------------------------------------------------------------------

  const film = $('#film-video');
  const filmFailed = () => { $('#film-note').hidden = false; };
  // A missing file is reported by the last <source>, and only once somebody asks to play it.
  film.querySelector('source').addEventListener('error', filmFailed);
  film.addEventListener('error', filmFailed);
  film.addEventListener('play', () => pause('film'));
  $('.film-link').addEventListener('click', () => { film.play().catch(() => {}); });

  // --- go ----------------------------------------------------------------------------------------

  function layOut() {
    fill(spiral, '', { animate: false });
    setOpen(true);
    $('#search-status').textContent = search('win:chrome brief');
    resetPins();
    resetContext();
  }
  setAppearance(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  bringForward(WINDOWS[0]);
  layOut();
  // Turning a phone or resizing across the breakpoint changes how many cards there is room for.
  narrow.addEventListener('change', () => { pause('manual'); layOut(); });
  play.hidden = reduced.matches;
  document.documentElement.classList.add('js-ready');
})();
