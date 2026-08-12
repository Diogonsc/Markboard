import type { BoardCard, BoardSnapshot, BookmarkMetadata, KanbanColumn } from "./types";
import { isSafeHttpUrl } from "./url-safety";

const FALLBACK_COLUMN = "trabalho";

export function buildDefaultMetadata(
  bookmarkId: string,
  columnId = FALLBACK_COLUMN,
  position = 0,
): BookmarkMetadata {
  return {
    bookmarkId,
    columnId,
    position,
    tags: [],
    updatedAt: Date.now(),
  };
}

export function toBoardCards(snapshot: BoardSnapshot): BoardCard[] {
  return snapshot.bookmarks.map((bookmark) => ({
    ...bookmark,
    metadata:
      snapshot.metadata[bookmark.id] ||
      buildDefaultMetadata(bookmark.id),
  }));
}

export function sortColumns(columns: KanbanColumn[]): KanbanColumn[] {
  return [...columns].sort((a, b) => a.position - b.position);
}

export function cardsByColumn(
  cards: BoardCard[],
  columnId: string,
): BoardCard[] {
  return cards
    .filter((c) => c.metadata.columnId === columnId)
    .sort((a, b) => a.metadata.position - b.metadata.position);
}

export function faviconUrl(url: string): string {
  try {
    if (!isSafeHttpUrl(url)) return "";
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  } catch {
    return "";
  }
}

export function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
