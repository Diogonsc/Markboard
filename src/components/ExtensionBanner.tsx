"use client";

import { useMemo } from "react";
import type { ConnectionState } from "@/hooks/useBoard";
import { EXTENSION_ID, getRuntimeDiagnostics } from "@/lib/extension-bridge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ExtensionBannerProps {
  connection: ConnectionState;
  detail?: string | null;
  onRetry: () => void;
}

const CHROME_STORE_URL =
  process.env.NEXT_PUBLIC_CHROME_STORE_URL?.trim() ||
  "https://chromewebstore.google.com/";

export function ExtensionBanner({
  connection,
  detail,
  onRetry,
}: ExtensionBannerProps) {
  const diagnostics = useMemo(() => {
    if (typeof window === "undefined") return null;
    return getRuntimeDiagnostics();
  }, [connection]);

  if (connection === "connected" || connection === "checking") return null;

  const originHint =
    diagnostics?.origin && !diagnostics.hasChromeRuntime
      ? ` Origem atual: ${diagnostics.origin}. Confirme que esta URL está em externally_connectable da extensão.`
      : "";

  const content = {
    "missing-config": {
      title: "Extensão não configurada neste deploy",
      body: "O site precisa do NEXT_PUBLIC_EXTENSION_ID da extensão publicada. Peça ao mantenedor para configurar a variável na Vercel.",
      action: "Tentar de novo",
    },
    "missing-extension": {
      title: "Instale a extensão Markboard",
      body: `${detail || "Não foi possível falar com a extensão."}${originHint} Instale pelo Chrome Web Store e recarregue esta página.`,
      action: "Tentar de novo",
    },
    "offline-cache": {
      title: "Mostrando cache local",
      body: `${detail || "A extensão não respondeu."} Você está vendo a última cópia salva neste navegador.${originHint}`,
      action: "Tentar sincronizar",
    },
  }[connection];

  return (
    <Alert className="mb-4 border-[var(--amber-line)] bg-[var(--amber-soft)] text-foreground">
      <AlertTitle>{content.title}</AlertTitle>
      <AlertDescription className="text-muted-foreground">
        {content.body}
      </AlertDescription>
      {EXTENSION_ID ? (
        <p className="mt-2 font-mono text-[11px] text-muted-foreground">
          EXTENSION_ID={EXTENSION_ID}
          {diagnostics?.origin ? ` · ${diagnostics.origin}` : ""}
          {diagnostics
            ? ` · chrome.runtime=${diagnostics.hasChromeRuntime ? "ok" : "ausente"}`
            : ""}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={onRetry}>
          {content.action}
        </Button>
        <a
          href={CHROME_STORE_URL}
          target="_blank"
          rel="noreferrer"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Chrome Web Store
        </a>
        <a
          href="/privacy"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          Privacidade
        </a>
      </div>
    </Alert>
  );
}
