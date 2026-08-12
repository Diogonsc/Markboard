# Markboard

Organizador kanban dos favoritos do Chrome. A extensão lê/escreve `chrome.bookmarks`; o web app Next.js gerencia colunas e ordem. Metadados ficam em `chrome.storage.local` + IndexedDB — sem duplicar bookmarks em banco externo.

## Setup local

```bash
npm install
cp .env.example .env.local
# preencha NEXT_PUBLIC_EXTENSION_ID após carregar a extensão
npm run extension:prepare
npm run build:extension
npm run dev
```

1. Em `chrome://extensions`, carregue a pasta `extension/`
2. Copie o ID → `.env.local` (`NEXT_PUBLIC_EXTENSION_ID`)
3. Reinicie o `npm run dev`

## Deploy produção (hoje)

### 1. Web app (Vercel)

Variáveis:

```env
NEXT_PUBLIC_APP_URL=https://SEU-APP.vercel.app
NEXT_PUBLIC_EXTENSION_ID=<id-da-store>
# opcional, depois de publicar:
# NEXT_PUBLIC_CHROME_STORE_URL=https://chromewebstore.google.com/detail/...
```

### 2. Extensão (Chrome Web Store)

```bash
# com a URL pública já definida no .env.local:
NEXT_PUBLIC_APP_URL=https://SEU-APP.vercel.app
VITE_APP_URL=https://SEU-APP.vercel.app

npm run extension:prod
```

Isso gera `dist-extension/markboard-extension.zip` (só `manifest`, `background.js`, `icons`, `popup`).

Ordem recomendada:

1. Deploy do site na Vercel (pode usar um ID temporário)
2. `npm run extension:prod` com a URL real
3. Upload do zip na Store → copiar Extension ID
4. Atualizar `NEXT_PUBLIC_EXTENSION_ID` na Vercel → redeploy
5. Colar a URL de `/privacy` no formulário da Store
6. Screenshots + justificativa de permissões → Submit

## Scripts

| Script | Função |
|--------|--------|
| `npm run extension:prepare` | Gera `manifest.json` (dev + origem do `.env`) |
| `npm run build:extension` | Build do popup React/shadcn |
| `npm run extension:prod` | Manifest só produção + build + zip limpo |

## Privacidade

Página pública: `/privacy`

## Stack

Next.js 16 · React 19 · Tailwind 4 · shadcn/ui · @dnd-kit · Dexie · Framer Motion · Chrome MV3
