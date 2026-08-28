"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RefreshCwIcon, SearchIcon } from "lucide-react";
import { ExtensionBanner } from "./ExtensionBanner";
import { KanbanBoard } from "./KanbanBoard";
import { AddCardForm } from "./AddCardForm";
import { useBoard } from "@/hooks/useBoard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function BoardApp() {
  const searchParams = useSearchParams();
  const highlight = searchParams.get("highlight");
  const [highlightId, setHighlightId] = useState<string | null>(highlight);

  const {
    columns,
    connection,
    loading,
    error,
    search,
    setSearch,
    getColumnCards,
    refresh,
    moveCard,
    deleteCard,
    filteredCards,
    cards,
    addCard,
  } = useBoard();

  useEffect(() => {
    if (!highlight) return;
    setHighlightId(highlight);
    const timer = window.setTimeout(() => setHighlightId(null), 4000);
    return () => window.clearTimeout(timer);
  }, [highlight]);

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-[1400px] flex-1 flex-col px-4 py-4 sm:px-6 sm:py-5">
      <header className="mb-4 flex shrink-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Markboard
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl tracking-tight text-foreground sm:text-4xl">
            Seu kanban de favoritos
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Arraste entre colunas. No celular, deslize o card para a esquerda
            para excluir do navegador também.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[300px]">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <label className="sr-only" htmlFor="board-search">
              Buscar bookmarks
            </label>
            <Input
              id="board-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar título, URL ou tag…"
              className="h-9 bg-card pl-8"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <Badge variant="secondary" className="font-normal tabular-nums">
              {filteredCards.length} de {cards.length} itens
            </Badge>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => refresh()}
              className="text-primary"
            >
              <RefreshCwIcon />
              Sincronizar
            </Button>
          </div>
        </div>
      </header>

      <div className="shrink-0">
        <ExtensionBanner
          connection={connection}
          detail={error}
          onRetry={refresh}
        />

        {error && connection === "connected" ? (
          <Alert variant="destructive" className="mb-3">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      {loading && columns.length === 0 ? (
        <div className="grid min-h-0 flex-1 place-items-center rounded-2xl border border-dashed border-border bg-muted/60">
          <p className="text-sm text-muted-foreground">Carregando board…</p>
        </div>
      ) : (
        <div className="min-h-0 flex-1">
          <AddCardForm columns={columns} onAdd={addCard} />
          <KanbanBoard
            columns={columns}
            getColumnCards={getColumnCards}
            highlightId={highlightId}
            onMove={moveCard}
            onDelete={deleteCard}
          />
        </div>
      )}
    </div>
  );
}
