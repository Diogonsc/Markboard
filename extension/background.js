/**
 * Bookmarks Kanban — service worker (MV3)
 * Observa chrome.bookmarks, mantém metadados em chrome.storage.local
 * e responde ao web app via onMessageExternal.
 */

const STORAGE_KEYS = {
  metadata: "bookmarkMetadata",
  columns: "kanbanColumns",
};

const DEFAULT_COLUMNS = [
  { id: "trabalho", name: "Trabalho", position: 0, color: "#1A7A5C" },
  { id: "pessoal", name: "Pessoal", position: 1, color: "#2B6CB0" },
  { id: "estudos", name: "Estudos", position: 2, color: "#B45309" },
  { id: "outros", name: "Outros", position: 3, color: "#64748B" },
];

const LEGACY_COLUMN_IDS = ["inbox", "lendo", "salvo", "feito"];
const LEGACY_TO_NEW = {
  inbox: "trabalho",
  lendo: "pessoal",
  salvo: "estudos",
  feito: "outros",
};

async function getStore() {
  const result = await chrome.storage.local.get([
    STORAGE_KEYS.metadata,
    STORAGE_KEYS.columns,
  ]);
  return {
    metadata: result[STORAGE_KEYS.metadata] || {},
    columns: result[STORAGE_KEYS.columns] || null,
  };
}

function isLegacyDefaultColumns(columns) {
  if (!Array.isArray(columns) || columns.length !== LEGACY_COLUMN_IDS.length) {
    return false;
  }
  const ids = columns.map((c) => c.id).sort().join(",");
  return ids === [...LEGACY_COLUMN_IDS].sort().join(",");
}

async function migrateLegacyColumnsIfNeeded(columns) {
  if (!isLegacyDefaultColumns(columns)) return columns;

  await chrome.storage.local.set({ [STORAGE_KEYS.columns]: DEFAULT_COLUMNS });

  const map = await getMetadataMap();
  let changed = false;
  for (const meta of Object.values(map)) {
    const nextId = LEGACY_TO_NEW[meta.columnId];
    if (nextId) {
      meta.columnId = nextId;
      meta.updatedAt = Date.now();
      changed = true;
    }
  }
  if (changed) await setMetadataMap(map);

  return DEFAULT_COLUMNS;
}

async function ensureColumns() {
  const { columns } = await getStore();
  if (!columns || !Array.isArray(columns) || columns.length === 0) {
    await chrome.storage.local.set({ [STORAGE_KEYS.columns]: DEFAULT_COLUMNS });
    return DEFAULT_COLUMNS;
  }
  return migrateLegacyColumnsIfNeeded(columns);
}

async function getMetadataMap() {
  const { metadata } = await getStore();
  return metadata;
}

async function setMetadataMap(map) {
  await chrome.storage.local.set({ [STORAGE_KEYS.metadata]: map });
}

async function ensureMetadataForBookmark(bookmarkId) {
  const map = await getMetadataMap();
  if (map[bookmarkId]) return map[bookmarkId];

  const columns = await ensureColumns();
  const defaultColumn = columns[0]?.id || "trabalho";
  const inColumn = Object.values(map).filter((m) => m.columnId === defaultColumn);
  const nextPos =
    inColumn.length === 0
      ? 0
      : Math.max(...inColumn.map((m) => m.position ?? 0)) + 1;

  map[bookmarkId] = {
    bookmarkId,
    columnId: defaultColumn,
    position: nextPos,
    tags: [],
    color: undefined,
    notes: undefined,
    updatedAt: Date.now(),
  };
  await setMetadataMap(map);
  return map[bookmarkId];
}

function flattenBookmarks(nodes, acc = []) {
  for (const node of nodes) {
    if (node.url) {
      acc.push({
        id: node.id,
        title: node.title || node.url,
        url: node.url,
        dateAdded: node.dateAdded || 0,
        parentId: node.parentId || "",
      });
    }
    if (node.children?.length) {
      flattenBookmarks(node.children, acc);
    }
  }
  return acc;
}

async function getAllNativeBookmarks() {
  const tree = await chrome.bookmarks.getTree();
  return flattenBookmarks(tree);
}

async function syncMetadataWithBookmarks() {
  const bookmarks = await getAllNativeBookmarks();
  const map = await getMetadataMap();
  const ids = new Set(bookmarks.map((b) => b.id));
  let changed = false;

  for (const b of bookmarks) {
    if (!map[b.id]) {
      await ensureMetadataForBookmark(b.id);
      changed = true;
    }
  }

  const fresh = await getMetadataMap();
  for (const id of Object.keys(fresh)) {
    if (!ids.has(id)) {
      delete fresh[id];
      changed = true;
    }
  }
  if (changed) await setMetadataMap(fresh);
  return { bookmarks, metadata: await getMetadataMap(), columns: await ensureColumns() };
}

function ok(data) {
  return { ok: true, data, error: null };
}

function fail(error) {
  return { ok: false, data: null, error: String(error?.message || error) };
}

chrome.runtime.onInstalled.addListener(async () => {
  await ensureColumns();
  await syncMetadataWithBookmarks();
});

chrome.bookmarks.onCreated.addListener(async (id, bookmark) => {
  if (bookmark.url) {
    await ensureMetadataForBookmark(id);
  }
});

chrome.bookmarks.onRemoved.addListener(async (id) => {
  const map = await getMetadataMap();
  if (map[id]) {
    delete map[id];
    await setMetadataMap(map);
  }
});

chrome.bookmarks.onChanged.addListener(() => {
  // título/url mudam no nativo; metadados permanecem
});

chrome.bookmarks.onMoved.addListener(() => {
  // pasta nativa mudou; metadados do kanban permanecem
});

async function handleMessage(message) {
  await ensureColumns();

  switch (message?.type) {
    case "GET_ALL_BOOKMARKS": {
      const data = await syncMetadataWithBookmarks();
      return ok(data);
    }
    case "GET_METADATA": {
      const metadata = await getMetadataMap();
      const columns = await ensureColumns();
      return ok({ metadata, columns });
    }
    case "SET_METADATA": {
      const { id, data } = message;
      if (!id || !data) throw new Error("id e data são obrigatórios");
      const map = await getMetadataMap();
      map[id] = {
        ...(map[id] || { bookmarkId: id, tags: [], columnId: "trabalho", position: 0 }),
        ...data,
        bookmarkId: id,
        updatedAt: Date.now(),
      };
      await setMetadataMap(map);
      return ok(map[id]);
    }
    case "SET_COLUMNS": {
      const { columns } = message;
      if (!Array.isArray(columns)) throw new Error("columns deve ser um array");
      await chrome.storage.local.set({ [STORAGE_KEYS.columns]: columns });
      return ok(columns);
    }
    case "DELETE_BOOKMARK": {
      const { id } = message;
      if (!id) throw new Error("id é obrigatório");
      await chrome.bookmarks.remove(id);
      const map = await getMetadataMap();
      delete map[id];
      await setMetadataMap(map);
      return ok({ id });
    }
    case "MOVE_BOOKMARK": {
      const { id, parentId } = message;
      if (!id || !parentId) throw new Error("id e parentId são obrigatórios");
      const result = await chrome.bookmarks.move(id, { parentId });
      return ok(result);
    }
    case "CREATE_BOOKMARK": {
      const { title, url, columnId } = message;
      if (!url) throw new Error("url é obrigatória");
      let parsed;
      try {
        parsed = new URL(url);
      } catch {
        throw new Error("URL inválida");
      }
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error("Apenas URLs http(s) são permitidas");
      }
      const created = await chrome.bookmarks.create({ title: title || url, url: parsed.toString() });
      const meta = await ensureMetadataForBookmark(created.id);
      if (columnId && columnId !== meta.columnId) {
        const map = await getMetadataMap();
        map[created.id] = { ...meta, columnId, updatedAt: Date.now() };
        await setMetadataMap(map);
      }
      return ok({ bookmark: created, metadata: await ensureMetadataForBookmark(created.id) });
    }
    case "PING":
      return ok({ version: chrome.runtime.getManifest().version });
    default:
      throw new Error(`Tipo de mensagem desconhecido: ${message?.type}`);
  }
}

function attachHandler() {
  return (message, _sender, sendResponse) => {
    handleMessage(message)
      .then((res) => sendResponse(res))
      .catch((err) => sendResponse(fail(err)));
    return true;
  };
}

function isAllowedExternalSender(sender) {
  const origin = sender?.origin || (sender?.url ? new URL(sender.url).origin : "");
  if (!origin) return false;

  const matches =
    chrome.runtime.getManifest()?.externally_connectable?.matches || [];

  return matches.some((pattern) => {
    // Patterns like https://example.com/* or http://localhost:3000/*
    const prefix = pattern.replace(/\*$/, "");
    try {
      const allowed = new URL(prefix);
      return origin === allowed.origin;
    } catch {
      return false;
    }
  });
}

chrome.runtime.onMessage.addListener(attachHandler());
chrome.runtime.onMessageExternal.addListener((message, sender, sendResponse) => {
  if (!isAllowedExternalSender(sender)) {
    sendResponse(fail("Origem não autorizada"));
    return false;
  }
  return attachHandler()(message, sender, sendResponse);
});
