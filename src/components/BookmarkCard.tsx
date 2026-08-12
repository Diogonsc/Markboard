"use client";

import { useEffect, useState } from "react";
import { motion, type PanInfo, useMotionValue, useTransform } from "framer-motion";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon, Trash2Icon } from "lucide-react";
import { faviconUrl, hostnameOf } from "@/lib/board-utils";
import { safeHref } from "@/lib/url-safety";
import type { BoardCard } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BookmarkCardProps {
  card: BoardCard;
  highlighted?: boolean;
  onDelete: (id: string) => void;
}

const DELETE_THRESHOLD = -120;

export function BookmarkCard({ card, highlighted, onDelete }: BookmarkCardProps) {
  const [swipeEnabled, setSwipeEnabled] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id, data: { type: "card", card } });

  const x = useMotionValue(0);
  const deleteOpacity = useTransform(x, [-160, -80, 0], [1, 0.6, 0]);
  const cardOpacity = useTransform(x, [-160, -80, 0], [0.35, 0.85, 1]);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const sync = () => setSwipeEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : undefined,
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < DELETE_THRESHOLD || info.velocity.x < -800) {
      onDelete(card.id);
      return;
    }
    x.set(0);
  };

  const accent = card.metadata.color;

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <motion.div
        style={{ opacity: deleteOpacity }}
        className="pointer-events-none absolute inset-y-1 right-1 left-1 flex items-center justify-end rounded-xl bg-destructive px-4 text-sm font-semibold text-white"
        aria-hidden
      >
        Excluir
      </motion.div>

      <motion.article
        style={{ x, opacity: cardOpacity }}
        drag={swipeEnabled ? "x" : false}
        dragConstraints={{ left: -180, right: 0 }}
        dragElastic={0.08}
        onDragEnd={handleDragEnd}
        className={cn(
          "group relative rounded-xl border border-border bg-card p-3 shadow-[0_1px_0_rgba(20,32,27,0.04)]",
          "transition-[box-shadow,border-color] duration-200",
          "hover:border-primary/35 hover:shadow-[0_8px_24px_rgba(20,32,27,0.06)]",
          highlighted && "ring-2 ring-primary ring-offset-2 ring-offset-background",
          isDragging && "z-20",
        )}
      >
        {accent ? (
          <span
            className="absolute top-3 bottom-3 left-0 w-1 rounded-r-full"
            style={{ background: accent }}
          />
        ) : null}

        <div className="flex items-start gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className={cn(
              "mt-0.5 touch-none cursor-grab text-muted-foreground active:cursor-grabbing",
              isDragging && "cursor-grabbing",
            )}
            aria-label="Arrastar card"
            {...attributes}
            {...listeners}
          >
            <GripVerticalIcon />
          </Button>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={faviconUrl(card.url)}
            alt=""
            width={20}
            height={20}
            className="mt-0.5 size-5 shrink-0 rounded-sm bg-muted"
            loading="lazy"
          />

          <div className="min-w-0 flex-1">
            {safeHref(card.url) ? (
              <a
                href={safeHref(card.url)}
                target="_blank"
                rel="noreferrer"
                className="block truncate text-sm font-semibold text-foreground hover:text-primary"
                title={card.title}
              >
                {card.title}
              </a>
            ) : (
              <p
                className="block truncate text-sm font-semibold text-foreground"
                title={card.title}
              >
                {card.title}
              </p>
            )}
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {hostnameOf(card.url)}
            </p>

            {card.metadata.tags?.length ? (
              <div className="mt-2 flex flex-wrap gap-1">
                {card.metadata.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-[10px] uppercase">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100"
            aria-label={`Excluir ${card.title}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete(card.id);
            }}
          >
            <Trash2Icon />
          </Button>
        </div>

        {swipeEnabled ? (
          <p className="mt-2 text-[10px] text-muted-foreground">
            Deslize para a esquerda para excluir · use a alça para mover
          </p>
        ) : null}
      </motion.article>
    </div>
  );
}
