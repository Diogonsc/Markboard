"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  deleteBookmarkRemote,
  ExtensionNotDetectedError,
  fetchBoardFromExtension,
  isExtensionConfigured,
  pingExtension,
  setBookmarkMetadata,
} from "@/lib/extension-bridge";
import {
  addLocalBookmark,
  loadSnapshot,
  removeLocalBookmark,
  saveSnapshot,
  updateLocalColumns,
  updateLocalMetadata,
} from "@/lib/local-db";
import {
  buildDefaultMetadata,
  cardsByColumn,
  DEFAULT_LOCAL_COLUMNS,
  sortColumns,
  toBoardCards,
} from "@/lib/board-utils";
import type {
  BoardCard,
  BoardSnapshot,
  BookmarkMetadata,
  KanbanColumn,
  NativeBookmark,
} from "@/lib/types";

export type ConnectionState =
  | "checking"
  | "connected"
  | "missing-extension"
  | "missing-config"
  | "offline-cache";

interface UseBoardResult {
  columns: KanbanColumn[];
  cards: BoardCard[];
  connection: ConnectionState;
  loading: boolean;
  error: string | null;
  search: string;
  setSearch: (value: string) => void;
  filteredCards: BoardCard[];
  getColumnCards: (columnId: string) => BoardCard[];
  refresh: () => Promise<void>;
  moveCard: (
    cardId: string,
    toColumnId: string,
    toIndex: number,
  ) => Promise<void>;
  deleteCard: (cardId: string) => Promise<void>;
  updateCardMeta: (
    cardId: string,
    patch: Partial<BookmarkMetadata>,
  ) => Promise<void>;
  addCard: (title: string, url: string, columnId: string) => Promise<void>;
  addColumn: (name: string) => Promise<void>;
}

function applySnapshot(snapshot: BoardSnapshot) {
  return {
    columns: sortColumns(snapshot.columns),
    cards: toBoardCards(snapshot),
  };
}

export function useBoard(): UseBoardResult {
  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [cards, setCards] = useState<BoardCard[]>([]);
  const [connection, setConnection] = useState<ConnectionState>("checking");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const hydrateFromCache = useCallback(async () => {
    const cached = await loadSnapshot();
    if (cached) {
      const next = applySnapshot(cached);
      setColumns(next.columns);
      setCards(next.cards);
      return true;
    }
    return false;
  }, []);

  const ensureLocalColumns = useCallback(async () => {
    const next = sortColumns(DEFAULT_LOCAL_COLUMNS);
    await updateLocalColumns(next);
    setColumns(next);
  }, []);

  const refresh = useCallback(async () => {
    setError(null);

    if (!isExtensionConfigured()) {
      const hasCache = await hydrateFromCache();
      if (!hasCache) {
        await ensureLocalColumns();
      }
      setConnection(hasCache ? "offline-cache" : "missing-config");
      setLoading(false);
      return;
    }

    const ping = await pingExtension();
    if (!ping.ok) {
      const hasCache = await hydrateFromCache();
      if (!hasCache) {
        await ensureLocalColumns();
      }
      setError(ping.error || null);
      setConnection(hasCache ? "offline-cache" : "missing-extension");
      setLoading(false);
      return;
    }

    try {
      const snapshot = await fetchBoardFromExtension();
      await saveSnapshot(snapshot);
      const next = applySnapshot(snapshot);
      setColumns(next.columns);
      setCards(next.cards);
      setConnection("connected");
    } catch (err) {
      const hasCache = await hydrateFromCache();
      const message = err instanceof Error ? err.message : "Erro ao sincronizar";
      setError(message);
      if (err instanceof ExtensionNotDetectedError) {
        setConnection(hasCache ? "offline-cache" : "missing-extension");
      } else {
        setConnection(hasCache ? "offline-cache" : "missing-extension");
      }
    } finally {
      setLoading(false);
    }
  }, [ensureLocalColumns, hydrateFromCache]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      await hydrateFromCache();
      if (!cancelled) await refresh();
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrateFromCache, refresh]);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cards;
    return cards.filter((card) => {
      const hay = `${card.title} ${card.url} ${(card.metadata.tags || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [cards, search]);

  const getColumnCards = useCallback(
    (columnId: string) => cardsByColumn(filteredCards, columnId),
    [filteredCards],
  );

  const persistMeta = useCallback(
    async (cardId: string, meta: BookmarkMetadata) => {
      setCards((prev) =>
        prev.map((c) => (c.id === cardId ? { ...c, metadata: meta } : c)),
      );
      await updateLocalMetadata(meta);
      if (connection === "connected") {
        await setBookmarkMetadata(cardId, meta);
      }
    },
    [connection],
  );

  const moveCard = useCallback(
    async (cardId: string, toColumnId: string, toIndex: number) => {
      const moving = cards.find((c) => c.id === cardId);
      if (!moving) return;

      const fromColumnId = moving.metadata.columnId;
      const nextCards = cards.map((c) => ({ ...c, metadata: { ...c.metadata } }));

      const reindex = (columnId: string) => {
        const ordered = nextCards
          .filter((c) => c.metadata.columnId === columnId && c.id !== cardId)
          .sort((a, b) => a.metadata.position - b.metadata.position);

        if (columnId === toColumnId) {
          ordered.splice(toIndex, 0, {
            ...moving,
            metadata: {
              ...moving.metadata,
              columnId: toColumnId,
            },
          });
        }

        ordered.forEach((card, index) => {
          const target = nextCards.find((c) => c.id === card.id);
          if (target) {
            target.metadata.columnId = columnId;
            target.metadata.position = index;
            target.metadata.updatedAt = Date.now();
          }
        });
      };

      if (fromColumnId !== toColumnId) {
        reindex(fromColumnId);
      }
      reindex(toColumnId);

      setCards(nextCards);

      const touched = nextCards.filter(
        (c) =>
          c.metadata.columnId === fromColumnId ||
          c.metadata.columnId === toColumnId,
      );

      await Promise.all(
        touched.map(async (card) => {
          await updateLocalMetadata(card.metadata);
          if (connection === "connected") {
            await setBookmarkMetadata(card.id, card.metadata);
          }
        }),
      );
    },
    [cards, connection],
  );

  const deleteCard = useCallback(
    async (cardId: string) => {
      setCards((prev) => prev.filter((c) => c.id !== cardId));
      await removeLocalBookmark(cardId);
      if (connection === "connected") {
        await deleteBookmarkRemote(cardId);
      }
    },
    [connection],
  );

  const updateCardMeta = useCallback(
    async (cardId: string, patch: Partial<BookmarkMetadata>) => {
      const card = cards.find((c) => c.id === cardId);
      if (!card) return;
      const meta = {
        ...(card.metadata || buildDefaultMetadata(cardId)),
        ...patch,
        bookmarkId: cardId,
        updatedAt: Date.now(),
      };
      await persistMeta(cardId, meta);
    },
    [cards, persistMeta],
  );

  const addCard = useCallback(
    async (title: string, url: string, columnId: string) => {
      const trimmedTitle = title.trim();
      const trimmedUrl = url.trim();
      if (!trimmedTitle || !trimmedUrl) return;

      const id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;

      const bookmark: NativeBookmark = {
        id,
        title: trimmedTitle,
        url: trimmedUrl,
        dateAdded: Date.now(),
        parentId: "local",
      };
      const position = cards.filter((c) => c.metadata.columnId === columnId)
        .length;
      const metadata = buildDefaultMetadata(id, columnId, position);

      await addLocalBookmark(bookmark, metadata);
      setCards((prev) => [...prev, { ...bookmark, metadata }]);
    },
    [cards],
  );

  const addColumn = useCallback(
    async (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;

      const column: KanbanColumn = {
        id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: trimmed,
        position: columns.length,
      };
      const next = sortColumns([...columns, column]);
      await updateLocalColumns(next);
      setColumns(next);
    },
    [columns],
  );

  return {
    columns,
    cards,
    connection,
    loading,
    error,
    search,
    setSearch,
    filteredCards,
    getColumnCards,
    refresh,
    moveCard,
    deleteCard,
    updateCardMeta,
    addCard,
    addColumn,
  };
}
