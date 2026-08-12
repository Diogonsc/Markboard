/**
 * Valida URLs de bookmark (bloqueia javascript:, data:, etc.)
 */

const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);

export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return ALLOWED_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeBookmarkUrl(value: string): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (!isSafeHttpUrl(trimmed)) return null;
  return trimmed;
}

export function safeHref(url: string): string | undefined {
  return sanitizeBookmarkUrl(url) ?? undefined;
}
