import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const SUPPORT_EMAIL = "diogon21@yahoo.com.br";
const GITHUB_ISSUES_URL = "https://github.com/Diogonsc/Markboard/issues";

export const metadata = {
  title: "Contato — Markboard",
  description: "Suporte e contato do Markboard (extensão e web app).",
};

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight"
        >
          Markboard
        </Link>
        <Link href="/board" className={cn(buttonVariants({ size: "sm" }))}>
          Abrir board
        </Link>
      </div>

      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
        Contato e suporte
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Última atualização: 14 de agosto de 2026
      </p>

      <div className="prose prose-neutral mt-8 max-w-none space-y-6 text-sm leading-relaxed text-foreground">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">1. Como podemos ajudar</h2>
          <p className="text-muted-foreground">
            Esta página é o canal oficial de suporte do Markboard — extensão
            Chrome e web app. Use-a para dúvidas, problemas na instalação,
            falhas de sincronização com os favoritos ou sugestões.
          </p>
        </section>

        <Separator />

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">2. E-mail</h2>
          <p className="text-muted-foreground">
            Escreva para{" "}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              {SUPPORT_EMAIL}
            </a>
            . Respondo o mais rápido possível, em geral em poucos dias úteis.
          </p>
        </section>

        <Separator />

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">3. GitHub</h2>
          <p className="text-muted-foreground">
            Para bugs e pedidos de funcionalidade, abra uma issue em{" "}
            <a
              href={GITHUB_ISSUES_URL}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              github.com/Diogonsc/Markboard
            </a>
            .
          </p>
        </section>

        <Separator />

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">4. O que incluir no pedido</h2>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            <li>Versão do Chrome e do sistema operacional.</li>
            <li>
              Se o problema é no popup da extensão, no organizador web ou em
              ambos.
            </li>
            <li>Passos para reproduzir e, se possível, um print da tela.</li>
          </ul>
        </section>

        <Separator />

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">5. Privacidade</h2>
          <p className="text-muted-foreground">
            O Markboard não envia seus favoritos para servidores nossos. Veja a{" "}
            <Link
              href="/privacy"
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              política de privacidade
            </Link>{" "}
            para detalhes sobre dados e permissões.
          </p>
        </section>
      </div>
    </main>
  );
}
