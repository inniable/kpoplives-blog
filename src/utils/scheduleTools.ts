import type { Lang } from './i18n';

export interface ArticleTimeChip {
  hhmm: string;
  label: string;
  tz: 'KST' | 'JST';
}

export interface CalendarEventItem {
  title: string;
  date: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD (inclusive for multi-day)
  time?: string; // HH:MM in Asia/Seoul (UTC+9)
  tz?: 'KST' | 'JST';
  allDay: boolean;
}

const MONTHS: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

const ES_MONTHS: Record<string, number> = {
  ene: 1, enero: 1,
  feb: 2, febrero: 2,
  mar: 3, marzo: 3,
  abr: 4, abril: 4,
  may: 5, mayo: 5,
  jun: 6, junio: 6,
  jul: 7, julio: 7,
  ago: 8, agosto: 8,
  sep: 9, sept: 9, septiembre: 9,
  oct: 10, octubre: 10,
  nov: 11, noviembre: 11,
  dic: 12, diciembre: 12,
};

const PHASE_RULES: Array<{ re: RegExp; labels: Record<Lang, string> }> = [
  { re: /\b(?:1st|first|wave\s*1)\s+lineup\b/i, labels: { en: '1st Lineup', ko: '1차 라인업', jp: '第1弾ラインナップ', es: '1.ª alineación' } },
  { re: /\b(?:2nd|second|wave\s*2)\s+lineup\b/i, labels: { en: '2nd Lineup', ko: '2차 라인업', jp: '第2弾ラインナップ', es: '2.ª alineación' } },
  { re: /\bfc\s*\+\s*cd|cd\s*buyer\s*lottery\b/i, labels: { en: 'FC + CD Lottery', ko: 'FC·CD 선예매 추첨', jp: 'FC・CD購入者先行抽選', es: 'Sorteo FC + CD' } },
  { re: /\bmobile\s+lottery|mobile\s+pre/i, labels: { en: 'Mobile Lottery', ko: '모바일 선행 추첨', jp: 'モバイル先行抽選', es: 'Sorteo móvil' } },
  { re: /\bfc\s+lottery|fanclub\s+lottery|fanclub\s+pre|membership\s+pre/i, labels: { en: 'Fanclub Pre-sale', ko: '팬클럽 선예매', jp: 'FC先行抽選', es: 'Preventa Fanclub' } },
  { re: /\bgeneral\s+sale|public\s+on-?sale|general\s+ticketing/i, labels: { en: 'General Sale', ko: '일반 예매', jp: '一般発売', es: 'Venta general' } },
  { re: /\bpre-?order\b/i, labels: { en: 'Pre-order', ko: '예약 판매', jp: '予約開始', es: 'Preventa' } },
  { re: /\bpre-?sale|ticket\s+lottery|lottery\s+(?:open|window|application|deadline)/i, labels: { en: 'Ticket Pre-sale / Lottery', ko: '티켓 선예매·추첨', jp: 'チケット先行・抽選', es: 'Preventa / Sorteo' } },
  { re: /\blivestream\s+pass|coupang\s+play|stream\s+sales?/i, labels: { en: 'Livestream Pass', ko: '생중계 예매', jp: '配信チケット販売', es: 'Pase de transmisión' } },
  { re: /\bvoting\s+(?:close|closes|end|ends|deadline)|round\s*1\s+voting\s+close|final\s+voting/i, labels: { en: 'Voting Deadline', ko: '투표 마감', jp: '投票締切', es: 'Cierre de votación' } },
  { re: /\bround\s*2\s+voting|second\s+round\s+voting/i, labels: { en: 'Round 2 Voting', ko: '2차 투표', jp: '2次投票', es: 'Votación ronda 2' } },
  { re: /\bround\s*1\s+voting|voting\s+(?:open|opens|starts?|begins?)/i, labels: { en: 'Voting Opens', ko: '투표 오픈', jp: '投票開始', es: 'Inicio de votación' } },
  { re: /\bvoting\b/i, labels: { en: 'Fan Voting', ko: '팬 투표', jp: 'ファン投票', es: 'Votación fan' } },
  { re: /\bdischarge|completed\s+military/i, labels: { en: 'Military Discharge', ko: '전역 예정일', jp: '除隊予定', es: 'Baja militar' } },
  { re: /\benlist|military\s+service|entered\s+military/i, labels: { en: 'Enlistment Date', ko: '입대 일정', jp: '入隊日程', es: 'Alistamiento' } },
  { re: /\bphysical\s+(?:album|release)|cd\s+release/i, labels: { en: 'Physical Release', ko: '음반 발매', jp: 'CD発売', es: 'Lanzamiento físico' } },
  { re: /\btrailer|teaser/i, labels: { en: 'Trailer / Teaser', ko: '티저·트레일러', jp: 'ティザー・予告', es: 'Tráiler / Teaser' } },
  { re: /\bsingle\s+release|digital\s+single|surprise-?released|global\s+link\s+push|release|drops?\b/i, labels: { en: 'Release', ko: '음원 발매', jp: 'リリース', es: 'Lanzamiento' } },
  { re: /\bweekend\s*1\b/i, labels: { en: 'Weekend 1', ko: '위켄드 1', jp: 'ウィークエンド1', es: 'Fin de semana 1' } },
  { re: /\bweekend\s*2\b/i, labels: { en: 'Weekend 2', ko: '위켄드 2', jp: 'ウィークエンド2', es: 'Fin de semana 2' } },
  { re: /\bfinale|final\s+show|final\s+night|day\s*2\b/i, labels: { en: 'Finale / Day 2', ko: '파이널·2일차', jp: 'ファイナル・2日目', es: 'Final / Día 2' } },
  { re: /\bopening\s+night|day\s*1\b/i, labels: { en: 'Opening / Day 1', ko: '첫날·1일차', jp: '初日・1日目', es: 'Estreno / Día 1' } },
  { re: /\bceremony|awards?\s+night|red\s+carpet|live\s+show|broadcast|airing|airs\b/i, labels: { en: 'Main Broadcast / Show', ko: '본식·생방송', jp: '本番・生放送', es: 'Show principal' } },
  { re: /\bsapporo\b/i, labels: { en: 'Sapporo Show', ko: '삿포로 공연', jp: '札幌公演', es: 'Show en Sapporo' } },
  { re: /\btokyo\s+dome\b/i, labels: { en: 'Tokyo Dome', ko: '도쿄돔 공연', jp: '東京ドーム公演', es: 'Tokyo Dome' } },
  { re: /\bkyocera\s+dome\b/i, labels: { en: 'Kyocera Dome Osaka', ko: '교세라돔 오사카', jp: '京セラドーム大阪', es: 'Kyocera Dome Osaka' } },
  { re: /\bbelluna\s+dome\b/i, labels: { en: 'Belluna Dome', ko: '베루나돔 공연', jp: 'ベルーナドーム公演', es: 'Belluna Dome' } },
  { re: /\bfukuoka\b/i, labels: { en: 'Fukuoka Show', ko: '후쿠오카 공연', jp: '福岡公演', es: 'Show en Fukuoka' } },
  { re: /\bnagoya\b/i, labels: { en: 'Nagoya Show', ko: '나고야 공연', jp: '名古屋公演', es: 'Show en Nagoya' } },
  { re: /\bosaka\b/i, labels: { en: 'Osaka Show', ko: '오사카 공연', jp: '大阪公演', es: 'Show en Osaka' } },
  { re: /\bgocheok\b/i, labels: { en: 'Gocheok Sky Dome', ko: '고척스카이돔', jp: '高尺スカイドーム', es: 'Gocheok Sky Dome' } },
  { re: /\bmufg|national\s+stadium\b/i, labels: { en: 'Japan National Stadium', ko: '도쿄 국립경기장', jp: '国立競技場公演', es: 'Estadio Nacional Japón' } },
  { re: /\baichi\b/i, labels: { en: 'Aichi Showcase', ko: '아이치 쇼케이스', jp: '愛知ショーケース', es: 'Showcase en Aichi' } },
  { re: /\bshowcase\b/i, labels: { en: 'Showcase', ko: '쇼케이스', jp: 'ショーケース', es: 'Showcase' } },
  { re: /\bticket|apply|application|registration|entries\b/i, labels: { en: 'Tickets / Entry', ko: '티켓·응모 일정', jp: 'チケット・受付', es: 'Entradas / Registro' } },
  { re: /\blineup|announce|revealed|unveiled|confirmed\b/i, labels: { en: 'Announcement', ko: '공식 발표', jp: '公式発表', es: 'Anuncio oficial' } },
  { re: /\bnew\s+year'?s?\s+eve|countdown\b/i, labels: { en: "New Year's Eve Show", ko: '연말 카운트다운', jp: '年越しライブ', es: 'Show de Nochevieja' } },
];

const FALLBACK_STAGE: Record<Lang, string> = {
  en: 'Key Date',
  ko: '주요 일정',
  jp: '注目日程',
  es: 'Fecha clave',
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function to24h(hourStr: string, minStr: string | undefined, ampm: string | undefined): string | null {
  let h = parseInt(hourStr, 10);
  const m = minStr ? parseInt(minStr, 10) : 0;
  if (Number.isNaN(h) || Number.isNaN(m) || m < 0 || m > 59) return null;
  if (ampm) {
    const ap = ampm.toUpperCase();
    if (h < 1 || h > 12) return null;
    if (ap === 'AM') h = h === 12 ? 0 : h;
    if (ap === 'PM') h = h === 12 ? 12 : h + 12;
  } else {
    if (h < 0 || h > 23) return null;
  }
  return `${pad2(h)}:${pad2(m)}`;
}

function formatTimeLabel(hhmm: string, tz: 'KST' | 'JST'): string {
  return `${hhmm} ${tz}`;
}

function extractTimeFromText(
  text: string,
  fallbackTz?: 'KST' | 'JST',
  allowBareAmPm = false
): { time: string; tz: 'KST' | 'JST' } | null {
  if (!text) return null;

  // 1) Time range with shared AM/PM + explicit KST/JST: e.g. "5:25–9:00 AM JST"
  const rangeExplicit = text.match(
    /\b(\d{1,2})(?::(\d{2}))?\s*[–~-]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*(?:\/\s*(?:KST|JST)\s*)?(KST|JST)\b/i
  );
  if (rangeExplicit) {
    const sh = parseInt(rangeExplicit[1], 10);
    const sm = rangeExplicit[2];
    const eh = parseInt(rangeExplicit[3], 10);
    const ap = rangeExplicit[5].toUpperCase();
    // Inherit AM/PM if start <= end (e.g. 5:25–9:00 AM); otherwise flip (e.g. 11:00–2:00 PM -> 11:00 AM)
    const startAp = sh <= eh ? ap : ap === 'PM' ? 'AM' : 'PM';
    const hhmm = to24h(rangeExplicit[1], sm, startAp);
    if (hhmm) {
      return { time: hhmm, tz: rangeExplicit[6].toUpperCase() === 'JST' ? 'JST' : 'KST' };
    }
  }

  // 2) Standard explicit KST/JST time: e.g. "8:50 PM KST", "20:50 JST/KST", "2:00 PM KST"
  // Also handle paired show times like "Feb 20 (Sat) 6:00 PM & Feb 21 (Sun) 5:00 PM KST" -> take first show (18:00 KST).
  const explicit = text.match(/\b(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*(AM|PM)?\s*(KST|JST)\b/i);
  if (explicit && (explicit[2] || explicit[3])) {
    const expTz: 'KST' | 'JST' = explicit[4].toUpperCase() === 'JST' ? 'JST' : 'KST';
    const before = text.slice(0, explicit.index ?? 0);
    const earlierShow = before.match(/\b(\d{1,2}):(\d{2})\s*(AM|PM)\b/i);
    if (earlierShow && /[&/,]/.test(before.slice((earlierShow.index ?? 0) + earlierShow[0].length))) {
      const eh = to24h(earlierShow[1], earlierShow[2], earlierShow[3]);
      if (eh) return { time: eh, tz: expTz };
    }
    const hhmm = to24h(explicit[1], explicit[2], explicit[3]);
    if (hhmm) {
      return { time: hhmm, tz: expTz };
    }
  }

  // 3) If column header explicitly declares KST/JST (and column is NOT EST/PST/etc.), allow AM/PM or 24h HH:MM
  if (fallbackTz && allowBareAmPm) {
    // Strip parenthetical side notes like "(Evening ceremony; booths open ~1–2 PM)" so side booth hours don't become main showtime
    const cleaned = text.replace(/\([^)]*(?:booth|approx|tentative)[^)]*\)/gi, ' ');
    const rangeBare = cleaned.match(/\b(\d{1,2})(?::(\d{2}))?\s*[–~-]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\b/i);
    if (rangeBare && (rangeBare[2] || rangeBare[4])) {
      const sh = parseInt(rangeBare[1], 10);
      const eh = parseInt(rangeBare[3], 10);
      const ap = rangeBare[5].toUpperCase();
      const startAp = sh <= eh ? ap : ap === 'PM' ? 'AM' : 'PM';
      const hhmm = to24h(rangeBare[1], rangeBare[2], startAp);
      if (hhmm) return { time: hhmm, tz: fallbackTz };
    }

    const ampmBare = cleaned.match(/(?<![–~-])\b(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*(AM|PM)\b/i);
    if (ampmBare) {
      const hhmm = to24h(ampmBare[1], ampmBare[2], ampmBare[3]);
      if (hhmm) return { time: hhmm, tz: fallbackTz };
    }

    const hhmm24 = cleaned.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
    if (hhmm24) {
      const hhmm = to24h(hhmm24[1], hhmm24[2], undefined);
      if (hhmm) return { time: hhmm, tz: fallbackTz };
    }
  }

  return null;
}

function getHeaderTz(headerCell: string): { tz?: 'KST' | 'JST'; isForeignTzCol: boolean } {
  const h = headerCell || '';
  const hasKst = /\bKST\b/i.test(h);
  const hasJst = /\bJST\b/i.test(h);
  const hasForeign = /\b(EST|EDT|PST|PDT|CST|CDT|MST|MDT|CET|CEST|UTC|GMT|LOCAL)\b/i.test(h);
  if (hasJst && !hasKst) return { tz: 'JST', isForeignTzCol: false };
  if (hasKst && !hasJst) return { tz: 'KST', isForeignTzCol: false };
  if (hasJst && hasKst) {
    return { tz: h.search(/\bJST\b/i) <= h.search(/\bKST\b/i) ? 'JST' : 'KST', isForeignTzCol: false };
  }
  return { tz: undefined, isForeignTzCol: hasForeign };
}

export function extractKstTimes(enBody: string): ArticleTimeChip[] {
  const seen = new Set<string>();
  const out: ArticleTimeChip[] = [];

  // Capture start times from ranges like "5:25–9:00 AM JST"
  const rangeRe = /\b(\d{1,2})(?::(\d{2}))?\s*[–~-]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*(?:\([^)]{0,18}\)\s*)?(KST|JST)\b/gi;
  let rm: RegExpExecArray | null;
  while ((rm = rangeRe.exec(enBody)) !== null) {
    const sh = parseInt(rm[1], 10);
    const eh = parseInt(rm[3], 10);
    const ap = rm[5].toUpperCase();
    const startAp = sh <= eh ? ap : ap === 'PM' ? 'AM' : 'PM';
    const hhmm = to24h(rm[1], rm[2], startAp);
    if (!hhmm) continue;
    const tz = rm[6].toUpperCase() === 'JST' ? 'JST' : 'KST';
    const key = `${hhmm}-${tz}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push({ hhmm, label: formatTimeLabel(hhmm, tz), tz });
    }
  }

  const re = /\b(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?\s*(?:\([^)]{0,18}\)\s*)?(KST|JST)\b/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(enBody)) !== null) {
    const [, hStr, minStr, ampm, tzRaw] = m;
    if (!minStr && !ampm) continue;
    const hhmm = to24h(hStr, minStr, ampm);
    if (!hhmm) continue;
    const tz = tzRaw.toUpperCase() === 'JST' ? 'JST' : 'KST';
    const key = `${hhmm}-${tz}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ hhmm, label: formatTimeLabel(hhmm, tz), tz });
  }
  out.sort((a, b) => a.hhmm.localeCompare(b.hhmm));
  return out.slice(0, 6);
}

function isScheduleArticle(id: string, title: string, tags: string[], _timesCount: number): boolean {
  if (/(billboard-global-200|touring-report|column$|winners-list|profile$|instagram-accounts|official-handles)/i.test(id)) return false;
  const hay = `${id} ${tags.join(' ')}`.toLowerCase();
  return /\b(tour|ticket|tickets|comeback|schedule|calendar|awards|gayo|kohaku|festival|concert|showcase|preorder|pre-order|lineup|broadcast|encore|dome|stadium|zepp|arena|coachella|seasons-greetings)\b/.test(hay);
}

function stripMd(s: string): string {
  return s
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/<\/?(?:a|div|span|img|br|em|strong|p|ul|li|code|details|summary)\b[^>]*>/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function guessYear(postTitle: string, pubDate: Date, month: number): number {
  const pubYear = pubDate.getUTCFullYear();
  const pubMonth = pubDate.getUTCMonth() + 1;
  // Year-rollover safety: in Nov/Dec, unqualified Jan–Mar dates point to the upcoming year
  // even when the title also mentions the current year (e.g. "Winter Cup 2026 ... & 2027 Schedule").
  if (pubMonth >= 11 && month <= 3) return pubYear + 1;
  const titleYearMatch = postTitle.match(/\b(202[6-9])\b/);
  if (titleYearMatch) {
    const ty = parseInt(titleYearMatch[1], 10);
    if (ty === pubYear + 1 && month >= 11 && pubMonth >= 11) return pubYear;
    return ty;
  }
  return pubYear;
}

function validYmd(y: number, m: number, d: number): string | null {
  if (y < 2026 || y > 2029 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

const EN_DATE_CELL_RE =
  /(?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*\.?,?\s+)?(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})(?:\s*\([A-Za-z]{2,3}\))?(?:\s*[–-]\s*(?:[A-Za-z]+\.?\s+)?(\d{1,2})(?:\s*\([A-Za-z]{2,3}\))?)?(?:,?\s*(202[6-9]))?/i;

function isTimeOnlyCol(s: string): boolean {
  if (!s) return true;
  if (/^[—–-]+$/.test(s.trim())) return true;
  if (/^\d{1,2}:\d{2}\s*(?:\/\s*\d{1,2}:\d{2})?(?:\s*(?:KST|JST|EST|PST|CST|CET|UTC))?$/i.test(s.trim())) return true;
  if (/^\d{1,2}(:\d{2})?\s*(AM|PM)?\s*(?:\/\s*\d{1,2}(:\d{2})?\s*(AM|PM)?)?\s*(EST|PST|CST|CET|KST|JST|UTC)$/i.test(s.trim())) return true;
  if (/^(TBA|TBD|Check official notice|Evening|Daytime)$/i.test(s.trim())) return true;
  return /\b(\d{1,2}(:\d{2})?\s*(AM|PM)?|EST|PST|KST|JST|UTC)\b/i.test(s) &&
    !/[A-Za-z]{5,}\s+[A-Za-z]{5,}/.test(
      s.replace(/\b(January|February|March|April|August|September|October|November|December|Evening|Daytime|Local|Opening|Night|Doors|Start)\b/gi, '')
    );
}

function parseEnTableDate(cell: string, title: string, pubDate: Date): { date: string; endDate?: string } | null {
  const dm = cell.match(EN_DATE_CELL_RE);
  if (!dm) return null;
  const month = MONTHS[dm[1].toLowerCase()];
  const day = parseInt(dm[2], 10);
  let endDay = dm[3] ? parseInt(dm[3], 10) : undefined;
  // Also catch explicit same-month range after inline time, e.g. "Jan 5 (3:00 PM KST) – Jan 11 (11:59 PM KST)"
  if (!endDay) {
    const afterRe = new RegExp(
      `\\([^)]{0,24}\\)\\s*[–-]\\s*${dm[1].slice(0, 3)}[a-z]*\\.?\\s+(\\d{1,2})\\b`,
      'i'
    );
    const afterMatch = cell.match(afterRe);
    if (afterMatch) endDay = parseInt(afterMatch[1], 10);
  }
  // Prefer any explicit 4-digit year in the cell (handles "Jan 5, 15, 22, 26, 2027")
  const cellYearMatch = cell.match(/\b(202[6-9])\b/);
  const year = dm[4]
    ? parseInt(dm[4], 10)
    : cellYearMatch
      ? parseInt(cellYearMatch[1], 10)
      : guessYear(title, pubDate, month);
  const date = validYmd(year, month, day);
  if (!date) return null;
  const endDate = endDay && endDay > day ? validYmd(year, month, endDay) ?? undefined : undefined;
  return { date, endDate };
}

function parseLocalizedDateCell(cell: string, lang: Lang, title: string, pubDate: Date): string | null {
  // Check ISO YYYY-MM-DD first
  const iso = cell.match(/\b(202[6-9])[-/.](\d{1,2})[-/.](\d{1,2})\b/);
  if (iso) return validYmd(parseInt(iso[1], 10), parseInt(iso[2], 10), parseInt(iso[3], 10));

  if (lang === 'ko') {
    const m = cell.match(/(?:(202[6-9])\s*년\s*)?(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
    if (m) {
      const month = parseInt(m[2], 10);
      const year = m[1] ? parseInt(m[1], 10) : guessYear(title, pubDate, month);
      return validYmd(year, month, parseInt(m[3], 10));
    }
  }
  if (lang === 'jp') {
    const m = cell.match(/(?:(202[6-9])\s*年\s*)?(\d{1,2})\s*月\s*(\d{1,2})\s*日/);
    if (m) {
      const month = parseInt(m[2], 10);
      const year = m[1] ? parseInt(m[1], 10) : guessYear(title, pubDate, month);
      return validYmd(year, month, parseInt(m[3], 10));
    }
  }
  if (lang === 'es') {
    const m = cell.match(/(\d{1,2})(?:\s*[-–]\s*\d{1,2})?\s+de\s+(enero|ene|febrero|feb|marzo|mar|abril|abr|mayo|may|junio|jun|julio|jul|agosto|ago|septiembre|sep|sept|octubre|oct|noviembre|nov|diciembre|dic)\b(?:\s+de\s+(202[6-9]))?/i);
    if (m) {
      const month = ES_MONTHS[m[2].toLowerCase()];
      const year = m[3] ? parseInt(m[3], 10) : guessYear(title, pubDate, month);
      return validYmd(year, month, parseInt(m[1], 10));
    }
  }
  // Fallback numeric M/D or EN month
  const en = parseEnTableDate(cell, title, pubDate);
  if (en) return en.date;
  const slash = cell.match(/\b(\d{1,2})\/(\d{1,2})(?:\s*[–-]\s*\d{1,2})?\b/);
  if (slash) {
    const month = parseInt(slash[1], 10);
    const day = parseInt(slash[2], 10);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return validYmd(guessYear(title, pubDate, month), month, day);
    }
  }
  return null;
}

function isSepRow(cols: string[]): boolean {
  return cols.length > 0 && cols.every((c) => /^:?-+:?$/.test(c.replace(/\s/g, '')));
}

function parseLocalizedTableMap(body: string, lang: Lang, title: string, pubDate: Date): Map<string, string[]> {
  const map = new Map<string, string[]>();
  if (!body) return map;
  const lines = body.split('\n');
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    if (!line.trim().startsWith('|')) continue;
    const cols = line.split('|').slice(1, -1).map((c) => stripMd(c));
    if (cols.length < 2) continue;
    if (isSepRow(cols)) continue;
    // Skip table header row (immediately followed by | :--- | separator line)
    if (li + 1 < lines.length && lines[li + 1].trim().startsWith('|')) {
      const nextCols = lines[li + 1].split('|').slice(1, -1).map((c) => stripMd(c));
      if (isSepRow(nextCols)) continue;
    }

    let dateIdx = -1;
    let dateKey: string | null = null;
    for (let i = 0; i < Math.min(cols.length, 3); i++) {
      if (cols[i].length > 48) continue;
      const parsed = parseLocalizedDateCell(cols[i], lang, title, pubDate);
      if (parsed) {
        dateIdx = i;
        dateKey = parsed;
        break;
      }
    }
    if (dateIdx === -1 || !dateKey) continue;

    const textCols = cols
      .filter((_, i) => i !== dateIdx)
      .filter((c) => c && !isTimeOnlyCol(c) && !/^(?:\d{1,2}:\d{2}|개장|시작|開場|開演|Puertas|Inicio)/i.test(c));
    if (textCols.length === 0) continue;

    const first = textCols[0].slice(0, 56);
    const second = textCols[1] && textCols[1] !== first ? textCols[1].slice(0, 68) : '';
    const summary = second ? `${first} · ${second}` : first;
    if (!summary || summary.length < 2) continue;

    const list = map.get(dateKey) || [];
    list.push(summary);
    map.set(dateKey, list);
  }
  return map;
}

function parseTableEvents(enBody: string, title: string, pubDate: Date): CalendarEventItem[] {
  const lines = enBody.split('\n');
  const events: CalendarEventItem[] = [];
  let activeHeaders: string[] = [];

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    if (!line.trim().startsWith('|')) {
      activeHeaders = [];
      continue;
    }
    const cols = line.split('|').slice(1, -1).map((c) => stripMd(c));
    if (cols.length < 3) continue;
    if (isSepRow(cols)) continue;
    // Capture & skip table header row
    if (li + 1 < lines.length && lines[li + 1].trim().startsWith('|')) {
      const nextCols = lines[li + 1].split('|').slice(1, -1).map((c) => stripMd(c));
      if (isSepRow(nextCols)) {
        activeHeaders = cols;
        continue;
      }
    }

    // Detect date column across cols 0, 1, or 2 — require the cell to be concise date-like text (not a long bio paragraph!)
    let dateIdx = -1;
    let parsedDate: { date: string; endDate?: string } | null = null;
    for (let i = 0; i < Math.min(cols.length, 3); i++) {
      if (cols[i].length > 56) continue;
      const p = parseEnTableDate(cols[i], title, pubDate);
      if (p) {
        dateIdx = i;
        parsedDate = p;
        break;
      }
    }
    if (dateIdx === -1 || !parsedDate) continue;

    // Extract time from the date cell FIRST (fixes "(20:50 KST)" / "(8:50 PM KST)" / "5:25–9:00 AM JST"),
    // then fall back to other non-EST/PST columns, using column header timezone when needed.
    const colOrder = [dateIdx, ...cols.map((_, i) => i).filter((i) => i !== dateIdx)];
    let time: string | undefined;
    let tz: 'KST' | 'JST' | undefined;

    for (const idx of colOrder) {
      const headerInfo = getHeaderTz(activeHeaders[idx] || '');
      if (headerInfo.isForeignTzCol) continue;
      const found = extractTimeFromText(cols[idx], headerInfo.tz, Boolean(headerInfo.tz));
      if (found) {
        time = found.time;
        tz = found.tz;
        break;
      }
    }

    if (!time) {
      // Check "Doors / Start (JST)" style cell: e.g. "15:00 / 17:00"
      const rowJoined = cols
        .filter((_, i) => !getHeaderTz(activeHeaders[i] || '').isForeignTzCol)
        .join(' ');
      const pairMatch = rowJoined.match(/\b\d{1,2}:\d{2}\s*\/\s*(\d{1,2}):(\d{2})\b/);
      if (pairMatch) {
        const hhmm = to24h(pairMatch[1], pairMatch[2], undefined);
        if (hhmm) {
          time = hhmm;
          tz = /\bJST\b|japan|tokyo|osaka|sapporo|fukuoka|nagoya|kobe|kyocera|belluna/i.test(title + ' ' + rowJoined) ? 'JST' : 'KST';
        }
      }
    }

    const textCols = cols
      .filter((_, i) => i !== dateIdx)
      .filter((c) => c && !isTimeOnlyCol(c));
    const who = (textCols[0] || '').slice(0, 60);
    const what = (textCols[1] || '').slice(0, 72);
    const summary = what && what !== who ? `${who}: ${what}` : who;
    if (!summary || summary.length < 3) continue;

    events.push({
      title: summary,
      date: parsedDate.date,
      endDate: parsedDate.endDate,
      time,
      tz,
      allDay: !time,
    });
  }
  return events;
}

function shortSubject(rawTitle: string): string {
  return rawTitle
    .split(/[—:｜|]/)[0]
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 44);
}

function detectPhase(context: string, lang: Lang): string {
  for (const rule of PHASE_RULES) {
    if (rule.re.test(context)) return rule.labels[lang];
  }
  return FALLBACK_STAGE[lang];
}

function shortDateLabel(ymd: string, lang: Lang): string {
  const m = parseInt(ymd.slice(5, 7), 10);
  const d = parseInt(ymd.slice(8, 10), 10);
  if (lang === 'ko') return `${m}월 ${d}일`;
  if (lang === 'jp') return `${m}月${d}日`;
  return `${m}/${d}`;
}

function parsePrimarySentenceEvents(
  enBody: string,
  enTitle: string,
  locTitle: string,
  lang: Lang
): Array<CalendarEventItem & { phaseKey: string; enContext: string }> {
  const events: Array<CalendarEventItem & { phaseKey: string; enContext: string }> = [];
  const baseSubject = shortSubject(locTitle || enTitle);
  const re = /(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?,?\s*(202[6-9])(?:[^.\n]{0,45}?\b(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?\s*(KST|JST)\b)?/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(enBody)) !== null) {
    const month = MONTHS[m[1].toLowerCase()];
    const day = parseInt(m[2], 10);
    const endDay = m[3] ? parseInt(m[3], 10) : undefined;
    const year = parseInt(m[4], 10);
    const date = validYmd(year, month, day);
    if (!date) continue;
    const endDate = endDay && endDay > day ? validYmd(year, month, endDay) ?? undefined : undefined;
    let time: string | undefined;
    let tz: 'KST' | 'JST' | undefined;
    if (m[5] && (m[6] || m[7]) && m[8]) {
      const hhmm = to24h(m[5], m[6], m[7]);
      if (hhmm) {
        time = hhmm;
        tz = m[8].toUpperCase() === 'JST' ? 'JST' : 'KST';
      }
    }

    // Grab concise surrounding clause (~140 chars) to distinguish stages/phases!
    const ctxStart = Math.max(0, enBody.lastIndexOf('\n', m.index) + 1, m.index - 80);
    const nextNl = enBody.indexOf('\n', m.index);
    const ctxEnd = Math.min(nextNl === -1 ? enBody.length : nextNl, m.index + m[0].length + 80);
    const enContext = stripMd(enBody.slice(ctxStart, ctxEnd));
    const phaseLabel = detectPhase(enContext, lang);

    events.push({
      title: `${baseSubject} — ${phaseLabel}`,
      phaseKey: phaseLabel,
      enContext,
      date,
      endDate,
      time,
      tz,
      allDay: !time,
    });
  }
  return events;
}

export function splitMarkdownByLang(rawBody: string): Record<Lang, string> {
  const sections: Record<Lang, string> = { en: '', ko: '', jp: '', es: '' };
  const parts = (rawBody || '').split(/(<!--\s*(?:ko|jp|ja|es)\s*-->)/i);
  let cur: Lang = 'en';
  for (const part of parts) {
    const marker = part.match(/^<!--\s*(ko|jp|ja|es)\s*-->$/i);
    if (marker) {
      const raw = marker[1].toLowerCase();
      cur = raw === 'ja' ? 'jp' : (raw as Lang);
      continue;
    }
    sections[cur] += part;
  }
  return sections;
}

export function extractScheduleData(params: {
  id: string;
  title: string;
  locTitle?: string;
  lang?: Lang;
  tags: string[];
  pubDate: Date;
  enBody: string;
  langBody?: string;
  summaryEn?: string;
}): { times: ArticleTimeChip[]; events: CalendarEventItem[] } {
  const { id, title, tags, pubDate, enBody, summaryEn } = params;
  const lang: Lang = params.lang || 'en';
  const locTitle = params.locTitle || title;
  const langBody = params.langBody || enBody;

  const searchBlob = `${summaryEn || ''}\n${enBody}`;
  const times = extractKstTimes(searchBlob);
  if (!isScheduleArticle(id, title, tags, times.length)) {
    return { times, events: [] };
  }

  const pubCutoff = new Date(pubDate.getTime() - 2 * 86400_000).toISOString().slice(0, 10);
  const rawTable = parseTableEvents(enBody, title, pubDate);
  const locTableMap = lang !== 'en' ? parseLocalizedTableMap(langBody, lang, locTitle, pubDate) : new Map<string, string[]>();
  const locDateCursor = new Map<string, number>();

  let finalEvents: CalendarEventItem[];

  if (rawTable.length > 0) {
    const seen = new Set<string>();
    const deduped: CalendarEventItem[] = [];
    for (const ev of rawTable) {
      if (ev.date < pubCutoff) continue;
      let evTitle = ev.title;
      if (lang !== 'en') {
        const locRows = locTableMap.get(ev.date);
        const curIdx = locDateCursor.get(ev.date) || 0;
        if (locRows && locRows[curIdx]) {
          evTitle = locRows[curIdx];
          locDateCursor.set(ev.date, curIdx + 1);
        } else {
          // Localized fallback using phase detection + short localized subject
          const phase = detectPhase(ev.title, lang);
          evTitle = `${shortSubject(locTitle)} — ${phase}`;
        }
      }
      const key = `${ev.date}|${ev.time || ''}|${evTitle.slice(0, 28).toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      deduped.push({ ...ev, title: evTitle });
    }
    deduped.sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
    finalEvents = deduped.slice(0, 12);
  } else {
    const sentenceRaw = parsePrimarySentenceEvents(searchBlob, title, locTitle, lang);
    const byDate = new Map<string, CalendarEventItem>();
    for (const ev of sentenceRaw) {
      if (ev.date < pubCutoff) continue;
      const existing = byDate.get(ev.date);
      const isBetter =
        !existing ||
        (!existing.time && ev.time) ||
        (existing.title.includes(FALLBACK_STAGE[lang]) && !ev.title.includes(FALLBACK_STAGE[lang]));
      if (isBetter) {
        byDate.set(ev.date, {
          title: ev.title,
          date: ev.date,
          endDate: ev.endDate,
          time: ev.time,
          tz: ev.tz,
          allDay: ev.allDay,
        });
      }
    }
    finalEvents = Array.from(byDate.values())
      .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''))
      .slice(0, 6);
  }

  // Final guarantee: ZERO identical duplicate titles in any .ics calendar file!
  const titleCounts = new Map<string, number>();
  for (const ev of finalEvents) {
    titleCounts.set(ev.title, (titleCounts.get(ev.title) || 0) + 1);
  }
  const seenIdx = new Map<string, number>();
  finalEvents = finalEvents.map((ev) => {
    if ((titleCounts.get(ev.title) || 0) <= 1) return ev;
    const idx = (seenIdx.get(ev.title) || 0) + 1;
    seenIdx.set(ev.title, idx);
    const dateTag = shortDateLabel(ev.date, lang);
    const suffix = ev.time ? `${dateTag} ${ev.time}` : `${dateTag} (#${idx})`;
    return { ...ev, title: `${ev.title} (${suffix})` };
  });

  return { times, events: finalEvents };
}
