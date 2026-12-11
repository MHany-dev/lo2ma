// LO2MA quizzes — generated part 2: runners-up and cup winners by year.
// Only seasons I can state with confidence; nothing invented.

import { C } from './bank-gen.js';

const C2 = {
  avl: ['أستون فيلا', 'Aston Villa'],
  new: ['نيوكاسل', 'Newcastle United'],
  tot: ['توتنهام', 'Tottenham'],
  lev: ['باير ليفركوزن', 'Bayer Leverkusen'],
  mon: ['موناكو', 'Monaco'],
  zen: ['زينيت', 'Zenit'],
  gal: ['غلطة سراي', 'Galatasaray'],
  sev: ['إشبيلية', 'Sevilla'],
  cor: ['كورينثيانز', 'Corinthians'],
  sao: ['ساو باولو', 'Sao Paulo'],
  int_: ['إنترناسيونال بورتو أليغري', 'Internacional (Porto Alegre)'],
  eny: ['إنييمبا', 'Enyimba'],
  hea: ['هارتس أوف أوك', 'Hearts of Oak'],
  eto: ['النجم الساحلي', 'Etoile du Sahel'],
  set: ['وفاق سطيف', 'ES Setif'],
  maz: ['مازيمبي', 'TP Mazembe'],
  sun: ['صن داونز', 'Mamelodi Sundowns'],
  wyd: ['الوداد', 'Wydad Casablanca'],
  esp: ['الترجي', 'Esperance'],
  raja: ['الرجاء', 'Raja Casablanca'],
  hil: ['الهلال', 'Al Hilal'],
  itt: ['الاتحاد', 'Al Ittihad'],
  nas: ['النصر', 'Al Nassr'],
  shb: ['الشباب', 'Al Shabab'],
  ahl: ['الأهلي', 'Al Ahli'],
  fat: ['الفتح', 'Al Fateh'],
  ahly: ['الأهلي', 'Al Ahly'],
  zam: ['الزمالك', 'Zamalek'],
};

// ---- Premier League runners-up (1992-93 .. 2023-24)
export const EPL_RUNNER = {
  1993: 'avl', 1994: 'bla', 1995: 'mun', 1996: 'new', 1997: 'new', 1998: 'mun', 1999: 'ars',
  2000: 'ars', 2001: 'ars', 2002: 'liv', 2003: 'ars', 2004: 'che', 2005: 'ars', 2006: 'mun',
  2007: 'che', 2008: 'che', 2009: 'liv', 2010: 'mun', 2011: 'che', 2012: 'mun', 2013: 'mci',
  2014: 'liv', 2015: 'mci', 2016: 'ars', 2017: 'tot', 2018: 'mun', 2019: 'liv', 2020: 'mci',
  2021: 'mun', 2022: 'liv', 2023: 'ars', 2024: 'ars',
};

// ---- Champions League runners-up (1992-93 .. 2023-24)
export const UCL_RUNNER = {
  1993: 'mil', 1994: 'bar', 1995: 'mil', 1996: 'ajax', 1997: 'juv', 1998: 'juv', 1999: 'bay',
  2000: 'val', 2001: 'val', 2002: 'lev', 2003: 'juv', 2004: 'mon', 2005: 'mil', 2006: 'ars',
  2007: 'liv', 2008: 'che', 2009: 'mun', 2010: 'bay', 2011: 'mun', 2012: 'bay', 2013: 'bvb',
  2014: 'atm', 2015: 'juv', 2016: 'atm', 2017: 'juv', 2018: 'liv', 2019: 'tot', 2020: 'psg',
  2021: 'mci', 2022: 'liv', 2023: 'int', 2024: 'bvb',
};

// ---- LaLiga runners-up (2010 .. 2024)
export const LALIGA_RUNNER = {
  2010: 'rma', 2011: 'rma', 2012: 'bar', 2013: 'rma', 2014: 'bar', 2015: 'rma', 2016: 'rma',
  2017: 'bar', 2018: 'atm', 2019: 'atm', 2020: 'bar', 2021: 'rma', 2022: 'bar', 2023: 'rma',
  2024: 'bar',
};

// ---- CAF Champions League winners (2000 .. 2024)
export const CAFCL_WIN = {
  2000: 'hea', 2001: 'ahly', 2002: 'zam', 2003: 'eny', 2004: 'eny', 2005: 'ahly', 2006: 'ahly',
  2007: 'eto', 2008: 'ahly', 2009: 'maz', 2010: 'maz', 2011: 'esp', 2012: 'ahly', 2013: 'ahly',
  2014: 'set', 2015: 'maz', 2016: 'sun', 2017: 'wyd', 2018: 'esp', 2019: 'esp', 2020: 'ahly',
  2021: 'ahly', 2022: 'wyd', 2023: 'ahly', 2024: 'ahly',
};

// ---- FIFA Club World Cup winners (2000, 2005 .. 2024)
export const CWC_WIN = {
  2000: 'cor', 2005: 'sao', 2006: 'int_', 2007: 'mil', 2008: 'mun', 2009: 'bar', 2010: 'int',
  2011: 'bar', 2012: 'cor', 2013: 'bay', 2014: 'rma', 2015: 'bar', 2016: 'rma', 2017: 'rma',
  2018: 'rma', 2019: 'liv', 2020: 'bay', 2021: 'che', 2022: 'rma', 2023: 'mci', 2024: 'rma',
};

// ---- UEFA Super Cup winners (2000 .. 2024)
export const SUPER_WIN = {
  2000: 'gal', 2001: 'liv', 2002: 'rma', 2003: 'mil', 2004: 'val', 2005: 'liv', 2006: 'sev',
  2007: 'mil', 2008: 'zen', 2009: 'bar', 2010: 'atm', 2011: 'bar', 2012: 'atm', 2013: 'bay',
  2014: 'rma', 2015: 'bar', 2016: 'rma', 2017: 'rma', 2018: 'atm', 2019: 'liv', 2020: 'bay',
  2021: 'che', 2022: 'rma', 2023: 'mci', 2024: 'rma',
};

// ---- Saudi Pro League winners (2009 .. 2024)
export const SAUDI_WIN = {
  2009: 'itt', 2010: 'hil', 2011: 'hil', 2012: 'shb', 2013: 'fat', 2014: 'nas', 2015: 'nas',
  2016: 'ahl', 2017: 'hil', 2018: 'hil', 2019: 'nas', 2020: 'hil', 2021: 'hil', 2022: 'hil',
  2023: 'itt', 2024: 'hil',
};

const NAMES = Object.assign({}, C, C2);

function seededPick(pool, seed, n) {
  const arr = pool.slice();
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, n);
}

function build(table, all, arTpl, enTpl, diffFn, seedBase) {
  const years = Object.keys(table).map(Number).sort((a, b) => a - b);
  return years.map((year) => {
    const win = table[year];
    const wrong = seededPick(all.filter((k) => k !== win), year * 977 + seedBase, 3);
    const opts = [win, ...wrong];
    const shift = year % opts.length;
    const rot = opts.slice(shift).concat(opts.slice(0, shift));
    return [
      `${arTpl(year)}|${enTpl(year)}`,
      rot.map((k) => `${NAMES[k][0]}|${NAMES[k][1]}`),
      rot.indexOf(win),
      diffFn(year),
    ];
  });
}

const ageDiff = (year) => {
  const age = 2024 - year;
  if (age <= 4) return 3;
  if (age <= 10) return 4;
  if (age <= 18) return 5;
  if (age <= 26) return 6;
  return 7;
};

const allKeys = (t) => Array.from(new Set(Object.values(t)));

export function moreGenerated() {
  return {
    epl: build(EPL_RUNNER, allKeys(EPL_RUNNER),
      (y) => `من كان وصيف الدوري الإنجليزي موسم ${y - 1}-${String(y).slice(2)}؟`,
      (y) => `Who finished second in the Premier League in ${y - 1}-${String(y).slice(2)}?`,
      ageDiff, 13),
    ucl: build(UCL_RUNNER, allKeys(UCL_RUNNER),
      (y) => `من خسر نهائي دوري أبطال أوروبا موسم ${y - 1}-${String(y).slice(2)}؟`,
      (y) => `Who lost the Champions League final in ${y - 1}-${String(y).slice(2)}?`,
      ageDiff, 29),
    laliga: build(LALIGA_RUNNER, Array.from(new Set([...allKeys(LALIGA_RUNNER), 'val', 'sev', 'dep', 'rso'])),
      (y) => `من كان وصيف الدوري الإسباني موسم ${y - 1}-${String(y).slice(2)}؟`,
      (y) => `Who finished second in LaLiga in ${y - 1}-${String(y).slice(2)}?`,
      ageDiff, 7),
    cafcl: build(CAFCL_WIN, allKeys(CAFCL_WIN),
      (y) => `من فاز بدوري أبطال أفريقيا عام ${y}؟`,
      (y) => `Who won the CAF Champions League in ${y}?`,
      ageDiff, 41),
    cwc: build(CWC_WIN, allKeys(CWC_WIN),
      (y) => `من فاز بكأس العالم للأندية عام ${y}؟`,
      (y) => `Who won the Club World Cup in ${y}?`,
      ageDiff, 53),
    supercup: build(SUPER_WIN, allKeys(SUPER_WIN),
      (y) => `من فاز بكأس السوبر الأوروبي عام ${y}؟`,
      (y) => `Who won the UEFA Super Cup in ${y}?`,
      ageDiff, 61),
    saudi: build(SAUDI_WIN, allKeys(SAUDI_WIN),
      (y) => `من فاز بالدوري السعودي موسم ${y - 1}-${String(y).slice(2)}؟`,
      (y) => `Who won the Saudi league in ${y - 1}-${String(y).slice(2)}?`,
      ageDiff, 71),
  };
}
