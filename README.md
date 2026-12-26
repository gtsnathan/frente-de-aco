# Frente de Aço

RTS 3D da Segunda Guerra Mundial para navegador e Android: 9 missões (Aliados e Eixo), Escaramuça, clima, eventos aleatórios e dificuldade progressiva.

## Arquivos do site (na raiz)
`index.html` (o jogo inteiro), `sw.js`, `manifest.webmanifest`, `icon.png`, `wrangler.jsonc`, `.assetsignore`.

A versão 3D anterior está no ramo `backup-3d-anterior`.

## Cloudflare
Importe o repositório em Workers & Pages. Build command vazio, deploy command `npx wrangler deploy`.

## APK pelo GitHub Actions
Na aba **Actions → Gerar APK** (roda sozinho quando o `index.html` muda, ou toque em **Run workflow**), baixe o artefato `frente-de-aco-apk`, extraia o .zip e instale o `frente-de-aco.apk` (permita "instalar apps desconhecidos").

É um APK de teste (debug). Cada compilação usa uma chave nova: para atualizar, desinstale o anterior (o progresso é apagado).
Para a Play Store é preciso um AAB assinado com chave própria.

## Controles
Celular: arraste move a câmera, pinça dá zoom, ⟲ ⟳ (ou girar dois dedos) giram, toque seleciona e dá ordens.
PC: arrastar seleciona, botão direito arrasta a câmera, WASD move, `Q`/`E` giram, roda dá zoom, `T` seleciona todos, `G` avança atacando, `X` para, `F` velocidade, `P` pausa.

Poços de petróleo: leve infantaria ou jipe até eles para capturar e receber suprimentos.

## Alterar o código
Em `fonte/`: `npm install` e `node build.mjs --release` (gera `fonte/dist/index.html`).

Bibliotecas: Three.js (MIT). Fontes Black Ops One e Chakra Petch (SIL OFL).
