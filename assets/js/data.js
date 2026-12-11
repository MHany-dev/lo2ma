import { BANK_A } from './bank-a.js';
import { BANK_B } from './bank-b.js';
import { generated, worldCupGenerated } from './bank-gen.js';
import { moreGenerated } from './bank-gen2.js';
import { EXTRA } from './bank-extra.js';
import { PLAYERS } from './bank-players.js';
import { SERIESTATS } from './bank-seriestats.js';
import { BUNDESSTATS } from './bank-bundesstats.js';
import { LIGUESTATS } from './bank-liguestats.js';
import { LALIGASTATS } from './bank-laligastats.js';
import { ENGSTATS } from './bank-engstats.js';
import { SAUDISTATS } from './bank-saudistats.js';
import { UCLSTATS } from './bank-uclstats.js';
import { WCSTATS } from './bank-wcstats.js';
import { CWCSTATS } from './bank-cwcstats.js';
import { EGSTATS } from './bank-egstats.js';
import { EGEXTRA } from './bank-egextra.js';
import { CWCSTATS2 } from './bank-cwcstats2.js';
import { CWCSTATS3 } from './bank-cwcstats3.js';
import { WCSTATS2 } from './bank-wcstats2.js';
import { CAFSTATS } from './bank-cafstats.js';
import { CAFSTATS2 } from './bank-cafstats2.js';

export const BANK = { ...BANK_A, ...BANK_B };
const GEN = generated();
for (const k in GEN) BANK[k] = (BANK[k] || []).concat(GEN[k]);
BANK.wc = (BANK.wc || []).concat(worldCupGenerated());
const MORE = moreGenerated();
for (const k in MORE) BANK[k] = (BANK[k] || []).concat(MORE[k]);
for (const k in EXTRA) BANK[k] = (BANK[k] || []).concat(EXTRA[k]);
BANK.players = (BANK.players || []).concat(PLAYERS);
BANK.seriea = (BANK.seriea || []).concat(SERIESTATS);
BANK.bundesliga = (BANK.bundesliga || []).concat(BUNDESSTATS);
BANK.ligue1 = (BANK.ligue1 || []).concat(LIGUESTATS);
BANK.laliga = (BANK.laliga || []).concat(LALIGASTATS);
BANK.epl = (BANK.epl || []).concat(ENGSTATS);
BANK.saudi = (BANK.saudi || []).concat(SAUDISTATS);
BANK.ucl = (BANK.ucl || []).concat(UCLSTATS);
BANK.wc = (BANK.wc || []).concat(WCSTATS);
BANK.cwc = (BANK.cwc || []).concat(CWCSTATS);
BANK.egypt = (BANK.egypt || []).concat(EGSTATS).concat(EGEXTRA);
BANK.cwc = (BANK.cwc || []).concat(CWCSTATS2).concat(CWCSTATS3);
BANK.wc = (BANK.wc || []).concat(WCSTATS2);
BANK.cafcl = (BANK.cafcl || []).concat(CAFSTATS).concat(CAFSTATS2);
// the old clubs section is folded into the general section
BANK.general = (BANK.general || []).concat(BANK.clubs || []);

// id, Arabic name, English name, crest initials, crest colour pair
export const COMPETITIONS = [
  { id: 'egypt',      ar: 'الدوري المصري',        en: 'Egyptian League',     ini: 'EG', c1: '#c8102e', c2: '#8c0a20' },
  { id: 'saudi',      ar: 'الدوري السعودي',       en: 'Saudi League',        ini: 'SA', c1: '#0b6b3a', c2: '#084d2a' },
  { id: 'laliga',     ar: 'الدوري الإسباني',      en: 'LaLiga',              ini: 'ES', c1: '#e4002b', c2: '#b3001f' },
  { id: 'epl',        ar: 'الدوري الإنجليزي',     en: 'Premier League',      ini: 'EN', c1: '#3d195b', c2: '#38003c' },
  { id: 'seriea',     ar: 'الدوري الإيطالي',      en: 'Serie A',             ini: 'IT', c1: '#0b4ea2', c2: '#07357a' },
  { id: 'bundesliga', ar: 'الدوري الألماني',      en: 'Bundesliga',          ini: 'DE', c1: '#d20515', c2: '#8c0410' },
  { id: 'ligue1',     ar: 'الدوري الفرنسي',       en: 'Ligue 1',             ini: 'FR', c1: '#0a1f44', c2: '#0d2b5e' },
  { id: 'ucl',        ar: 'دوري أبطال أوروبا',    en: 'Champions League',    ini: 'CL', c1: '#0b2c6b', c2: '#0a2455' },
  { id: 'cafcl',      ar: 'دوري أبطال أفريقيا',   en: 'CAF Champions League',ini: 'AF', c1: '#0f7b3f', c2: '#0a5c2f' },
  { id: 'cwc',        ar: 'كأس العالم للأندية',   en: 'Club World Cup',      ini: 'CW', c1: '#c9a227', c2: '#8a6d13' },
  { id: 'wc',         ar: 'كأس العالم',           en: 'World Cup',           ini: 'WC', c1: '#c9a227', c2: '#8a6d13' },
  { id: 'players',    ar: 'أسئلة عن اللاعبين',    en: 'Questions about players', ini: 'PL', c1: '#15181d', c2: '#000000' },
  { id: 'general',    ar: 'أسئلة عامة عن كرة القدم', en: 'General football questions', ini: 'GF', c1: '#4a5568', c2: '#2d3748' },
];

export const COMP_BY_ID = Object.fromEntries(COMPETITIONS.map((c) => [c.id, c]));

export function pair(str) {
  const s = String(str);
  const i = s.indexOf('|');
  if (i === -1) return { ar: s, en: s };
  return { ar: s.slice(0, i), en: s.slice(i + 1) };
}

let uid = 0;
export function normalise(compId) {
  const raw = BANK[compId] || [];
  const seen = new Set();
  const rows = raw.filter(([q]) => {
    const key = String(q).split('|')[0].replace(/[\s؟?!.،,]/g, '');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return rows.map(([q, opts, correct, d]) => {
    const qq = pair(q);
    return {
      id: compId + '-' + (++uid),
      comp: compId,
      q: qq,
      options: opts.map(pair),
      correct,
      d: Math.max(1, Math.min(10, d || 3)),
    };
  });
}

const CACHE = {};
export function bankFor(compId) {
  if (!CACHE[compId]) {
    if (compId === 'general') {
      // the general section is every section mixed together, plus its own questions
      const own = normalise('general');
      const others = COMPETITIONS.filter((c) => c.id !== 'general').flatMap((c) => normalise(c.id));
      CACHE[compId] = own.concat(others);
    } else {
      CACHE[compId] = normalise(compId);
    }
  }
  return CACHE[compId];
}

export function countFor(compId) {
  return bankFor(compId).length;
}

// difficulty ramp for a match of n questions
function ramp(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = n === 1 ? 0.5 : i / (n - 1);
    out.push(Math.round(1.5 + p * 7.5)); // 2 -> 9
  }
  return out;
}

function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Build one question with shuffled options; keeps track of the new correct index.
export function makeQuestion(compId, difficulty, used) {
  let pool = bankFor(compId).filter((q) => !used.has(q.id));
  if (!pool.length) { used.clear(); pool = bankFor(compId); }
  const near = pool.filter((q) => Math.abs(q.d - difficulty) <= 1);
  const list = near.length ? near : pool;
  const source = list[Math.floor(Math.random() * list.length)];
  used.add(source.id);
  const order = shuffle([0, 1, 2, 3]);
  const options = order.map((i) => source.options[i]);
  const correct = order.indexOf(source.correct);
  return { ...source, options, correct, d: source.d };
}

export function buildMatch(compId, n, used) {
  const seen = used || new Set();
  const diffs = ramp(n);
  const qs = [];
  for (const d of diffs) {
    const q = makeQuestion(compId, d, seen);
    if (q) qs.push(q);
  }
  return qs;
}
