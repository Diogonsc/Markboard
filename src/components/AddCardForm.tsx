"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { KanbanColumn } from "@/lib/types";

interface AddCardFormProps {
  columns: KanbanColumn[];
  onAdd: (title: string, url: string, columnId: string) => Promise<void>;
}

export function AddCardForm({ columns, onAdd }: AddCardFormProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [columnId, setColumnId] = useState(columns[0]?.id ?? "");
  const [saving, setSaving] = useState(false);

  if (columns.length === 0) return null;

  function reset() {
    setTitle("");
    setUrl("");
    setColumnId(columns[0]?.id ?? "");
    setOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selectedColumn = columnId || columns[0]?.id;
    if (!selectedColumn) return;

    setSaving(true);
    try {
      await onAdd(title, url, selectedColumn);
      reset();
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <div className="mb-3">
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          + Adicionar item
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-3 grid gap-3 rounded-xl border border-border bg-card p-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end"
    >
      <div className="grid gap-1.5">
        <Label htmlFor="add-card-title">Título</Label>
        <Input
          id="add-card-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Nome do bookmark"
          required
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="add-card-url">URL</Label>
        <Input
          id="add-card-url"
          type="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://…"
          required
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="add-card-column">Coluna</Label>
        <select
          id="add-card-column"
          value={columnId || columns[0]?.id}
          onChange={(event) => setColumnId(event.target.value)}
          className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {columns.map((column) => (
            <option key={column.id} value={column.id}>
              {column.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={saving}>
          Salvar
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={reset} disabled={saving}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
