const reportDateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

export function formatReportDate(date: string | null) {
  return date ? reportDateFormat.format(new Date(date)) : 'Date unavailable';
}
