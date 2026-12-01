# Frente de Aço

RTS de navegador no estilo dos clássicos de estratégia dos anos 90. Construa sua base, colete minério, gerencie energia e destrua a base inimiga. Funciona no PC e no celular.

## Como jogar

- **Celular:** arraste para mover a câmera, pinça para zoom, toque numa unidade para selecionar (toque duplo pega todas do mesmo tipo), toque no chão para mover e no inimigo para atacar.
- **PC:** arraste com o mouse para selecionar em caixa, clique para dar ordens, WASD ou setas movem a câmera, roda do mouse dá zoom.
- **Atalhos:** `E` seleciona todas as tropas, `Q` ataque em movimento, `X` parar, `H` volta para a base, `P` pausa, `Esc` cancela.
- Ordem sugerida: Usina → Refinaria → Quartel → Fábrica → defesas → Radar.

## Estrutura

```
index.html          o jogo inteiro (HTML + CSS + JS, sem dependências)
wrangler.jsonc      configuração do Cloudflare Workers (assets estáticos)
.assetsignore       arquivos que não vão para o site
```

## Publicar no Cloudflare Workers

**Pelo painel (recomendado):** Cloudflare → Workers & Pages → Create → Import a repository → escolha este repositório. Deixe o comando de build vazio e o deploy como `npx wrangler deploy`. Cada `git push` publica de novo.

**Pela linha de comando:**

```bash
npx wrangler login
npx wrangler deploy
```

O jogo fica em `https://frente-de-aco.<seu-subdominio>.workers.dev/`.

## Rodar localmente

Basta abrir `index.html` no navegador, ou:

```bash
npx wrangler dev
```
