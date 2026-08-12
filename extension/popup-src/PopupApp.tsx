"use client";

import { useEffect, useMemo, useState } from "react";
import { BookmarkIcon, ExternalLinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import runtimeConfig from "./runtime-config.json";

type KanbanColumn = {
  id: string;
  name: string;
  position: number;
  color?: string;
};

function resolveBoardUrl() {
  const fromEnv = import.meta.env.VITE_BOARD_URL || import.meta.env.VITE_APP_URL;
  if (fromEnv) {
    try {
      const origin = new URL(fromEnv).origin;
      return `${origin}/board`;
    } catch {
      return String(fromEnv).replace(/\/$/, "") + (String(fromEnv).endsWith("/board") ? "" : "/board");
    }
  }
  return runtimeConfig.boardUrl || "http://localhost:3000/board";
}

const WEB_APP_URL = resolveBoardUrl();

export function PopupApp() {
  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [columnId, setColumnId] = useState<string>("");
  const [title, setTitle] = useState("Carregando…");
  const [url, setUrl] = useState("");
  const [canSave, setCanSave] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ text: string; kind?: "ok" | "err" }>({
    text: "",
  });
  const [lastCreatedId, setLastCreatedId] = useState<string | null>(null);
  const [tab, setTab] = useState<chrome.tabs.Tab | null>(null);

  const sortedColumns = useMemo(
    () => [...columns].sort((a, b) => a.position - b.position),
    [columns],
  );

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const meta = await chrome.runtime.sendMessage({ type: "GET_METADATA" });
        if (!meta?.ok) throw new Error(meta?.error || "Falha ao carregar colunas");
        if (cancelled) return;

        const cols = (meta.data.columns || []) as KanbanColumn[];
        setColumns(cols);
        const first = [...cols].sort((a, b) => a.position - b.position)[0];
        setColumnId(first?.id || "");

        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const current = tabs[0] || null;
        setTab(current);

        if (
          !current?.url ||
          current.url.startsWith("chrome://") ||
          current.url.startsWith("chrome-extension://")
        ) {
          setTitle("Página não favoritável");
          setUrl("Abra um site normal para salvar.");
          setCanSave(false);
          return;
        }

        if (!/^https?:/i.test(current.url)) {
          setTitle("URL não suportada");
          setUrl("Salve apenas páginas http(s).");
          setCanSave(false);
          return;
        }

        setTitle(current.title || current.url);
        setUrl(current.url);
        setCanSave(true);
      } catch (err) {
        setStatus({
          text: err instanceof Error ? err.message : "Erro ao iniciar",
          kind: "err",
        });
        setCanSave(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  async function saveCurrentPage() {
    if (!tab?.url || !columnId) return;
    setSaving(true);
    setStatus({ text: "Salvando…" });

    try {
      const response = await chrome.runtime.sendMessage({
        type: "CREATE_BOOKMARK",
        title: tab.title || tab.url,
        url: tab.url,
        columnId,
      });
      if (!response?.ok) throw new Error(response?.error || "Erro ao salvar");
      setLastCreatedId(response.data.bookmark.id);
      setStatus({ text: "Salvo no kanban!", kind: "ok" });
    } catch (err) {
      setStatus({
        text: err instanceof Error ? err.message : "Falha ao salvar",
        kind: "err",
      });
    } finally {
      setSaving(false);
    }
  }

  function openBoard() {
    const highlight = lastCreatedId
      ? `?highlight=${encodeURIComponent(lastCreatedId)}`
      : "";
    chrome.tabs.create({ url: `${WEB_APP_URL}${highlight}` });
  }

  return (
    <div className="flex min-h-[420px] flex-col p-4 text-foreground">
      <header className="mb-3 flex items-center gap-2.5">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-[inset_0_-2px_0_rgba(0,0,0,0.12)]">
          <BookmarkIcon className="size-3.5" />
        </span>
        <div>
          <h1 className="text-sm font-semibold tracking-tight">Markboard</h1>
          <p className="text-[11px] text-muted-foreground">Salvar na coluna</p>
        </div>
      </header>

      <div className="mb-3">
        <p className="line-clamp-2 text-sm font-semibold leading-snug">{title}</p>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{url}</p>
      </div>

      <div className="mb-3 grid gap-1.5">
        <Label htmlFor="column-select">Coluna do kanban</Label>
        <Select
          value={columnId || null}
          onValueChange={(value) => {
            if (value) setColumnId(value);
          }}
        >
          <SelectTrigger id="column-select" className="h-9 w-full bg-card">
            <SelectValue placeholder="Escolha uma coluna" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} align="start" className="w-[min(308px,90vw)]">
            {sortedColumns.map((col) => (
              <SelectItem key={col.id} value={col.id}>
                <span className="flex items-center gap-2">
                  <span
                    className="size-2 rounded-full"
                    style={{ background: col.color || "var(--primary)" }}
                  />
                  {col.name}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        type="button"
        className="w-full"
        size="lg"
        disabled={!canSave || !columnId || saving}
        onClick={saveCurrentPage}
      >
        {saving ? "Salvando…" : "Salvar esta página"}
      </Button>

      <p
        className={[
          "mt-2 min-h-4 text-xs",
          status.kind === "ok" && "text-primary",
          status.kind === "err" && "text-destructive",
          !status.kind && "text-muted-foreground",
        ]
          .filter(Boolean)
          .join(" ")}
        role="status"
        aria-live="polite"
      >
        {status.text}
      </p>

      <Button
        type="button"
        variant="outline"
        className="mt-auto w-full bg-card"
        onClick={openBoard}
      >
        <ExternalLinkIcon />
        Abrir organizador
      </Button>
    </div>
  );
}
