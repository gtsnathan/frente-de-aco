# Frente de Aço

RTS 3D de navegador ambientado na Segunda Guerra, no estilo dos clássicos de estratégia dos anos 90. Escolha Aliados ou Eixo, produza infantaria, tanques e artilharia, capture poços de petróleo e destrua o QG inimigo. Funciona no PC e no celular (Three.js).

> A versão 2D anterior continua no histórico do Git (commit `1dcaa81`).

## Como jogar

- **PC:** clique ou arraste para selecionar, botão direito move ou ataca, duplo clique pega todas do mesmo tipo. WASD ou setas movem a câmera, `Q`/`E` giram, roda do mouse dá zoom.
- **Celular:** toque numa unidade para selecionar (toque duplo pega todas do mesmo tipo), toque no chão para mover e no inimigo para atacar. Um dedo arrasta a câmera, pinça dá zoom.
- **Atalhos:** `1` `2` `3` produzem infantaria, tanque e artilharia, `T` seleciona todas as tropas, `P` pausa, `Espaço` volta para a base, `Esc` limpa a seleção.
- Cada poço de petróleo capturado aumenta a renda. Infantaria é fraca contra tanques; artilharia tem alcance longo e dano em área.

## Estrutura

```
index.html          o jogo inteiro (HTML + CSS + JS; carrega o Three.js r128 do cdnjs)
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
