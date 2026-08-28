import Dexie, { type EntityTable } from "dexie";
import type {
  BoardSnapshot,
  BookmarkMetadata,
  KanbanColumn,
  NativeBookmark,
} from "./types";

class MarkboardDB extends Dexie {
  bookmarks!: EntityTable<NativeBookmark, "id">;
  metadata!: EntityTable<BookmarkMetadata, "bookmarkId">;
  columns!: EntityTable<KanbanColumn, "id">;
  meta!: EntityTable<{ key: string; value: number }, "key">;

  constructor() {
    super("markboard");
    this.version(1).stores({
      bookmarks: "id, parentId, dateAdded",
      metadata: "bookmarkId, columnId, position, updatedAt",
      columns: "id, position",
      meta: "key",
    });
  }
}

export const db = new MarkboardDB();

export async function saveSnapshot(snapshot: BoardSnapshot): Promise<void> {
  await db.transaction(
    "rw",
    db.bookmarks,
    db.metadata,
    db.columns,
    db.meta,
    async () => {
      await db.bookmarks.clear();
      await db.metadata.clear();
      await db.columns.clear();

      await db.bookmarks.bulkPut(snapshot.bookmarks);
      await db.metadata.bulkPut(Object.values(snapshot.metadata));
      await db.columns.bulkPut(snapshot.columns);
      await db.meta.put({ key: "syncedAt", value: Date.now() });
    },
  );
}

export async function loadSnapshot(): Promise<BoardSnapshot | null> {
  const [bookmarks, metadataRows, columns] = await Promise.all([
    db.bookmarks.toArray(),
    db.metadata.toArray(),
    db.columns.toArray(),
  ]);

  if (bookmarks.length === 0 && columns.length === 0) {
    return null;
  }

  const metadata: Record<string, BookmarkMetadata> = {};
  for (const row of metadataRows) {
    metadata[row.bookmarkId] = row;
  }

  return { bookmarks, metadata, columns };
}

export async function getSyncedAt(): Promise<number | null> {
  const row = await db.meta.get("syncedAt");
  return row?.value ?? null;
}

export async function updateLocalMetadata(
  meta: BookmarkMetadata,
): Promise<void> {
  await db.metadata.put(meta);
}

export async function removeLocalBookmark(id: string): Promise<void> {
  await db.transaction("rw", db.bookmarks, db.metadata, async () => {
    await db.bookmarks.delete(id);
    await db.metadata.delete(id);
  });
}

export async function updateLocalColumns(
  columns: KanbanColumn[],
): Promise<void> {
  await db.transaction("rw", db.columns, async () => {
    await db.columns.clear();
    await db.columns.bulkPut(columns);
  });
}

export async function addLocalBookmark(
  bookmark: NativeBookmark,
  meta: BookmarkMetadata,
): Promise<void> {
  await db.transaction("rw", db.bookmarks, db.metadata, async () => {
    await db.bookmarks.put(bookmark);
    await db.metadata.put(meta);
  });
}

export async function addLocalColumn(column: KanbanColumn): Promise<void> {
  await db.columns.put(column);
}
