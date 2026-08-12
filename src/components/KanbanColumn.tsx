"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { BookmarkCard } from "./BookmarkCard";
import { Badge } from "@/components/ui/badge";
import type { BoardCard, KanbanColumn } from "@/lib/types";
import { cn } from "@/lib/utils";

interface KanbanColumnProps {
  column: KanbanColumn;
  cards: BoardCard[];
  highlightId?: string | null;
  onDelete: (id: string) => void;
}

export function KanbanColumnView({
  column,
  cards,
  highlightId,
  onDelete,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", column },
  });

  return (
    <section
      className={cn(
        "flex h-full min-h-0 w-[min(86vw,300px)] shrink-0 flex-col rounded-2xl border bg-muted/80",
        "border-border transition-colors duration-200",
        isOver && "border-primary bg-accent",
      )}
    >
      <header className="flex shrink-0 items-center justify-between gap-3 px-3 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ background: column.color || "var(--primary)" }}
          />
          <h2 className="truncate text-sm font-semibold tracking-tight text-foreground">
            {column.name}
          </h2>
        </div>
        <Badge variant="secondary" className="tabular-nums">
          {cards.length}
        </Badge>
      </header>

      <div
        ref={setNodeRef}
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto px-2 pb-3 [scrollbar-width:thin]"
      >
        <SortableContext
          items={cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <BookmarkCard
              key={card.id}
              card={card}
              highlighted={highlightId === card.id}
              onDelete={onDelete}
            />
          ))}
        </SortableContext>

        {cards.length === 0 ? (
          <div className="flex min-h-[120px] flex-1 items-center justify-center rounded-xl border border-dashed border-border px-3 py-8 text-center text-xs text-muted-foreground">
            Solte bookmarks aqui
          </div>
        ) : null}
      </div>
    </section>
  );
}
