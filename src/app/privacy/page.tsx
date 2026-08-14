import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Privacidade — Markboard",
  description: "Política de privacidade do Markboard (extensão e web app).",
};

export default function PrivacyPage() {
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
        Política de privacidade
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Última atualização: 12 de agosto de 2026
      </p>

      <div className="prose prose-neutral mt-8 max-w-none space-y-6 text-sm leading-relaxed text-foreground">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">1. Visão geral</h2>
          <p className="text-muted-foreground">
            O Markboard é um organizador visual (kanban) dos favoritos já salvos
            no navegador. A extensão Chrome lê e escreve diretamente na API
            nativa <code>chrome.bookmarks</code>. O web app exibe e organiza
            esses itens. Não mantemos um banco de dados na nuvem na versão atual
            (Fase 1).
          </p>
        </section>

        <Separator />

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">2. Dados que acessamos</h2>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            <li>
              <strong className="text-foreground">Bookmarks do Chrome</strong>{" "}
              (título, URL, pasta, data): lidos e eventualmente criados,
              movidos ou removidos sob sua ação.
            </li>
            <li>
              <strong className="text-foreground">Metadados do kanban</strong>{" "}
              (coluna, posição, tags, cor, notas): salvos apenas em{" "}
              <code>chrome.storage.local</code> e em cache IndexedDB no seu
              navegador.
            </li>
            <li>
              <strong className="text-foreground">Aba ativa</strong> (título e
              URL): lidos somente quando você abre o popup e salva a página
              atual.
            </li>
          </ul>
        </section>

        <Separator />

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">3. Onde os dados ficam</h2>
          <p className="text-muted-foreground">
            Tudo permanece no seu dispositivo/navegador. Não enviamos bookmarks
            nem metadados para servidores nossos. O web app se comunica com a
            extensão instalada no mesmo Chrome via{" "}
            <code>chrome.runtime</code> (origens autorizadas no manifesto).
          </p>
        </section>

        <Separator />

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">4. Serviços de terceiros</h2>
          <p className="text-muted-foreground">
            Para exibir ícones de sites, o web app pode solicitar favicons ao
            serviço público do Google (
            <code>google.com/s2/favicons</code>), enviando apenas o hostname da
            URL do bookmark. Fontes do site podem ser carregadas via Google
            Fonts no build/hospedagem do web app.
          </p>
        </section>

        <Separator />

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">5. Permissões da extensão</h2>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            <li>
              <code>bookmarks</code> — ler/escrever favoritos nativos.
            </li>
            <li>
              <code>storage</code> — guardar metadados do kanban localmente.
            </li>
            <li>
              <code>activeTab</code> — obter título/URL da aba ao salvar pelo
              popup.
            </li>
          </ul>
        </section>

        <Separator />

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">6. Retenção e exclusão</h2>
          <p className="text-muted-foreground">
            Metadados locais existem enquanto a extensão/site estiverem em uso
            neste perfil do navegador. Remover a extensão ou limpar dados do
            site apaga o storage/cache local. Excluir um card no Markboard remove
            também o bookmark correspondente no Chrome.
          </p>
        </section>

        <Separator />

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">7. Contato</h2>
          <p className="text-muted-foreground">
            Dúvidas sobre privacidade: use a{" "}
            <Link
              href="/contato"
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              página de contato
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
