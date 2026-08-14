import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CHROME_STORE_URL =
  process.env.NEXT_PUBLIC_CHROME_STORE_URL?.trim() ||
  "https://chromewebstore.google.com/";

export default function HomePage() {
  return (
    <main className="relative flex flex-1 flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(20,32,27,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(20,32,27,0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 80% 60% at 50% 20%, black, transparent)",
        }}
      />

      <nav className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5">
        <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-foreground">
          Markboard
        </span>
        <div className="flex items-center gap-2">
          <Link
            href="/contato"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Contato
          </Link>
          <Link
            href="/privacy"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Privacidade
          </Link>
          <Link href="/board" className={cn(buttonVariants({ size: "sm" }))}>
            Abrir board
          </Link>
        </div>
      </nav>

      <section className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 pb-16 pt-8 sm:pt-4">
        <p className="animate-[fadeUp_0.7s_ease_both] font-[family-name:var(--font-display)] text-5xl font-bold leading-[0.95] tracking-tight text-foreground sm:text-7xl">
          Markboard
        </p>
        <h1 className="mt-5 max-w-2xl animate-[fadeUp_0.8s_ease_0.08s_both] text-xl font-medium leading-snug text-foreground sm:text-2xl">
          Seus favoritos do Chrome, organizados em um kanban
        </h1>
        <p className="mt-4 max-w-xl animate-[fadeUp_0.85s_ease_0.14s_both] text-base text-muted-foreground">
          A extensão lê e escreve em{" "}
          <code className="text-foreground">chrome.bookmarks</code>. O web app
          organiza colunas e ordem. Metadados ficam só no seu navegador.
        </p>

        <div className="mt-8 flex animate-[fadeUp_0.9s_ease_0.2s_both] flex-wrap gap-3">
          <Link
            href="/board"
            className={cn(buttonVariants({ size: "lg" }), "rounded-xl px-5")}
          >
            Ir para o organizador
          </Link>
          <a
            href={CHROME_STORE_URL}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-xl bg-card px-5",
            )}
          >
            Instalar extensão
          </a>
        </div>

        <div
          aria-hidden
          className="mt-14 animate-[fadeUp_1s_ease_0.28s_both] overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_rgba(20,32,27,0.08)]"
        >
          <div className="flex gap-2 border-b border-border bg-muted px-4 py-3">
            {[
              { name: "Trabalho", color: "#1A7A5C" },
              { name: "Pessoal", color: "#2B6CB0" },
              { name: "Estudos", color: "#B45309" },
              { name: "Outros", color: "#64748B" },
            ].map(({ name, color }) => (
              <div
                key={name}
                className="min-w-[120px] flex-1 rounded-lg bg-card p-2"
              >
                <div className="mb-2 flex min-w-0 items-center gap-2">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ background: color }}
                  />
                  <span className="truncate text-sm font-semibold tracking-tight text-foreground">
                    {name}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="h-8 rounded-md bg-background" />
                  <div className="h-8 rounded-md bg-background" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="instalacao"
        className="relative z-10 border-t border-border bg-card/80"
      >
        <div className="mx-auto max-w-5xl px-5 py-14">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-foreground">
            Como começar
          </h2>
          <ol className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
            <li>
              <strong className="text-foreground">1.</strong> Instale a extensão{" "}
              <a
                href={CHROME_STORE_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-primary underline-offset-2 hover:underline"
              >
                Markboard
              </a>{" "}
              no Chrome.
            </li>
            <li>
              <strong className="text-foreground">2.</strong> Abra o{" "}
              <Link
                href="/board"
                className="font-semibold text-primary underline-offset-2 hover:underline"
              >
                organizador
              </Link>{" "}
              neste site — a extensão libera o acesso aos seus favoritos.
            </li>
            <li>
              <strong className="text-foreground">3.</strong> Use o popup da
              extensão para salvar a aba atual em uma coluna (Trabalho, Pessoal,
              Estudos, Outros).
            </li>
          </ol>
          <p className="mt-6 text-sm text-muted-foreground">
            Leia nossa{" "}
            <Link
              href="/privacy"
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              política de privacidade
            </Link>{" "}
            ou fale com a gente em{" "}
            <Link
              href="/contato"
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              contato
            </Link>
            .
          </p>
        </div>
      </section>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  );
}
