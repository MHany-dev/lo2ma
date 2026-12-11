import { COMPETITIONS, COMP_BY_ID, countFor, buildMatch } from './data.js';
import { t, setLang, getLang, pick } from './i18n.js';
import * as store from './store.js';
import { roomView, roomAnswer, roomScores, room, sendChat } from './online.js';

store.purgeGuests('20261211c');

const S_ROUNDS = 15;

const app = document.getElementById('app');

export const S = {
  route: 'intro',
  comp: 'epl',
  mode: 'solo',
  user: null,
  match: null,
  room: null,
  timers: [],
};

// ---------------------------------------------------------------- helpers
export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export function money(n) { return Number(n || 0).toLocaleString('en-US'); }

function clearTimers() {
  S.timers.forEach((id) => clearInterval(id));
  S.timers = [];
}
function every(fn, ms) { const id = setInterval(fn, ms); S.timers.push(id); return id; }
function after(fn, ms) { const id = setTimeout(fn, ms); S.timers.push(id); return id; }

export function applyChrome() {
  const st = store.settings.get();
  document.documentElement.dataset.theme = st.theme;
  setLang(st.lang);
}

export function go(route) {
  clearTimers();
  S.route = route;
  if (location.hash !== '#/' + route) history.replaceState(null, '', '#/' + route);
  render();
}

// ---------------------------------------------------------------- sound
let audioCtx = null;
export function beep(kind) {
  const st = store.settings.get();
  if (!st.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const notes = kind === 'good' ? [660, 880] : kind === 'bad' ? [220, 170] : [520];
    notes.forEach((f, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = kind === 'bad' ? 'sawtooth' : 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.13, now + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.16);
      o.connect(g).connect(audioCtx.destination);
      o.start(now + i * 0.09);
      o.stop(now + i * 0.09 + 0.2);
    });
  } catch (e) { /* audio is a bonus, never a blocker */ }
}

// ---------------------------------------------------------------- logo + chrome
function logo(small) {
  const size = small ? 40 : 62;
  return `<div class="logo${small ? ' sm' : ''}">
    <img class="logo-img" src="assets/img/logo-256.png" width="${size}" height="${size}"
         alt="LO2MA quizzes" decoding="async" />
  </div>`;
}

function displayName(user) {
  if (!user) return t('auth.guestName');
  if (user.kind === 'guest') return t('auth.guestName');
  return user.name;
}

function userChip(user) {
  const n = displayName(user);
  const initial = esc(n.slice(0, 1).toUpperCase());
  return `<div class="chip"><span class="avatar">${initial}</span><span>${esc(n)}</span></div>`;
}

// ---------------------------------------------------------------- install (PWA)
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
  const btn = document.querySelector('[data-install]');
  if (btn) btn.hidden = false;
});

function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
function alreadyInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}
function installDismissed() {
  try { return localStorage.getItem('lo2ma.install.dismissed') === '1'; } catch (e) { return false; }
}
function installButton() {
  if (alreadyInstalled() || installDismissed()) return '';
  if (!installPrompt && !isIOS()) return '';
  return `<button class="btn sm ghost install-btn" data-install style="width:100%;margin-top:4px">⬇︎ ${t('install.cta')}</button>`;
}
function wireInstall(wrap) {
  const btn = wrap.querySelector('[data-install]');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
      installPrompt = null;
      if (choice.outcome !== 'accepted') {
        try { localStorage.setItem('lo2ma.install.dismissed', '1'); } catch (e) {}
        btn.hidden = true;
      }
      return;
    }
    openInstallHelp();
  });
}
function openInstallHelp() {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="sheet">
    <div class="row between"><b style="font-size:17px">${t('install.title')}</b><button class="icon-btn" data-x aria-label="${t('common.close')}">✕</button></div>
    <p class="muted" style="margin:0;line-height:1.9">${t('install.ios')}</p>
    <button class="btn ghost" data-x2>${t('common.close')}</button>
  </div>`;
  wrap.querySelectorAll('[data-x],[data-x2]').forEach((b) => b.addEventListener('click', () => wrap.remove()));
  document.body.appendChild(wrap);
}

function credit() {
  return `<div class="credit"><span class="credit-label">${t('credit.label')}</span><b class="credit-name">Eng/M.Hany</b></div>`;
}

function topIcons(opts = {}) {
  const st = store.settings.get();
  return `<div class="row" style="gap:7px">
    ${opts.back ? `<button class="icon-btn" data-act="back" aria-label="back">‹</button>` : ''}
    <button class="icon-btn" data-act="lang" aria-label="language">${st.lang === 'ar' ? 'EN' : 'ع'}</button>
    <button class="icon-btn" data-act="theme" aria-label="theme">${st.theme === 'dark' ? '☾' : '☀'}</button>
    ${opts.sound ? `<button class="icon-btn" data-act="sound" aria-label="sound">${st.sound ? '♪' : '✕'}</button>` : ''}
  </div>`;
}

function bindChrome() { /* chrome actions are handled by one delegated listener at boot */ }

function handleChromeClick(ev) {
  const btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
  if (!btn) return;
  const act = btn.dataset.act;
  const st = store.settings.get();
  if (act === 'lang') {
    store.settings.set({ lang: st.lang === 'ar' ? 'en' : 'ar' });
    applyChrome();
    render();
  } else if (act === 'theme') {
    store.settings.set({ theme: st.theme === 'dark' ? 'light' : 'dark' });
    applyChrome();
    render();
  } else if (act === 'sound') {
    store.settings.set({ sound: !st.sound });
    render();
  } else if (act === 'back') {
    go(btn.dataset.to || 'menu');
  }
}

// ---------------------------------------------------------------- router
export function render() {
  clearTimers();
  app.innerHTML = '';
  S.user = store.currentUser();
  const view = {
    intro: viewIntro,
    auth: viewAuth,
    login: viewLogin,
    signup: viewSignup,
    profile: viewProfile,
    menu: viewMenu,
    home: viewHome,
    play: viewPlay,
    results: viewResults,
    room: viewRoom,
    friends: viewFriends,
  }[S.route] || viewMenu;
  const node = view();
  document.body.dataset.route = S.route;
  app.appendChild(node);
  bindChrome(app);
}

// ---------------------------------------------------------------- intro
function viewIntro() {
  const wrap = document.createElement('section');
  wrap.className = 'screen intro grow';
  const cards = [
    { html: `<div class="crest" style="background:linear-gradient(160deg,#17c964,#0b8f45)">LO2</div>
        <div class="cap">${t('intro.c1')}</div>
        <div class="sub">${t('intro.s1')}</div>` },
    { html: `<div class="player-card">
        <svg viewBox="0 0 120 140" aria-hidden="true">
          <defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#233049"/><stop offset="1" stop-color="#0d1523"/></linearGradient></defs>
          <circle cx="60" cy="38" r="20" fill="url(#pg)"/>
          <path d="M60 60c-18 0-30 12-33 30l-4 46h74l-4-46c-3-18-15-30-33-30z" fill="url(#pg)"/>
        </svg>
        <span class="qmark">?</span>
      </div>
      <div class="cap">${t('intro.c2')}</div>
      <div class="sub">${t('intro.s2')}</div>` },
    { html: `<div class="pitch-card">
        <div class="stadium"></div>
        <div class="crowd l"></div><div class="crowd r"></div>
        <div class="lines"></div><div class="half"></div><div class="circle"></div>
        <div class="ball"></div>
      </div>
      <div class="cap">${t('intro.c3')}</div>
      <div class="sub">${t('intro.s3')}</div>` },
  ];

  wrap.innerHTML = `
    <div class="row between">
      ${logo(true)}
      <button class="btn sm ghost" data-skip style="border:1px solid var(--line)">${t('intro.skip')} \u203a</button>
    </div>
    <div class="intro-stage">
      ${cards.map((c, i) => `<div class="intro-card" data-card="${i}">${c.html}</div>`).join('')}
    </div>
    <div class="progress"><i data-bar></i></div>
    <div class="credit intro-credit"><span class="credit-label">${t('credit.label')}</span><b class="credit-name">Eng/M.Hany</b></div>
  `;

  const bar = wrap.querySelector('[data-bar]');
  const cardEls = wrap.querySelectorAll('[data-card]');
  const total = 12000;
  let elapsed = 0;
  const finish = () => go(store.currentUser() ? 'menu' : 'auth');
  wrap.querySelector('[data-skip]').addEventListener('click', finish);
  cardEls[0].classList.add('on');
  every(() => {
    elapsed += 100;
    bar.style.width = Math.min(100, (elapsed / total) * 100) + '%';
    const step = Math.floor(elapsed / 4000);
    cardEls.forEach((c, i) => c.classList.toggle('on', i === Math.min(step, cardEls.length - 1)));
    if (elapsed >= total) finish();
  }, 100);

  return wrap;
}

// ---------------------------------------------------------------- auth (separate screens, as drawn)
function authShell(inner) {
  const wrap = document.createElement('section');
  wrap.className = 'screen grow';
  wrap.innerHTML = inner;
  bindChrome(wrap);
  return wrap;
}

function viewAuth() {
  const wrap = authShell(`
    <div class="row between">${logo(true)}${topIcons()}</div>
    <div class="hero" style="gap:14px">
      <div class="muted center" style="max-width:290px">${t('auth.tag')}</div>
      <button class="btn primary" data-go="login" style="font-size:19px;padding:18px">${t('auth.login')}</button>
      <button class="btn" data-go="signup" style="font-size:19px;padding:18px">${t('auth.signup')}</button>
    </div>
    ${credit()}`);
  wrap.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
  return wrap;
}

function identField() {
  return `<div class="field">
    <label for="idf">${t('auth.ident')}</label>
    <input class="input" id="idf" inputmode="email" autocomplete="username" placeholder="${t('auth.identPh')}" />
    <span class="muted" style="font-size:11.5px">${t('auth.identHint')}</span>
  </div>`;
}

function passwordField(id, labelKey, autocomplete) {
  return `<div class="field">
    <label for="${id}">${t(labelKey)}</label>
    <div class="input wrap">
      <input id="${id}" type="password" autocomplete="${autocomplete}" placeholder="${t('login.hint.pass')}" />
      <button type="button" class="icon-btn" data-eye="${id}" style="border:none;background:none">\u{1F441}</button>
    </div>
  </div>`;
}

function bindEyes(wrap) {
  wrap.querySelectorAll('[data-eye]').forEach((b) => b.addEventListener('click', () => {
    const f = wrap.querySelector('#' + b.dataset.eye);
    f.type = f.type === 'password' ? 'text' : 'password';
  }));
}

function viewLogin() {
  const wrap = authShell(`
    <div class="row between">${logo(true)}${topIcons({ back: true, to: 'auth' })}</div>
    <h2 class="screen-title">${t('auth.login')}</h2>
    <form class="card" data-form style="display:flex;flex-direction:column;gap:12px">
      ${identField()}
      ${passwordField('pw', 'login.pass', 'current-password')}
      <div class="err" data-err></div>
      <button class="btn primary" type="submit">${t('login.enter')}</button>
      <button class="btn ghost" type="button" data-to-signup style="font-size:14px;padding:10px">${t('auth.noAccount')}</button>
    </form>
    ${credit()}`);
  bindEyes(wrap);
  wrap.querySelector('[data-to-signup]').addEventListener('click', () => go('signup'));
  wrap.querySelector('[data-form]').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const err = wrap.querySelector('[data-err]');
    const ident = wrap.querySelector('#idf').value;
    const pw = wrap.querySelector('#pw').value;
    err.textContent = '';
    const id = store.detectId(ident);
    if (id.kind !== 'phone' && id.kind !== 'email') { err.textContent = t('auth.err.ident'); return; }
    if (pw.length < 6) { err.textContent = t('login.err.pass'); return; }
    const res = await store.login({ ident, password: pw });
    if (!res.ok) { err.textContent = t('login.err.wrong'); return; }
    go('menu');
  });
  return wrap;
}

function viewSignup() {
  const wrap = authShell(`
    <div class="row between">${logo(true)}${topIcons({ back: true, to: 'auth' })}</div>
    <h2 class="screen-title">${t('auth.signup')}</h2>
    <form class="card" data-form style="display:flex;flex-direction:column;gap:12px">
      <div class="field">
        <label for="nm">${t('auth.name')}</label>
        <input class="input" id="nm" autocomplete="nickname" placeholder="${t('auth.namePh')}" maxlength="18" />
      </div>
      ${identField()}
      ${passwordField('pw', 'login.pass', 'new-password')}
      ${passwordField('pw2', 'login.pass2', 'new-password')}
      <div class="err" data-err></div>
      <button class="btn primary" type="submit">${t('login.create')}</button>
      <button class="btn ghost" type="button" data-to-login style="font-size:14px;padding:10px">${t('auth.haveAccount')}</button>
    </form>
    <p class="muted center" style="margin:0;font-size:11.5px">${t('login.secure')}</p>
    ${credit()}`);
  bindEyes(wrap);
  wrap.querySelector('[data-to-login]').addEventListener('click', () => go('login'));
  wrap.querySelector('[data-form]').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const err = wrap.querySelector('[data-err]');
    const name = wrap.querySelector('#nm').value.trim();
    const ident = wrap.querySelector('#idf').value;
    const pw = wrap.querySelector('#pw').value;
    const pw2 = wrap.querySelector('#pw2').value;
    err.textContent = '';
    if (name.length < 3) { err.textContent = t('login.err.name'); return; }
    const id = store.detectId(ident);
    if (id.kind !== 'phone' && id.kind !== 'email') { err.textContent = t('auth.err.ident'); return; }
    if (pw.length < 6) { err.textContent = t('login.err.pass'); return; }
    if (pw !== pw2) { err.textContent = t('login.err.match'); return; }
    const res = await store.signup({ name, ident, password: pw });
    if (!res.ok) { err.textContent = res.code === 'exists' ? t('auth.err.exists') : t('login.err.exists'); return; }
    go('menu');
  });
  return wrap;
}

// ---------------------------------------------------------------- menu
const HAS_CREST = new Set(['epl', 'laliga', 'ligue1', 'bundesliga', 'ucl', 'cwc', 'egypt', 'saudi', 'seriea', 'cafcl', 'wc']);

function crestBadge(c, size) {
  const st = size === 'sm'
    ? 'width:26px;height:30px;border-radius:8px 8px 40% 40%;font-size:9px'
    : '';
  if (c.id === 'players') {
    return `<span class="crest-badge person-badge" style="${st}" aria-hidden="true">
      <svg viewBox="0 0 40 48" class="person-svg" role="img">
        <circle cx="20" cy="11.5" r="6.6" fill="#15181d" />
        <path d="M6.5 48V30C6.5 23.6 12.5 19 20 19s13.5 4.6 13.5 11V48z" fill="#15181d" />
        <text x="20" y="35" text-anchor="middle" font-family="Anton, Arial, sans-serif" font-size="15" font-weight="700" fill="#ffffff">?</text>
      </svg>
    </span>`;
  }
  const has = HAS_CREST.has(c.id);
  const img = has ? `<img src="assets/img/crests/${c.id}.png" alt="" loading="lazy" onerror="this.parentNode.classList.remove('has-logo')" />` : '';
  return `<span class="crest-badge${has ? ' has-logo' : ''}" style="${st};--c1:${c.c1};--c2:${c.c2}">
    ${img}
    <span class="ini">${c.ini}</span>
  </span>`;
}

function tile(c) {
  const n = countFor(c.id);
  return `<button class="tile" data-comp="${c.id}">
    ${crestBadge(c)}
    <span class="name">${esc(getLang() === 'ar' ? c.ar : c.en)}</span>
    <span class="count">${n} ${getLang() === 'ar' ? 'سؤال' : 'Q'}</span>
  </button>`;
}

function wideCard(compId) {
  const c = COMP_BY_ID[compId];
  if (!c) return '';
  const n = countFor(c.id);
  const name = compId === 'general' ? t('menu.general') : (getLang() === 'ar' ? c.ar : c.en);
  return `<button class="tile wide-card" data-comp="${c.id}">
    <span class="pitch-mini" aria-hidden="true">
      <span class="stadium"></span>
      <span class="crowd l"></span><span class="crowd r"></span>
      <span class="lines"></span><span class="half"></span><span class="circle"></span>
      <span class="ball"></span>
    </span>
    <span class="wide-info">
      <span class="name">${esc(name)}</span>
      <span class="count">${n} ${getLang() === 'ar' ? 'سؤال' : 'Q'}</span>
    </span>
  </button>`;
}

function viewMenu() {
  const wrap = document.createElement('section');
  wrap.className = 'screen grow';
  const user = store.currentUser();
  wrap.innerHTML = `
    <div class="row between">
      <button class="chip" data-act="account" style="border:1px solid var(--line)">${userChip(user).replace('<div class="chip">', '').replace(/<\/div>$/, '')}</button>
      ${topIcons()}
    </div>
    ${logo()}
    <div class="row between">
      <div class="muted" style="font-weight:800;letter-spacing:.04em">${t('menu.choose')}</div>
      <button class="icon-btn" data-friends title="${t('menu.friends')}">☺</button>
    </div>
    <h1 class="sr-only">${t('menu.choose')} LO2MA quizzes</h1>
    <nav class="grid" aria-label="${t('menu.choose')}">
      ${COMPETITIONS.filter((c) => c.id !== 'general').map(tile).join('')}
      ${wideCard('general')}
    </nav>
    ${installButton()}
    ${credit()}
  `;
  wireInstall(wrap);
  wrap.querySelectorAll('[data-comp]').forEach((b) => b.addEventListener('click', () => {
    S.comp = b.dataset.comp;
    go('home');
  }));
  wrap.querySelector('[data-friends]').addEventListener('click', () => go('friends'));
  return wrap;
}

// ---------------------------------------------------------------- home
function viewHome() {
  const wrap = document.createElement('section');
  wrap.className = 'screen grow';
  const user = store.currentUser();
  const comp = COMP_BY_ID[S.comp] || COMPETITIONS[0];
  const stats = (user && user.stats) || { matches: 0, points: 0, friends: [] };
  const best = bestCategory(stats);
  wrap.innerHTML = `
    <div class="row between">
      <div class="chip"><span class="avatar">${esc(displayName(user).slice(0, 1).toUpperCase())}</span>
        <span>${t('home.user')} : ${esc(displayName(user))}</span></div>
      ${topIcons({ back: true })}
    </div>
    <div class="hero">
      ${logo()}
      <div class="chip" style="gap:9px">
        ${crestBadge(comp, 'sm')}
        ${esc(getLang() === 'ar' ? comp.ar : comp.en)}
        <button class="icon-btn" data-change style="width:26px;height:26px;font-size:12px">✎</button>
      </div>
      <button class="play-btn" data-play>${t('home.play')}<small>${esc(getLang() === 'ar' ? comp.ar : comp.en)}</small></button>
      <div class="modes">
        <button class="mode ${S.mode === 'solo' ? 'on' : ''}" data-mode="solo">${t('home.solo')}</button>
        <button class="mode ${S.mode === 'party' ? 'on' : ''}" data-mode="party">${t('home.party')}</button>
        <button class="mode ${S.mode === 'online' ? 'on' : ''}" data-mode="online">${t('home.online')}</button>
      </div>
      <button class="stats" data-profile style="width:100%;background:none;border:none;padding:0;font:inherit;color:inherit;cursor:pointer">
        <div class="stat"><b>${money(stats.matches)}</b><span>${t('home.matches')}</span></div>
        <div class="stat"><b>${money(stats.points)}</b><span>${t('home.points')}</span></div>
        <div class="stat"><b>${money((stats.friends || []).length)}</b><span>${t('home.friends')}</span></div>
      </button>
      ${best ? `<div class="chip" data-profile style="gap:7px;cursor:pointer">⭐ ${t('home.best')}: ${esc(best.name)} · ${best.pct}%</div>` : ''}
    </div>
    ${credit()}
  `;
  wrap.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { S.mode = b.dataset.mode; render(); }));
  wrap.querySelector('[data-change]').addEventListener('click', () => go('menu'));
  wrap.querySelectorAll('[data-profile]').forEach((b) => b.addEventListener('click', () => go('profile')));
  wrap.querySelector('[data-play]').addEventListener('click', () => {
    if (S.mode === 'online') { go('room'); return; }
    if (S.mode === 'party') { openSetup(); return; }
    startMatch([{ name: displayName(user) }], S.rounds || 15);
  });
  return wrap;
}

// ---------------------------------------------------------------- party setup
function openSetup() {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  const names = ['', ''];
  const paint = () => {
    wrap.innerHTML = `<div class="sheet">
      <div class="row between"><b style="font-size:18px">${t('setup.title')}</b>
        <button class="icon-btn" data-x>✕</button></div>
      <p class="muted" style="margin:0">${t('setup.sub')}</p>
      <div class="players-list">
        ${names.map((n, i) => `<div class="pl"><span class="dot"></span>
          <input class="input" style="padding:6px 8px;background:transparent;border:none" data-name="${i}" value="${esc(n)}" placeholder="${t('setup.ph')} ${i + 1}" />
          ${names.length > 2 ? `<span class="x" data-del="${i}">✕</span>` : ''}</div>`).join('')}
      </div>
      <button class="btn ghost" data-add ${names.length >= 10 ? 'disabled' : ''}>${t('setup.add')}</button>
      <div class="field"><label>${t('setup.rounds')}</label>
        <div class="row">
          ${[10, 15, 20, 25].map((r) => `<button class="btn sm ${(S.rounds || 15) === r ? 'primary' : 'ghost'}" data-rounds="${r}" style="flex:1;min-width:56px">${r}</button>`).join('')}
        </div>
      </div>
      <button class="btn primary" data-go>${t('setup.start')}</button>
    </div>`;
    wrap.querySelector('[data-x]').addEventListener('click', () => wrap.remove());
    wrap.querySelectorAll('[data-name]').forEach((inp) => inp.addEventListener('input', () => { names[+inp.dataset.name] = inp.value; }));
    wrap.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { names.splice(+b.dataset.del, 1); paint(); }));
    const add = wrap.querySelector('[data-add]');
    if (add) add.addEventListener('click', () => { if (names.length < 10) { names.push(''); paint(); } });
    wrap.querySelectorAll('[data-rounds]').forEach((b) => b.addEventListener('click', () => { S.rounds = +b.dataset.rounds; paint(); }));
    wrap.querySelector('[data-go]').addEventListener('click', () => {
      const clean = names.map((n, i) => (n || '').trim() || `${t('setup.player')} ${i + 1}`);
      if (clean.length < 2) return;
      wrap.remove();
      startMatch(clean.map((n) => ({ name: n })), S.rounds || 15, true);
    });
  };
  paint();
  document.body.appendChild(wrap);
}

// ---------------------------------------------------------------- match (solo + party)
export function startMatch(players, roundsOrCount, party) {
  const comp = S.comp;
  const seen = store.seenQuestions();
  if (party) {
    // one shared list: same questions, same order, for every player
    const shared = buildMatch(comp, roundsOrCount, seen.set);
    const order = [];
    for (let r = 0; r < shared.length; r++) {
      players.forEach((p, pi) => order.push({ player: pi, q: shared[r] }));
    }
    S.match = {
      comp, mode: 'party', players: players.map((p) => ({ ...p, points: 0, correct: 0, answered: 0 })),
      order, idx: 0, gate: true, results: [], shared,
    };
  } else {
    const qs = buildMatch(comp, roundsOrCount, seen.set);
    S.match = {
      comp, mode: 'solo', players: players.map((p) => ({ ...p, points: 0, correct: 0, answered: 0 })),
      order: qs.map((q) => ({ player: 0, q })), idx: 0, gate: false, results: [],
    };
  }
  seen.save(seen.set);
  go('play');
}

// ---------------------------------------------------------------- play
const Q_TIME = 15000;

function flash(text, bad) {
  const f = document.createElement('div');
  f.className = 'flash';
  f.innerHTML = `<b class="${bad ? 'bad' : ''}">${esc(text)}</b>`;
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 950);
}

function timerRing() {
  return `<div class="timer" data-timer>
    <svg width="52" height="52" viewBox="0 0 52 52">
      <circle cx="26" cy="26" r="23" fill="none" stroke="var(--surface-2)" stroke-width="5"/>
      <circle data-ring cx="26" cy="26" r="23" fill="none" stroke="url(#tg)" stroke-width="5"
        stroke-linecap="round" stroke-dasharray="144.5" stroke-dashoffset="0"/>
      <defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#17c964"/><stop offset="1" stop-color="#2f7cf6"/></linearGradient></defs>
    </svg>
    <span class="num" data-left>10</span>
  </div>`;
}

function viewPlay() {
  const m = S.match;
  const wrap = document.createElement('section');
  wrap.className = 'screen grow';
  if (!m) { go('menu'); return wrap; }
  const cur = m.order[m.idx];
  if (!cur) { finishMatch(); return wrap; }
  const player = m.players[cur.player];
  const q = cur.q;
  const comp = COMP_BY_ID[m.comp] || COMPETITIONS[0];

  // party turn gate: hand the phone over without showing the question
  if (m.mode === 'party' && m.gate) {
    wrap.innerHTML = `
      <div class="row between">${logo(true)}${topIcons({ back: true })}</div>
      <div class="hero" style="gap:14px">
        <div class="chip" style="font-size:15px;padding:10px 16px"><span class="avatar">${esc(player.name.slice(0, 1).toUpperCase())}</span>${t('play.turn')} ${esc(player.name)}</div>
        <div class="muted">${m.idx + 1} / ${m.order.length} · ${esc(getLang() === 'ar' ? comp.ar : comp.en)}</div>
        <button class="play-btn" data-start style="font-size:26px;padding:26px 18px">${esc(player.name)}<small>${t('play.tapstart')}</small></button>
      </div>
      ${credit()}`;
    wrap.querySelector('[data-start]').addEventListener('click', () => { m.gate = false; render(); });
    return wrap;
  }

  wrap.innerHTML = `
    <div class="topbar">
      <div class="chip" style="padding:6px 10px"><span class="avatar">${esc(player.name.slice(0, 1).toUpperCase())}</span>
        <span style="max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(player.name)}</span></div>
      <div class="row" style="gap:8px">
        ${m.mode === 'online' ? `<button class="icon-btn" data-chat aria-label="chat">💬</button>` : ''}
        <span class="badge">${esc(getLang() === 'ar' ? comp.ar : comp.en)}</span>
        ${timerRing()}
      </div>
    </div>
    <div class="qmeta">
      <span>${t('play.question')} ${m.idx + 1} ${t('play.of')} ${m.order.length}</span>
      <span>${money(player.points)} ${t('play.points')}</span>
    </div>
    <div class="progress"><i style="width:${((m.idx) / m.order.length) * 100}%"></i></div>
    <article class="qcard" aria-labelledby="qtext">
      <div class="qno">${t('play.question')} ${m.idx + 1}</div>
      <h1 class="qtext" id="qtext">${esc(pick(q.q))}</h1>
    </article>
    <div class="answers" data-answers>
      ${q.options.map((o, i) => `<button class="answer" data-a="${i}" aria-label="${'ABCD'[i]}: ${esc(pick(o))}">
        <span class="key">${'ABCD'[i]}</span><span>${esc(pick(o))}</span></button>`).join('')}
    </div>`;

  const ring = wrap.querySelector('[data-ring]');
  const leftEl = wrap.querySelector('[data-left]');
  const timerBox = wrap.querySelector('[data-timer]');
  const buttons = Array.from(wrap.querySelectorAll('[data-a]'));
  let answered = false;
  let left = Q_TIME;

  const paintTimer = () => {
    const frac = Math.max(0, left / Q_TIME);
    ring.style.strokeDashoffset = String(144.5 * (1 - frac));
    leftEl.textContent = String(Math.ceil(left / 1000));
    if (left <= 3000) timerBox.classList.add('low');
  };
  paintTimer();
  const tick = every(() => {
    left -= 100;
    paintTimer();
    if (left <= 0) { clearInterval(tick); choose(-1); }
  }, 100);

  function choose(i) {
    if (answered) return;
    answered = true;
    clearInterval(tick);
    const correct = i === q.correct;
    buttons.forEach((b, bi) => {
      b.disabled = true;
      if (bi === q.correct) b.classList.add('correct');
      else if (bi === i) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    player.answered += 1;
    if (correct) { player.correct += 1; player.points += 1; }
    m.results.push({ player: cur.player, q, choice: i, correct, points: correct ? 1 : 0 });
    if (m.mode === 'online') { try { roomAnswer(m.idx, correct, 1); } catch (e) {} }
    beep(correct ? 'good' : 'bad');
    if (i === -1) flash(t('play.timeup'), true);
    else flash(correct ? `+1 ${t('play.points')}` : t('play.wrong'), !correct);
    after(() => { m.idx += 1; m.gate = m.mode !== 'solo'; render(); }, 1500);
  }

  buttons.forEach((b) => b.addEventListener('click', () => choose(+b.dataset.a)));
  const chatBtn = wrap.querySelector('[data-chat]');
  if (chatBtn) chatBtn.addEventListener('click', () => openChatSheet());
  return wrap;
}

function finishMatch() {
  const m = S.match;
  const user = store.currentUser();
  if (!m) { go('menu'); return; }
  if (m.mode === 'online') {
    const scores = roomScores().sort((a, b) => (b.correct - a.correct) || (b.points - a.points));
    const mineName = room.name;
    m.players = scores.map((s) => ({ name: s.name, points: s.points, correct: s.correct, answered: s.answered }));
    const idxMe = m.players.findIndex((p) => p.name === mineName);
    if (idxMe > 0) m.players.unshift(m.players.splice(idxMe, 1)[0]);
    const me = m.players[0] || { points: 0, correct: 0, answered: 0 };
    store.recordMatch({ comp: m.comp, points: me.points, correct: me.correct, answered: me.answered });
    go('results');
    return;
  }
  const byCompFor = (idx) => {
    const out = {};
    m.results.filter((r) => r.player === idx).forEach((r) => {
      const k = (r.q && r.q.comp) || m.comp;
      out[k] = out[k] || { answered: 0, correct: 0 };
      out[k].answered += 1;
      if (r.correct) out[k].correct += 1;
    });
    return out;
  };
  if (m.mode === 'solo') {
    const p = m.players[0];
    store.recordMatch({ comp: m.comp, correct: p.correct, answered: p.answered, byComp: byCompFor(0) });
  } else if (m.mode === 'party') {
    const mine = m.players.findIndex((p) => user && p.name.toLowerCase() === user.name.toLowerCase());
    const p = m.players[mine] || { correct: 0, answered: 0 };
    store.recordMatch({
      comp: m.comp, correct: p.correct, answered: p.answered, byComp: byCompFor(mine),
      players: m.players.filter((x, i) => i !== mine),
    });
  }
  go('results');
}

// ---------------------------------------------------------------- results
function viewResults() {
  const m = S.match;
  const wrap = document.createElement('section');
  wrap.className = 'screen grow';
  if (!m) { go('menu'); return wrap; }
  const comp = COMP_BY_ID[m.comp] || COMPETITIONS[0];
  const me = m.players[0];
  const answered = me.answered || 0;
  const pct = answered ? Math.round((me.correct / answered) * 100) : 0;
  const score = me.correct || 0;
  const wrong = m.results.filter((r) => !r.correct && r.player === 0);
  const ranked = m.players.slice().sort((a, b) => (b.correct - a.correct) || (b.points - a.points));
  const circ = 2 * Math.PI * 54;

  wrap.innerHTML = `
    <div class="row between">${logo(true)}${topIcons()}</div>
    <div class="card center" style="display:flex;flex-direction:column;gap:10px">
      <div class="muted">${esc(getLang() === 'ar' ? comp.ar : comp.en)}</div>
      <div class="score-ring">
        <svg width="128" height="128" viewBox="0 0 128 128" style="transform:rotate(-90deg)">
          <circle cx="64" cy="64" r="54" fill="none" stroke="var(--surface-2)" stroke-width="10"/>
          <circle cx="64" cy="64" r="54" fill="none" stroke="url(#rg)" stroke-width="10" stroke-linecap="round"
            stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - pct / 100)}"/>
          <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#17c964"/><stop offset="1" stop-color="#2f7cf6"/></linearGradient></defs>
        </svg>
        <div class="val"><b>${money(score)}</b><span>${t('results.score')}</span></div>
      </div>
      <div class="row" style="justify-content:center;gap:16px">
        <div><b style="font-size:18px">${pct}%</b><div class="muted">${t('results.percent')}</div></div>
        <div><b style="font-size:18px" dir="ltr">${money(me.correct)} / ${money(answered)}</b><div class="muted">${t('results.correctOf')}</div></div>
      </div>
    </div>

    <section class="card" style="display:flex;flex-direction:column;gap:9px" aria-label="${t('results.rank')}">
      <h2 style="font-size:15px;margin:0">${t('results.rank')}</h2>
      <ol class="rank-list" style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:9px">
      ${ranked.map((p, i) => `<li class="rank-row ${p === me ? 'me' : ''}">
        <span class="pos">${i + 1}</span>
        <span class="nm">${esc(p.name)}</span>
        <span class="rt">${money(p.correct)} ${t('results.right')}</span>
        <span class="pt">${money(p.points)}</span>
      </li>`).join('')}
      </ol>
    </section>

    <div class="card" style="display:flex;flex-direction:column;gap:9px">
      <b style="font-size:15px">${t('results.review')}</b>
      ${wrong.length ? `<div class="list">${wrong.map((r) => `<div class="item">
        <div class="q">${esc(pick(r.q.q))}</div>
        <div class="a"><span class="bad">${r.choice === -1 ? '—' : esc(pick(r.q.options[r.choice]))}</span>
        → <span class="good">${esc(pick(r.q.options[r.q.correct]))}</span></div>
      </div>`).join('')}</div>` : `<p class="muted" style="margin:0">${t('results.allright')}</p>`}
    </div>

    <button class="btn primary" data-again>${t('results.again')}</button>
    <button class="btn ghost" data-menu>${t('results.menu')}</button>
    ${credit()}`;

  wrap.querySelector('[data-again]').addEventListener('click', () => {
    const names = m.players.map((p) => ({ name: p.name }));
    if (m.mode === 'party') startMatch(names, S.rounds || 15, true);
    else startMatch([{ name: me.name }], S.rounds || 15);
  });
  wrap.querySelector('[data-menu]').addEventListener('click', () => go('menu'));
  return wrap;
}

// ---------------------------------------------------------------- profile
export function bestCategory(stats) {
  const rows = [];
  const by = (stats && stats.byComp) || {};
  Object.keys(by).forEach((id) => {
    const r = by[id];
    if (!r || !r.answered) return;
    const comp = COMP_BY_ID[id];
    if (!comp) return;
    rows.push({ id, name: getLang() === 'ar' ? comp.ar : comp.en, answered: r.answered, correct: r.correct, pct: Math.round((r.correct / r.answered) * 100) });
  });
  if (!rows.length) return null;
  rows.sort((a, b) => (b.pct - a.pct) || (b.answered - a.answered));
  return rows[0];
}

function viewProfile() {
  const wrap = document.createElement('section');
  wrap.className = 'screen grow';
  const user = store.currentUser();
  const stats = (user && user.stats) || { matches: 0, points: 0, correct: 0, answered: 0, friends: [], byComp: {} };
  const acc = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0;
  const rows = [];
  Object.keys(stats.byComp || {}).forEach((id) => {
    const r = stats.byComp[id];
    const comp = COMP_BY_ID[id];
    if (!r || !r.answered || !comp) return;
    rows.push({ id, name: getLang() === 'ar' ? comp.ar : comp.en, answered: r.answered, correct: r.correct, pct: Math.round((r.correct / r.answered) * 100) });
  });
  rows.sort((a, b) => b.answered - a.answered);
  const friends = stats.friends || [];

  wrap.innerHTML = `
    <div class="row between"><b style="font-size:18px">${t('profile.title')}</b>${topIcons({ back: true, to: 'home' })}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:10px;align-items:center">
      <div class="avatar-big">${esc(displayName(user).slice(0, 1).toUpperCase())}</div>
      <b style="font-size:19px">${esc(displayName(user))}</b>
      <div class="muted" style="font-size:12px">${esc(user && user.ident ? user.ident : t('profile.guest'))}</div>
      <div class="stats" style="width:100%;margin-top:4px">
        <div class="stat"><b>${money(stats.matches)}</b><span>${t('home.matches')}</span></div>
        <div class="stat"><b>${money(stats.correct)}</b><span>${t('profile.correct')}</span></div>
        <div class="stat"><b>${acc}%</b><span>${t('profile.accuracy')}</span></div>
      </div>
    </div>

    <div class="card" style="display:flex;flex-direction:column;gap:9px">
      <b style="font-size:15px">${t('profile.friends')}</b>
      ${friends.length
        ? friends.map((f) => `<div class="pl"><span class="dot"></span>${esc(f)}</div>`).join('')
        : `<p class="muted" style="margin:0">${t('friends.none')}</p>`}
      <button class="btn sm ghost" data-friends style="align-self:flex-start;border:1px solid var(--line)">${t('friends.add')}</button>
    </div>

    <div class="card" style="display:flex;flex-direction:column;gap:9px">
      <b style="font-size:15px">${t('profile.byComp')}</b>
      ${rows.length ? rows.map((r) => `<div class="comp-row">
        <span class="nm">${esc(r.name)}</span>
        <span class="bar"><i style="width:${r.pct}%"></i></span>
        <span class="pc" dir="ltr">${r.pct}%</span>
        <span class="cnt" dir="ltr">${money(r.correct)}/${money(r.answered)}</span>
      </div>`).join('') : `<p class="muted" style="margin:0">${t('profile.noData')}</p>`}
    </div>
    ${credit()}`;

  wrap.querySelector('[data-friends]').addEventListener('click', () => go('friends'));
  return wrap;
}

// ---------------------------------------------------------------- friends
function viewFriends() {
  const wrap = document.createElement('section');
  wrap.className = 'screen grow';
  const user = store.currentUser();
  const friends = (user && user.stats && user.stats.friends) || [];
  wrap.innerHTML = `
    <div class="row between"><b style="font-size:18px">${t('friends.title')}</b>${topIcons({ back: true })}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:10px">
      <div class="field"><label>${t('friends.add')}</label>
        <div class="row">
          <input class="input" data-fname placeholder="${t('friends.ph')}" />
          <button class="btn sm primary" data-fadd>+</button>
        </div>
      </div>
      <div class="err" data-ferr></div>
    </div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px">
      ${friends.length ? friends.map((f) => `<div class="pl"><span class="dot"></span>${esc(f)}<span class="x" data-rm="${esc(f)}">✕</span></div>`).join('')
        : `<p class="muted" style="margin:0">${t('friends.none')}</p>`}
    </div>
    ${credit()}`;
  wrap.querySelector('[data-fadd]').addEventListener('click', () => {
    const v = wrap.querySelector('[data-fname]').value;
    const res = store.addFriend(v);
    const err = wrap.querySelector('[data-ferr]');
    if (!res.ok) err.textContent = res.code === 'notfound' ? t('friends.notfound') : t('login.err.name');
    else render();
  });
  wrap.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => { store.removeFriend(b.dataset.rm); render(); }));
  return wrap;
}

// ---------------------------------------------------------------- online room
function viewRoom() {
  const node = roomView();
  return node;
}

// ---------------------------------------------------------------- online glue
window.addEventListener('ma102:online-start', (ev) => {
  const { questions, comp } = ev.detail || {};
  if (!questions || !questions.length) return;
  const mine = room.name;
  const others = roomScores().filter((s) => s.name !== mine);
  S.comp = comp || S.comp;
  S.match = {
    comp: comp || S.comp,
    mode: 'online',
    players: [{ name: mine, points: 0, correct: 0, answered: 0 }].concat(others.map((s) => ({ name: s.name, points: 0, correct: 0, answered: 0 }))),
    order: questions.map((q) => ({ player: 0, q })),
    idx: 0,
    gate: false,
    results: [],
  };
  go('play');
});

export function openChatSheet() {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  const rows = () => room.chat.map((m) => `<div class="msg"><b>${esc(m.name)}:</b> ${esc(m.text)}</div>`).join('');
  wrap.innerHTML = `<div class="sheet">
    <div class="row between"><b style="font-size:16px">${t('room.chat')}</b><button class="icon-btn" data-x>✕</button></div>
    <div class="chat" data-list>${rows()}</div>
    <div class="chat-bar"><input class="input" data-in placeholder="${t('room.chat')}…" />
      <button class="btn sm primary" data-send>${t('room.send')}</button></div>
  </div>`;
  wrap.querySelector('[data-x]').addEventListener('click', () => wrap.remove());
  const send = () => {
    const inp = wrap.querySelector('[data-in]');
    sendChat(inp.value);
    inp.value = '';
    wrap.querySelector('[data-list]').innerHTML = rows();
    const l = wrap.querySelector('[data-list]');
    l.scrollTop = l.scrollHeight;
  };
  wrap.querySelector('[data-send]').addEventListener('click', send);
  wrap.querySelector('[data-in]').addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  document.body.appendChild(wrap);
}

// ---------------------------------------------------------------- boot
document.addEventListener('click', handleChromeClick, false);
applyChrome();
try {
  const qc = new URLSearchParams(location.search).get('c');
  if (qc && COMP_BY_ID[qc]) S.comp = qc;
} catch (e) {}
const startRoute = (location.hash || '').replace('#/', '') || 'intro';
const ROUTES = ['intro', 'auth', 'login', 'signup', 'menu', 'home', 'play', 'results', 'room', 'friends', 'profile'];
S.route = ROUTES.includes(startRoute) ? startRoute : 'intro';
if (!store.currentUser() && ['menu', 'home', 'play', 'results', 'friends', 'profile'].includes(S.route)) S.route = 'auth';
render();
