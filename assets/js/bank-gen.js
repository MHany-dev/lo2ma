// LO2MA quizzes — generated questions from season tables (champions by season).
// Every row here is a season champion I am confident about; the generator only
// builds "who won season X" questions and takes wrong options from the same
// league's other champions, so the wrong answers are always plausible.

export const C = {
  mun: ['مانشستر يونايتد', 'Manchester United'],
  bla: ['بلاكبيرن روفرز', 'Blackburn Rovers'],
  ars: ['أرسنال', 'Arsenal'],
  che: ['تشيلسي', 'Chelsea'],
  mci: ['مانشستر سيتي', 'Manchester City'],
  lei: ['ليستر سيتي', 'Leicester City'],
  liv: ['ليفربول', 'Liverpool'],
  rma: ['ريال مدريد', 'Real Madrid'],
  bar: ['برشلونة', 'Barcelona'],
  atm: ['أتلتيكو مدريد', 'Atletico Madrid'],
  dep: ['ديبورتيفو لاكورونيا', 'Deportivo La Coruna'],
  val: ['فالنسيا', 'Valencia'],
  rso: ['ريال سوسيداد', 'Real Sociedad'],
  ath: ['أتلتيك بيلباو', 'Athletic Bilbao'],
  juv: ['يوفنتوس', 'Juventus'],
  mil: ['ميلان', 'AC Milan'],
  int: ['إنتر', 'Inter Milan'],
  nap: ['نابولي', 'Napoli'],
  rom: ['روما', 'Roma'],
  laz: ['لاتسيو', 'Lazio'],
  sam: ['سامبدوريا', 'Sampdoria'],
  ver: ['فيرونا', 'Verona'],
  bay: ['بايرن ميونخ', 'Bayern Munich'],
  bvb: ['بوروسيا دورتموند', 'Borussia Dortmund'],
  wrb: ['فيردر بريمن', 'Werder Bremen'],
  stu: ['شتوتغارت', 'Stuttgart'],
  fck: ['كايزرسلاوترن', 'Kaiserslautern'],
  b04: ['باير ليفركوزن', 'Bayer Leverkusen'],
  wob: ['فولفسبورغ', 'VfL Wolfsburg'],
  psg: ['باريس سان جيرمان', 'Paris Saint-Germain'],
  om: ['مارسيليا', 'Marseille'],
  ol: ['ليون', 'Lyon'],
  asm: ['موناكو', 'Monaco'],
  losc: ['ليل', 'Lille'],
  gir: ['بوردو', 'Bordeaux'],
  nan: ['نانت', 'Nantes'],
  aux: ['أوكسير', 'Auxerre'],
  len: ['لانس', 'Lens'],
  mhsc: ['مونبلييه', 'Montpellier'],
  asse: ['سانت إتيان', 'Saint-Etienne'],
  ajax: ['أياكس', 'Ajax'],
  por: ['بورتو', 'Porto'],
  ben: ['بنفيكا', 'Benfica'],
  cel: ['سلتيك', 'Celtic'],
  ste: ['ستيوا بوخارست', 'Steaua Bucharest'],
  rsf: ['النجم الأحمر', 'Red Star Belgrade'],
  psv: ['آيندهوفن', 'PSV Eindhoven'],
  fey: ['فينورد', 'Feyenoord'],
  ham: ['هامبورغ', 'Hamburg'],
  avl: ['أستون فيلا', 'Aston Villa'],
  nfo: ['نوتنغهام فورست', 'Nottingham Forest'],
};

const T = {
  epl: {
    1993: 'mun', 1994: 'mun', 1995: 'bla', 1996: 'mun', 1997: 'mun', 1998: 'ars', 1999: 'mun',
    2000: 'mun', 2001: 'mun', 2002: 'ars', 2003: 'mun', 2004: 'ars', 2005: 'che', 2006: 'che',
    2007: 'mun', 2008: 'mun', 2009: 'mun', 2010: 'che', 2011: 'mun', 2012: 'mci', 2013: 'mun',
    2014: 'mci', 2015: 'che', 2016: 'lei', 2017: 'che', 2018: 'mci', 2019: 'mci', 2020: 'liv',
    2021: 'mci', 2022: 'mci', 2023: 'mci', 2024: 'mci',
  },
  laliga: {
    1990: 'rma', 1991: 'bar', 1992: 'bar', 1993: 'bar', 1994: 'bar', 1995: 'rma', 1996: 'atm',
    1997: 'rma', 1998: 'bar', 1999: 'bar', 2000: 'dep', 2001: 'rma', 2002: 'val', 2003: 'rma',
    2004: 'val', 2005: 'bar', 2006: 'bar', 2007: 'rma', 2008: 'rma', 2009: 'bar', 2010: 'bar',
    2011: 'bar', 2012: 'rma', 2013: 'bar', 2014: 'atm', 2015: 'bar', 2016: 'bar', 2017: 'rma',
    2018: 'bar', 2019: 'bar', 2020: 'rma', 2021: 'atm', 2022: 'rma', 2023: 'bar', 2024: 'rma',
  },
  seriea: {
    1990: 'nap', 1991: 'sam', 1992: 'mil', 1993: 'mil', 1994: 'mil', 1995: 'juv', 1996: 'mil',
    1997: 'juv', 1998: 'juv', 1999: 'mil', 2000: 'laz', 2001: 'rom', 2002: 'juv', 2003: 'juv',
    2004: 'mil', 2006: 'int', 2007: 'int', 2008: 'int', 2009: 'int', 2010: 'int', 2011: 'mil',
    2012: 'juv', 2013: 'juv', 2014: 'juv', 2015: 'juv', 2016: 'juv', 2017: 'juv', 2018: 'juv',
    2019: 'juv', 2020: 'juv', 2021: 'int', 2022: 'mil', 2023: 'nap', 2024: 'int',
  },
  bundesliga: {
    1990: 'bay', 1991: 'fck', 1992: 'stu', 1993: 'wrb', 1994: 'bay', 1995: 'bvb', 1996: 'bvb',
    1997: 'bay', 1998: 'fck', 1999: 'bay', 2000: 'bay', 2001: 'bay', 2002: 'bvb', 2003: 'bay',
    2004: 'wrb', 2005: 'bay', 2006: 'bay', 2007: 'stu', 2008: 'bay', 2009: 'wob', 2010: 'bay',
    2011: 'bvb', 2012: 'bvb', 2013: 'bay', 2014: 'bay', 2015: 'bay', 2016: 'bay', 2017: 'bay',
    2018: 'bay', 2019: 'bay', 2020: 'bay', 2021: 'bay', 2022: 'bay', 2023: 'bay', 2024: 'b04',
  },
  ligue1: {
    1990: 'om', 1991: 'om', 1992: 'om', 1994: 'psg', 1995: 'nan', 1996: 'aux', 1997: 'asm',
    1998: 'len', 1999: 'gir', 2000: 'asm', 2001: 'nan', 2002: 'ol', 2003: 'ol', 2004: 'ol',
    2005: 'ol', 2006: 'ol', 2007: 'ol', 2008: 'ol', 2009: 'gir', 2010: 'om', 2011: 'losc',
    2012: 'mhsc', 2013: 'psg', 2014: 'psg', 2015: 'psg', 2016: 'psg', 2017: 'asm', 2018: 'psg',
    2019: 'psg', 2020: 'psg', 2021: 'losc', 2022: 'psg', 2023: 'psg', 2024: 'psg',
  },
  ucl: {
    1993: 'om', 1994: 'mil', 1995: 'ajax', 1996: 'juv', 1997: 'bvb', 1998: 'rma', 1999: 'mun',
    2000: 'rma', 2001: 'bay', 2002: 'rma', 2003: 'mil', 2004: 'por', 2005: 'liv', 2006: 'bar',
    2007: 'mil', 2008: 'mun', 2009: 'bar', 2010: 'int', 2011: 'bar', 2012: 'che', 2013: 'bay',
    2014: 'rma', 2015: 'bar', 2016: 'rma', 2017: 'rma', 2018: 'rma', 2019: 'liv', 2020: 'bay',
    2021: 'che', 2022: 'rma', 2023: 'mci', 2024: 'rma',
  },
};

// season label helpers: epl uses 1992-93 style, the rest use the ending year
function label(comp, year) {
  // always an explicit two-year season, so "2010" can never be read as a calendar year
  return `${year - 1}\u2013${String(year).slice(2)}`;
}

const TEMPLATES = {
  epl: {
    ar: (s) => `من فاز بالدوري الإنجليزي الممتاز موسم ${s}؟`,
    en: (s) => `Who won the Premier League in ${s}?`,
  },
  laliga: {
    ar: (s) => `من فاز بالدوري الإسباني موسم ${s}؟`,
    en: (s) => `Who won LaLiga in ${s}?`,
  },
  seriea: {
    ar: (s) => `من فاز بالدوري الإيطالي موسم ${s}؟`,
    en: (s) => `Who won Serie A in ${s}?`,
  },
  bundesliga: {
    ar: (s) => `من فاز بالدوري الألماني موسم ${s}؟`,
    en: (s) => `Who won the Bundesliga in ${s}?`,
  },
  ligue1: {
    ar: (s) => `من فاز بالدوري الفرنسي موسم ${s}؟`,
    en: (s) => `Who won Ligue 1 in ${s}?`,
  },
  ucl: {
    ar: (s) => `من فاز بدوري أبطال أوروبا موسم ${s}؟`,
    en: (s) => `Who won the Champions League in ${s}?`,
  },
};

function difficulty(year) {
  const age = 2024 - year;
  if (age <= 4) return 3;
  if (age <= 10) return 4;
  if (age <= 18) return 5;
  if (age <= 26) return 6;
  return 7;
}

export function generated() {
  const out = {};
  for (const comp of Object.keys(T)) {
    const table = T[comp];
    const years = Object.keys(table).map(Number).sort((a, b) => a - b);
    const winners = Array.from(new Set(Object.values(table)));
    const list = [];
    years.forEach((year) => {
      const win = table[year];
      const wrong = winners.filter((w) => w !== win);
      // seeded shuffle, then take three plausible wrong answers
      let seed = year * 7919 + comp.length * 31 + 17;
      const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      const pool = wrong.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const pick = pool.slice(0, 3);
      const opts = [win, ...pick];
      // rotate the correct answer so it is not always first
      const shift = year % opts.length;
      const rotated = opts.slice(shift).concat(opts.slice(0, shift));
      const correct = rotated.indexOf(win);
      const s = label(comp, year);
      list.push([
        `${TEMPLATES[comp].ar(s)}|${TEMPLATES[comp].en(s)}`,
        rotated.map((k) => `${C[k][0]}|${C[k][1]}`),
        correct,
        difficulty(year),
      ]);
    });
    out[comp] = list;
  }
  return out;
}

// ---------------- World Cup: winners and runners-up, 1930-2022
const N = {
  uru: ['أوروغواي', 'Uruguay'],
  ita: ['إيطاليا', 'Italy'],
  ger: ['ألمانيا', 'Germany'],
  frg: ['ألمانيا الغربية', 'West Germany'],
  bra: ['البرازيل', 'Brazil'],
  eng: ['إنجلترا', 'England'],
  arg: ['الأرجنتين', 'Argentina'],
  fra: ['فرنسا', 'France'],
  esp: ['إسبانيا', 'Spain'],
  tch: ['تشيكوسلوفاكيا', 'Czechoslovakia'],
  hun: ['المجر', 'Hungary'],
  swe: ['السويد', 'Sweden'],
  ned: ['هولندا', 'Netherlands'],
  cro: ['كرواتيا', 'Croatia'],
};

const WC_WIN = {
  1930: 'uru', 1934: 'ita', 1938: 'ita', 1950: 'uru', 1954: 'frg', 1958: 'bra', 1962: 'bra',
  1966: 'eng', 1970: 'bra', 1974: 'frg', 1978: 'arg', 1982: 'ita', 1986: 'arg', 1990: 'frg',
  1994: 'bra', 1998: 'fra', 2002: 'bra', 2006: 'ita', 2010: 'esp', 2014: 'ger', 2018: 'fra',
  2022: 'arg',
};

const WC_RUN = {
  1930: 'arg', 1934: 'tch', 1938: 'hun', 1950: 'bra', 1954: 'hun', 1958: 'swe', 1962: 'tch',
  1966: 'frg', 1970: 'ita', 1974: 'ned', 1978: 'ned', 1982: 'frg', 1986: 'frg', 1990: 'arg',
  1994: 'ita', 1998: 'bra', 2002: 'ger', 2006: 'fra', 2010: 'ned', 2014: 'arg', 2018: 'cro',
  2022: 'fra',
};

const NATIONS = ['uru', 'ita', 'ger', 'bra', 'eng', 'arg', 'fra', 'esp', 'ned', 'cro', 'swe', 'hun'];

function wcDifficulty(year) {
  const age = 2024 - year;
  if (age <= 4) return 1;
  if (age <= 12) return 2;
  if (age <= 24) return 3;
  if (age <= 44) return 4;
  return 5;
}

export function worldCupGenerated() {
  const out = [];
  const years = Object.keys(WC_WIN).map(Number).sort((a, b) => a - b);
  years.forEach((year) => {
    const win = WC_WIN[year];
    // West Germany and Germany are the same team: never offer one as a wrong answer to the other
    const twin = { frg: 'ger', ger: 'frg' };
    const pool = NATIONS.filter((n) => n !== win && n !== twin[win]);
    let seed = year * 6151 + 29;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const opts = [win, pool[0], pool[1], pool[2]];
    const shift = year % 4;
    const rot = opts.slice(shift).concat(opts.slice(0, shift));
    out.push([
      `من فاز بكأس العالم ${year}؟|Who won the ${year} World Cup?`,
      rot.map((k) => `${N[k][0]}|${N[k][1]}`),
      rot.indexOf(win),
      wcDifficulty(year),
    ]);
    const run = WC_RUN[year];
    const pool2 = NATIONS.filter((n) => n !== run && n !== twin[run]);
    let s2 = year * 3571 + 11;
    const rnd2 = () => { s2 = (s2 * 1103515245 + 12345) & 0x7fffffff; return s2 / 0x7fffffff; };
    for (let i = pool2.length - 1; i > 0; i--) {
      const j = Math.floor(rnd2() * (i + 1));
      [pool2[i], pool2[j]] = [pool2[j], pool2[i]];
    }
    const opts2 = [run, pool2[0], pool2[1], pool2[2]];
    const rot2 = opts2.slice(1).concat(opts2.slice(0, 1));
    out.push([
      `من كان وصيف كأس العالم ${year}؟|Who finished as runners-up at the ${year} World Cup?`,
      rot2.map((k) => `${N[k][0]}|${N[k][1]}`),
      rot2.indexOf(run),
      Math.min(8, wcDifficulty(year) + 1),
    ]);
  });
  return out;
}
