import type { BoardSnapshot, ExtensionMessage, ExtensionResponse } from "./types";

type ExternalChrome = {
  runtime?: {
    sendMessage: (
      extensionId: string,
      message: unknown,
      callback?: (response: unknown) => void,
    ) => void;
    lastError?: { message?: string };
  };
};

function getPageChrome(): ExternalChrome | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { chrome?: ExternalChrome }).chrome;
}

/** Defina NEXT_PUBLIC_EXTENSION_ID no .env.local após carregar a extensão em chrome://extensions */
export const EXTENSION_ID =
  process.env.NEXT_PUBLIC_EXTENSION_ID?.trim() || "";

export class ExtensionNotDetectedError extends Error {
  constructor(message = "Extensão não detectada") {
    super(message);
    this.name = "ExtensionNotDetectedError";
  }
}

export function isExtensionConfigured(): boolean {
  return Boolean(EXTENSION_ID);
}

export function getRuntimeDiagnostics() {
  const chromeApi = getPageChrome();
  const origin =
    typeof window !== "undefined" ? window.location.origin : "(ssr)";
  return {
    extensionId: EXTENSION_ID || null,
    origin,
    hasChromeRuntime: Boolean(chromeApi?.runtime?.sendMessage),
  };
}

export function callExtension<T = unknown>(
  message: ExtensionMessage,
): Promise<ExtensionResponse<T>> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new ExtensionNotDetectedError("Ambiente sem window"));
      return;
    }

    if (!EXTENSION_ID) {
      reject(
        new ExtensionNotDetectedError(
          "Configure NEXT_PUBLIC_EXTENSION_ID com o ID da extensão",
        ),
      );
      return;
    }

    const chromeApi = getPageChrome();
    if (!chromeApi?.runtime?.sendMessage) {
      reject(
        new ExtensionNotDetectedError(
          `chrome.runtime indisponível em ${window.location.origin}. A origem precisa estar em externally_connectable da extensão (ex.: http://localhost:3000/*). Recarregue a extensão após alterar o manifest.`,
        ),
      );
      return;
    }

    chromeApi.runtime.sendMessage(EXTENSION_ID, message, (response) => {
      const lastError = chromeApi.runtime?.lastError;
      if (lastError) {
        reject(
          new ExtensionNotDetectedError(
            lastError.message ||
              "Falha na comunicação com a extensão. Confira o ID e recarregue a extensão.",
          ),
        );
        return;
      }
      if (!response) {
        reject(
          new ExtensionNotDetectedError(
            "Extensão não respondeu. Recarregue em chrome://extensions.",
          ),
        );
        return;
      }
      resolve(response as ExtensionResponse<T>);
    });
  });
}

export async function fetchBoardFromExtension(): Promise<BoardSnapshot> {
  const res = await callExtension<BoardSnapshot>({ type: "GET_ALL_BOOKMARKS" });
  if (!res.ok || !res.data) {
    throw new Error(res.error || "Não foi possível carregar os bookmarks");
  }
  return res.data;
}

export async function setBookmarkMetadata(
  id: string,
  data: Partial<BoardSnapshot["metadata"][string]>,
) {
  const res = await callExtension({ type: "SET_METADATA", id, data });
  if (!res.ok) throw new Error(res.error || "Falha ao atualizar metadados");
  return res.data;
}

export async function deleteBookmarkRemote(id: string) {
  const res = await callExtension({ type: "DELETE_BOOKMARK", id });
  if (!res.ok) throw new Error(res.error || "Falha ao excluir bookmark");
  return res.data;
}

export async function pingExtension(): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const res = await callExtension<{ version: string }>({ type: "PING" });
    if (!res.ok) return { ok: false, error: res.error || "PING falhou" };
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Extensão não detectada",
    };
  }
}
