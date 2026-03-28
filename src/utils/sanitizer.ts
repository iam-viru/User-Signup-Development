/** Strip HTML tags and trim whitespace to prevent XSS from user inputs. */
export function sanitizeInput(value: string): string {
  return value.replace(/<[^>]*>/g, '').trim();
}

/** Sanitize an entire object's string values. */
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const result = { ...obj } as T;
  for (const key in result) {
    if (typeof result[key] === 'string') {
      (result as Record<string, unknown>)[key] = sanitizeInput(result[key] as string);
    }
  }
  return result;
}
