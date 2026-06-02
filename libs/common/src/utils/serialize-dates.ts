export function toIso(value: Date | string | null | undefined): string {
  if (!value) return '';
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export function mapDates<T extends Record<string, unknown>>(
  obj: T,
  fields: (keyof T)[],
): T {
  const copy = { ...obj };
  for (const field of fields) {
    const value = copy[field];
    if (value != null) {
      copy[field] = toIso(value as Date | string) as T[keyof T];
    }
  }
  return copy;
}
