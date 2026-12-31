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

export function extractKstTimes(enBody: string): ArticleTimeChip[] {
  const seen = new Set<string>();
  const out: ArticleTimeChip[] = [];
  // Require either ":" (24h/12h) OR explicit AM/PM before KST/JST to avoid false matches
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

function isScheduleArticle(id: string, title: string, tags: string[], timesCount: number): boolean {
  if (timesCount > 0) return true;
  // Skip retrospective chart/industry essays unless they explicitly contain KST/JST schedule times
  if (/(billboard-global-200|touring-report|column$|winners-list|profile$)/i.test(id)) return false;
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
  const titleYearMatch = postTitle.match(/\b(202[6-9])\b/);
  const pubYear = pubDate.getUTCFullYear();
  const pubMonth = pubDate.getUTCMonth() + 1;
  if (titleYearMatch) {
    const ty = parseInt(titleYearMatch[1], 10);
    // If article title says "2027" and date is Dec, keep 2026 for Dec dates
    if (ty === pubYear + 1 && month >= 11 && pubMonth >= 11) return pubYear;
    return ty;
  }
  if (pubMonth >= 11 && month <= 3) return pubYear + 1;
  return pubYear;
}

function validYmd(y: number, m: number, d: number): string | null {
  if (y < 2026 || y > 2029 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

function parseTableEvents(enBody: string, title: string, pubDate: Date): CalendarEventItem[] {
  const lines = enBody.split('\n');
  const events: CalendarEventItem[] = [];
  const monthRegex = /^(?:[A-Za-z]+,?\s+)?(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?(?:,?\s*(202[6-9]))?/i;

  for (const line of lines) {
    if (!line.trim().startsWith('|')) continue;
    const cols = line.split('|').slice(1, -1).map((c) => stripMd(c));
    if (cols.length < 3) continue;
    if (/^:?-+:?$/.test(cols[0].replace(/\s/g, ''))) continue;

    const dm = cols[0].match(monthRegex);
    if (!dm) continue;
    const month = MONTHS[dm[1].toLowerCase()];
    const day = parseInt(dm[2], 10);
    const endDay = dm[3] ? parseInt(dm[3], 10) : undefined;
    const year = dm[4] ? parseInt(dm[4], 10) : guessYear(title, pubDate, month);
    const date = validYmd(year, month, day);
    if (!date) continue;
    const endDate = endDay && endDay > day ? validYmd(year, month, endDay) ?? undefined : undefined;

    // Look for exact time in last column or combined row text
    const rowTimeMatch = cols.slice(1).join(' ').match(/\b(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?\s*(KST|JST)\b/i);
    let time: string | undefined;
    let tz: 'KST' | 'JST' | undefined;
    if (rowTimeMatch && (rowTimeMatch[2] || rowTimeMatch[3])) {
      const hhmm = to24h(rowTimeMatch[1], rowTimeMatch[2], rowTimeMatch[3]);
      if (hhmm) {
        time = hhmm;
        tz = rowTimeMatch[4].toUpperCase() === 'JST' ? 'JST' : 'KST';
      }
    }

    const isTimeCol = (s: string) => /\b(\d{1,2}(:\d{2})?\s*(AM|PM)?|EST|PST|KST|JST|UTC|TBA|Evening|Daytime)\b/i.test(s) && !/[A-Za-z]{5,}\s+[A-Za-z]{5,}/.test(s.replace(/\b(January|February|March|April|August|September|October|November|December|Evening|Daytime|Local|Opening|Night)\b/gi, ''));
    const textCols = cols.slice(1).filter((c) => c && !isTimeCol(c));
    const who = (textCols[0] || cols[1] || '').slice(0, 60);
    const what = (textCols[1] || cols[2] || '').slice(0, 80);
    const summary = what && what !== who && !isTimeCol(what) ? `${who}: ${what}` : who;
    if (!summary || summary.length < 3) continue;

    events.push({
      title: summary,
      date,
      endDate,
      time,
      tz,
      allDay: !time,
    });
  }
  return events;
}

function parsePrimarySentenceEvents(
  enBody: string,
  title: string,
  pubDate: Date,
  times: ArticleTimeChip[]
): CalendarEventItem[] {
  const events: CalendarEventItem[] = [];
  const shortTitle = title.split(/[—:｜|]/)[0].trim().slice(0, 72);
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
    events.push({
      title: shortTitle,
      date,
      endDate,
      time,
      tz,
      allDay: !time,
    });
  }
  // If we found exactly 1 date with no explicit time, and article only has 1 time chip, keep it allDay to stay accurate
  void times;
  return events;
}

export function extractScheduleData(params: {
  id: string;
  title: string;
  tags: string[];
  pubDate: Date;
  enBody: string;
  summaryEn?: string;
}): { times: ArticleTimeChip[]; events: CalendarEventItem[] } {
  const { id, title, tags, pubDate, enBody, summaryEn } = params;
  const searchBlob = `${summaryEn || ''}\n${enBody}`;
  const times = extractKstTimes(searchBlob);
  if (!isScheduleArticle(id, title, tags, times.length)) {
    return { times, events: [] };
  }

  const pubCutoff = new Date(pubDate.getTime() - 2 * 86400_000).toISOString().slice(0, 10);
  const rawTable = parseTableEvents(enBody, title, pubDate);
  const candidates = rawTable.length > 0 ? rawTable : parsePrimarySentenceEvents(searchBlob, title, pubDate, times);

  // Dedupe by date+time+title prefix
  const seen = new Set<string>();
  const deduped: CalendarEventItem[] = [];
  for (const ev of candidates) {
    // Skip clearly historical dates far before publication (e.g. "2025", handled by 2026..2029, or weeks earlier than pubDate)
    if (ev.date < pubCutoff) continue;
    const key = `${ev.date}|${ev.time || ''}|${ev.title.slice(0, 24).toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(ev);
  }

  // Sort chronologically
  deduped.sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));

  // If sentence parser matched many duplicate dates with same title, keep distinct dates (up to 6)
  if (rawTable.length === 0) {
    const byDate = new Map<string, CalendarEventItem>();
    for (const ev of deduped) {
      const existing = byDate.get(ev.date);
      if (!existing || (!existing.time && ev.time)) byDate.set(ev.date, ev);
    }
    return { times, events: Array.from(byDate.values()).slice(0, 6) };
  }

  return { times, events: deduped.slice(0, 12) };
}
