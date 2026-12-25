import type { Language } from '@daily-learning/shared';

import { t } from '../i18n/strings';

/**
 * Hebrew dates and the weekly Torah portion (Israel schedule), computed from
 * the civil date — nothing here is stored in the database. Self-contained
 * because Intl's Hebrew calendar isn't available on every device.
 */

export interface HebrewDate {
  year: number;
  /** 1 = Nisan … 7 = Tishrei … 12 = Adar (Adar I in a leap year), 13 = Adar II. */
  month: number;
  day: number;
}

const TISHREI = 7;
/** Aligns elapsedDays() with day numbers counted from 1970-01-01. */
const EPOCH_OFFSET = -2092590;

function toDayNumber(dateStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / 86_400_000;
}

/** 0 = Sunday … 6 = Saturday. */
function weekdayOf(dayNumber: number): number {
  return (((dayNumber + 4) % 7) + 7) % 7;
}

export function isHebrewLeapYear(year: number): boolean {
  return (7 * year + 1) % 19 < 7;
}

/** Days from the epoch to 1 Tishrei, from the mean new moon plus the postponement rules. */
function elapsedDays(year: number): number {
  const months = Math.floor((235 * year - 234) / 19);
  const parts = 12084 + 13753 * months;
  let day = 29 * months + Math.floor(parts / 25920);
  if ((3 * (day + 1)) % 7 < 3) day += 1;
  return day;
}

/** Day number of 1 Tishrei (Rosh Hashana). */
function newYear(year: number): number {
  const previous = elapsedDays(year - 1);
  const current = elapsedDays(year);
  const next = elapsedDays(year + 1);
  const correction = next - current === 356 ? 2 : current - previous === 382 ? 1 : 0;
  return EPOCH_OFFSET + current + correction;
}

function monthLength(year: number, month: number): number {
  const yearLength = newYear(year + 1) - newYear(year);
  if (month === 8) return yearLength % 10 === 5 ? 30 : 29; // Cheshvan
  if (month === 9) return yearLength % 10 === 3 ? 29 : 30; // Kislev
  if (month === 12) return isHebrewLeapYear(year) ? 30 : 29;
  return [2, 4, 6, 10, 13].includes(month) ? 29 : 30;
}

function monthsInOrder(year: number): number[] {
  return [7, 8, 9, 10, 11, 12, ...(isHebrewLeapYear(year) ? [13] : []), 1, 2, 3, 4, 5, 6];
}

function fromDayNumber(dayNumber: number): HebrewDate {
  let year = Math.floor((dayNumber - EPOCH_OFFSET) / 365.25) + 2;
  while (newYear(year) > dayNumber) year -= 1;

  let day = dayNumber - newYear(year) + 1;
  for (const month of monthsInOrder(year)) {
    const length = monthLength(year, month);
    if (day <= length) return { year, month, day };
    day -= length;
  }
  return { year: year + 1, month: TISHREI, day }; // unreachable
}

/** The Hebrew date of a "YYYY-MM-DD" civil date. */
export function toHebrewDate(dateStr: string): HebrewDate {
  return fromDayNumber(toDayNumber(dateStr));
}

/** Hebrew numerals, e.g. 15 → ט״ו, 787 → תשפ״ז. */
export function toHebrewNumeral(value: number): string {
  let rest = value;
  let letters = '';
  const steps: [number, string][] = [
    [400, 'ת'], [300, 'ש'], [200, 'ר'], [100, 'ק'], [90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'],
    [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [16, 'טז'], [15, 'טו'], [10, 'י'], [9, 'ט'], [8, 'ח'],
    [7, 'ז'], [6, 'ו'], [5, 'ה'], [4, 'ד'], [3, 'ג'], [2, 'ב'], [1, 'א'],
  ];
  for (const [amount, letter] of steps) {
    while (rest >= amount) {
      letters += letter;
      rest -= amount;
    }
  }
  return letters.length === 1 ? `${letters}׳` : `${letters.slice(0, -1)}״${letters.slice(-1)}`;
}

function monthName({ year, month }: HebrewDate, language: Language): string {
  const names = t(language).hebrewCalendar;
  if (month === 12 && isHebrewLeapYear(year)) return names.adarI;
  if (month === 13) return names.adarII;
  return names.months[month - 1];
}

/** e.g. "שבת, א׳ בשבט" / "Saturday, 1 Shevat". */
export function formatHebrewDay(dateStr: string, language: Language): string {
  const hebrew = toHebrewDate(dateStr);
  const weekday = t(language).hebrewCalendar.weekdays[weekdayOf(toDayNumber(dateStr))];
  return language === 'he'
    ? `${weekday}, ${toHebrewNumeral(hebrew.day)} ב${monthName(hebrew, language)}`
    : `${weekday}, ${hebrew.day} ${monthName(hebrew, language)}`;
}

/** The Hebrew months a civil month spans, e.g. "כסלו – טבת תשפ״ז". */
export function formatHebrewMonthSpan(startStr: string, endStr: string, language: Language): string {
  const start = toHebrewDate(startStr);
  const end = toHebrewDate(endStr);
  const yearText = (year: number) => (language === 'he' ? toHebrewNumeral(year % 1000) : String(year));
  const middle = toHebrewDate(`${startStr.slice(0, 8)}15`);

  const names = [...new Set([start, middle, end].map((date) => monthName(date, language)))];
  if (start.year !== end.year) {
    return `${names[0]} ${yearText(start.year)} – ${names[names.length - 1]} ${yearText(end.year)}`;
  }
  return `${names[0]}${names.length > 1 ? ` – ${names[names.length - 1]}` : ''} ${yearText(end.year)}`;
}

/** "YYYY-MM-DD" → "9.1.2027". */
export function formatCivilDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  return `${day}.${month}.${year}`;
}

/** Shabbatot (in Israel) whose reading is the festival's, not the weekly portion. */
function isFestivalShabbat({ month, day }: HebrewDate): boolean {
  if (month === 7) return day <= 2 || day === 10 || (day >= 15 && day <= 22);
  if (month === 1) return day >= 15 && day <= 21;
  return month === 3 && day === 6;
}

/**
 * Index (into the 54 portions) of what's read on the given Shabbat, two
 * indexes when portions are combined, or null on a festival.
 */
function portionsForShabbat(shabbat: number): number[] | null {
  const hebrew = fromDayNumber(shabbat);
  if (isFestivalShabbat(hebrew)) return null;

  // The cycle starts on the first Shabbat after Simchat Torah (22 Tishrei).
  const beforeCycleStart = hebrew.month === TISHREI && hebrew.day < 22;
  const cycleYear = beforeCycleStart ? hebrew.year - 1 : hebrew.year;

  const shabbatot: { dayNumber: number; date: HebrewDate }[] = [];
  const nextRoshHashana = newYear(cycleYear + 1);
  for (let day = newYear(cycleYear) + 22; day < nextRoshHashana + 14; day += 1) {
    if (weekdayOf(day) !== 6) continue;
    const date = fromDayNumber(day);
    if (!isFestivalShabbat(date)) shabbatot.push({ dayNumber: day, date });
  }

  // Which pairs are combined follows from fixed anchors: Tzav precedes Pesach
  // in a common year, Devarim is read right before 9 Av (inclusive), and
  // Ha'azinu is the last Shabbat before Sukkot.
  const combined = new Set<number>();
  const beforePesach = shabbatot.filter(
    ({ date }) => date.year === cycleYear && (date.month >= 7 || (date.month === 1 && date.day < 15))
  ).length;
  const untilDevarim = shabbatot.filter(
    ({ date }) =>
      date.year === cycleYear && (date.month >= 7 || date.month < 5 || (date.month === 5 && date.day <= 9))
  ).length;
  let missing = 44 - untilDevarim;
  if (!isHebrewLeapYear(cycleYear) && beforePesach < 25) {
    combined.add(21); // Vayakhel-Pekudei
    missing -= 1;
  }
  // Tazria-Metzora, Acharei-Kedoshim, Matot-Masei, Behar-Bechukotai — a leap
  // year is at most one short, and there it's always Matot-Masei.
  const order = isHebrewLeapYear(cycleYear) ? [41] : [26, 28, 41, 31];
  order.slice(0, Math.max(missing, 0)).forEach((index) => combined.add(index));
  const afterRoshHashana = shabbatot.filter(({ date }) => date.year === cycleYear + 1).length;
  if (afterRoshHashana < 2) combined.add(50); // Nitzavim-Vayelech

  let index = 0;
  for (const { dayNumber } of shabbatot) {
    const portions = combined.has(index) ? [index, index + 1] : [index];
    if (dayNumber === shabbat) return portions;
    index += portions.length;
  }
  return null;
}

/** e.g. "פרשת וארא" for any day of that week, or null when Shabbat is a festival. */
export function getWeeklyPortion(dateStr: string, language: Language): string | null {
  const dayNumber = toDayNumber(dateStr);
  const portions = portionsForShabbat(dayNumber + (6 - weekdayOf(dayNumber)));
  if (!portions) return null;
  const s = t(language).hebrewCalendar;
  return s.portion(portions.map((index) => s.portions[index]).join('-'));
}
