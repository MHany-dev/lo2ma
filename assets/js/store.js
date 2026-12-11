// LO2MA quizzes — local accounts, progress and settings (device only)

const K = {
  accounts: 'lo2ma.accounts.v1',
  session: 'lo2ma.session.v1',
  settings: 'lo2ma.settings.v1',
  seen: 'lo2ma.seen.v1',
  purge: 'lo2ma.purge.v1',
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

export const settings = {
  get() {
    return Object.assign({ theme: 'dark', lang: 'ar', sound: true }, read(K.settings, {}));
  },
  set(patch) {
    const next = Object.assign(this.get(), patch);
    write(K.settings, next);
    return next;
  },
};

async function hash(text) {
  const enc = new TextEncoder().encode('lo2ma::' + text);
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381;
  for (const b of enc) h = ((h * 33) ^ b) >>> 0;
  return 'weak' + h.toString(16);
}

function accounts() { return read(K.accounts, []); }
function saveAccounts(list) { write(K.accounts, list); }

function blankStats() {
  return { matches: 0, points: 0, correct: 0, answered: 0, comps: {}, byComp: {}, friends: [], history: [] };
}

// Phone or email: "+2010...", "0106...", "name@mail.com"
export function detectId(raw) {
  const v = String(raw || '').trim();
  if (!v) return { kind: 'empty' };
  if (v.includes('@')) {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return { kind: 'email', value: v.toLowerCase() };
    return { kind: 'bad-email' };
  }
  const digits = v.replace(/[^\d+]/g, '');
  if (/^\+?\d{8,15}$/.test(digits)) return { kind: 'phone', value: digits };
  return { kind: 'bad-phone' };
}

export function currentUser() {
  const id = read(K.session, null);
  if (!id) return null;
  const acc = accounts().find((a) => a.id === id);
  if (!acc) return null;
  return { id: acc.id, name: acc.name, ident: acc.ident || '', kind: acc.kind || '', stats: Object.assign(blankStats(), acc.stats || {}) };
}

export function listUsers() {
  return accounts().map((a) => ({ id: a.id, name: a.name }));
}

export async function signup({ name, ident, password }) {
  const clean = String(name || '').trim().slice(0, 18);
  const id = detectId(ident);
  const list = accounts();
  if (list.some((a) => (a.ident || '').toLowerCase() === (id.value || '').toLowerCase())) return { ok: false, code: 'exists' };
  if (list.some((a) => a.name.toLowerCase() === clean.toLowerCase())) return { ok: false, code: 'name-exists' };
  const acc = {
    id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: clean,
    ident: id.value,
    kind: id.kind,
    pass: await hash(password),
    created: Date.now(),
    stats: blankStats(),
  };
  list.push(acc);
  saveAccounts(list);
  write(K.session, acc.id);
  return { ok: true, user: currentUser() };
}

export async function login({ ident, password }) {
  const id = detectId(ident);
  const acc = accounts().find((a) => (a.ident || '').toLowerCase() === (id.value || '').toLowerCase());
  if (!acc) return { ok: false, code: 'wrong' };
  const h = await hash(password);
  if (h !== acc.pass) return { ok: false, code: 'wrong' };
  write(K.session, acc.id);
  return { ok: true, user: currentUser() };
}

export function guest() {
  const list = accounts();
  let acc = list.find((a) => a.guest);
  if (!acc) {
    acc = { id: 'guest', name: 'Guest', guest: true, ident: '', kind: 'guest', created: Date.now(), stats: blankStats() };
    list.push(acc);
    saveAccounts(list);
  }
  write(K.session, acc.id);
  return currentUser();
}

export function logout() { write(K.session, null); }

function patchAccount(id, fn) {
  const list = accounts();
  const i = list.findIndex((a) => a.id === id);
  if (i === -1) return null;
  list[i].stats = Object.assign(blankStats(), list[i].stats || {});
  fn(list[i]);
  saveAccounts(list);
  return list[i];
}

export function recordMatch({ comp, correct, answered, byComp, players }) {
  const user = currentUser();
  if (!user) return;
  patchAccount(user.id, (acc) => {
    const s = acc.stats;
    s.matches += 1;
    s.points += correct;
    s.correct += correct;
    s.answered += answered;
    s.comps[comp] = (s.comps[comp] || 0) + 1;
    const bc = s.byComp[comp] || { answered: 0, correct: 0, matches: 0 };
    bc.matches += 1;
    s.byComp[comp] = bc;
    if (byComp) {
      for (const k in byComp) {
        const row = s.byComp[k] || { answered: 0, correct: 0, matches: 0 };
        row.answered += byComp[k].answered || 0;
        row.correct += byComp[k].correct || 0;
        s.byComp[k] = row;
      }
    }
    s.history.unshift({ comp, correct, answered, at: Date.now() });
    s.history = s.history.slice(0, 40);
    if (Array.isArray(players)) {
      for (const p of players) {
        if (p && p.name && p.name.toLowerCase() !== acc.name.toLowerCase() && !s.friends.includes(p.name)) s.friends.push(p.name);
      }
    }
  });
}

export function addFriend(name) {
  const user = currentUser();
  if (!user) return { ok: false, code: 'noauth' };
  const target = accounts().find((a) => a.name.toLowerCase() === String(name || '').trim().toLowerCase());
  if (!target) return { ok: false, code: 'notfound' };
  if (target.name.toLowerCase() === user.name.toLowerCase()) return { ok: false, code: 'self' };
  patchAccount(user.id, (acc) => {
    if (!acc.stats.friends.includes(target.name)) acc.stats.friends.push(target.name);
  });
  return { ok: true, name: target.name };
}

export function removeFriend(name) {
  const user = currentUser();
  if (!user) return;
  patchAccount(user.id, (acc) => { acc.stats.friends = acc.stats.friends.filter((n) => n !== name); });
}

export function seenQuestions() {
  const user = currentUser();
  const all = read(K.seen, {});
  const key = user ? user.id : 'guest';
  return {
    set: new Set(all[key] || []),
    save: (set) => { all[key] = Array.from(set).slice(-400); write(K.seen, all); },
  };
}

// Guests are gone: wipe any guest account and any guest session left on this device.
export function purgeGuests(version) {
  try {
    if (localStorage.getItem(K.purge) === version) return;
    const list = accounts().filter((a) => !a.guest);
    saveAccounts(list);
    const cur = read(K.session, null);
    if (!cur || cur === 'guest' || !list.some((a) => a.id === cur)) write(K.session, null);
    localStorage.setItem(K.purge, version);
  } catch (e) {}
}
