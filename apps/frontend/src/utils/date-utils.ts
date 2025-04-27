export function formatUtcDate(date: Date | string | number): string {
  const d = new Date(date);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} `;
}

export function formatLocalDate(date: Date | string | number): string {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function convertUtcToLocal(utcDate: Date | string | number): Date {
  const date = new Date(utcDate);
  return new Date(date.getTime() + date.getTimezoneOffset() * 60000);
}

export function formatDateWithTimezone(date: Date | string | number, timezone: string = 'local'): string {
  const d = new Date(date);
  if (timezone === 'local') {
    return formatLocalDate(d);
  } else if (timezone === 'utc') {
    return formatUtcDate(d);
  }
  return formatLocalDate(d); // Default to local time
}

// Convert date to Pakistan timezone (PKT) while maintaining local format
