export interface NativeBookmark {
  id: string;
  title: string;
  url: string;
  dateAdded: number;
  parentId: string;
}

export interface BookmarkMetadata {
  bookmarkId: string;
  columnId: string;
  position: number;
  tags: string[];
  color?: string;
  notes?: string;
  updatedAt: number;
}

export interface KanbanColumn {
  id: string;
  name: string;
  position: number;
  color?: string;
}

export interface BoardSnapshot {
  bookmarks: NativeBookmark[];
  metadata: Record<string, BookmarkMetadata>;
  columns: KanbanColumn[];
}

export interface ExtensionResponse<T = unknown> {
  ok: boolean;
  data: T;
  error: string | null;
}

export type ExtensionMessage =
  | { type: "GET_ALL_BOOKMARKS" }
  | { type: "GET_METADATA" }
  | { type: "SET_METADATA"; id: string; data: Partial<BookmarkMetadata> }
  | { type: "SET_COLUMNS"; columns: KanbanColumn[] }
  | { type: "DELETE_BOOKMARK"; id: string }
  | { type: "MOVE_BOOKMARK"; id: string; parentId: string }
  | { type: "CREATE_BOOKMARK"; title: string; url: string; columnId?: string }
  | { type: "PING" };

export interface BoardCard extends NativeBookmark {
  metadata: BookmarkMetadata;
}
