import { Suspense } from "react";
import Link from "next/link";
import { BoardApp } from "@/components/BoardApp";

export default function BoardPage() {
  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden">
      <nav className="shrink-0 border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-foreground"
          >
            Markboard
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/contato"
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Contato
            </Link>
            <Link
              href="/privacy"
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Privacidade
            </Link>
          </div>
        </div>
      </nav>

      <Suspense
        fallback={
          <div className="grid min-h-0 flex-1 place-items-center text-sm text-muted-foreground">
            Carregando board…
          </div>
        }
      >
        <BoardApp />
      </Suspense>
    </div>
  );
}
