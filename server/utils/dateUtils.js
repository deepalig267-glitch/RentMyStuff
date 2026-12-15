const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Parse a date string (YYYY-MM-DD or ISO) or Date into UTC midnight.
 */
const parseUtcDate = (input) => {
  if (!input) return null;

  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return null;
    return new Date(Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate()));
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (ymdMatch) {
      const year = Number(ymdMatch[1]);
      const month = Number(ymdMatch[2]) - 1;
      const day = Number(ymdMatch[3]);
      const date = new Date(Date.UTC(year, month, day));
      if (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month &&
        date.getUTCDate() === day
      ) {
        return date;
      }
      return null;
    }

    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) return null;
    return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
  }

  return null;
};

/**
 * Get today's date normalized to UTC midnight.
 */
const getTodayUtc = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

/**
 * Calculate integer calendar days between two UTC midnight dates.
 */
const calculateDaysBetween = (startDate, endDate) => {
  const start = parseUtcDate(startDate);
  const end = parseUtcDate(endDate);
  if (!start || !end) return 0;
  return Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);
};

/**
 * Check if two rental intervals [startA, endA) and [startB, endB) overlap.
 */
const datesOverlap = (startA, endA, startB, endB) => {
  const aStart = parseUtcDate(startA);
  const aEnd = parseUtcDate(endA);
  const bStart = parseUtcDate(startB);
  const bEnd = parseUtcDate(endB);
  if (!aStart || !aEnd || !bStart || !bEnd) return false;
  return aStart.getTime() < bEnd.getTime() && aEnd.getTime() > bStart.getTime();
};

module.exports = {
  parseUtcDate,
  getTodayUtc,
  calculateDaysBetween,
  datesOverlap,
};
