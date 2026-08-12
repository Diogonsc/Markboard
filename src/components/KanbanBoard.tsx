"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { KanbanColumnView } from "./KanbanColumn";
import { faviconUrl, hostnameOf } from "@/lib/board-utils";
import type { BoardCard, KanbanColumn } from "@/lib/types";

interface KanbanBoardProps {
  columns: KanbanColumn[];
  getColumnCards: (columnId: string) => BoardCard[];
  highlightId?: string | null;
  onMove: (cardId: string, toColumnId: string, toIndex: number) => Promise<void>;
  onDelete: (cardId: string) => Promise<void>;
}

export function KanbanBoard({
  columns,
  getColumnCards,
  highlightId,
  onMove,
  onDelete,
}: KanbanBoardProps) {
  const [activeCard, setActiveCard] = useState<BoardCard | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
  );

  const cardLookup = useMemo(() => {
    const map = new Map<string, BoardCard>();
    for (const col of columns) {
      for (const card of getColumnCards(col.id)) {
        map.set(card.id, card);
      }
    }
    return map;
  }, [columns, getColumnCards]);

  const findColumnId = (id: string): string | null => {
    if (columns.some((c) => c.id === id)) return id;
    const card = cardLookup.get(id);
    return card?.metadata.columnId ?? null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    const card = cardLookup.get(String(event.active.id));
    setActiveCard(card || null);
  };

  const handleDragOver = (_event: DragOverEvent) => {
    // visual feedback via droppable isOver; move committed on drag end
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const fromColumnId = findColumnId(activeId);
    let toColumnId = findColumnId(overId);
    if (!fromColumnId || !toColumnId) return;

    const toCards = getColumnCards(toColumnId);
    let toIndex = toCards.findIndex((c) => c.id === overId);

    if (columns.some((c) => c.id === overId)) {
      toColumnId = overId;
      toIndex = getColumnCards(toColumnId).length;
    } else if (toIndex < 0) {
      toIndex = toCards.length;
    }

    if (fromColumnId === toColumnId) {
      const fromCards = getColumnCards(fromColumnId);
      const fromIndex = fromCards.findIndex((c) => c.id === activeId);
      if (fromIndex < 0) return;
      const moved = arrayMove(fromCards, fromIndex, toIndex);
      const newIndex = moved.findIndex((c) => c.id === activeId);
      await onMove(activeId, toColumnId, newIndex);
      return;
    }

    await onMove(activeId, toColumnId, toIndex);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full min-h-0 gap-3 overflow-x-auto overflow-y-hidden pb-1 [scrollbar-width:thin]">
        {columns.map((column) => (
          <KanbanColumnView
            key={column.id}
            column={column}
            cards={getColumnCards(column.id)}
            highlightId={highlightId}
            onDelete={onDelete}
          />
        ))}
      </div>

      <DragOverlay>
        {activeCard ? (
          <div className="w-[280px] rounded-xl border border-[var(--jade)] bg-[var(--surface)] p-3 shadow-xl">
            <div className="flex items-start gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={faviconUrl(activeCard.url)}
                alt=""
                width={20}
                height={20}
                className="mt-0.5 size-5 rounded-sm"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{activeCard.title}</p>
                <p className="truncate text-xs text-[var(--muted)]">
                  {hostnameOf(activeCard.url)}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
