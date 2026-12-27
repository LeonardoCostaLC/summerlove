# DESIGN.md — Summer Love 027

## 1. Visual Theme & Atmosphere

Summer Love é uma loja virtual de roupas e acessórios femininos com ateliê em Vila Velha, ES. A atmosfera é leve, feminina e solar: tons de pêssego, creme e rosa queimado sobre fundo off-white, com fotografia em destaque e tipografia serif para títulos. O tom é de boutique de verão — descontraído, acolhedor, com foco em peças e não em interface. Nada de neon, nada de escuro agressivo. A cor principal é um rosa quente (#ef2b79) usado com parcimônia em CTAs, tags e destaques.

## 2. Color Palette & Roles

- `--cream` (#f8ebce) — fundo de painéis administrativos e destaques secundários
- `--paper` (#fffaf2) — fundo principal da loja e páginas públicas
- `--pink` (#ef2b79) — cor de marca: CTAs, tags, corações, links de ação, estado ativo de abas
- `--ink` (#392d28) — texto principal, títulos, fundo da barra de anúncio
- `--muted` (#786a62) — texto secundário, legendas, estados inativos
- `--line` (#eadcc6) — bordas, divisórias, linhas sutis
- `--serif` ('Bodoni 72','Didot','Times New Roman',serif) — títulos e destaques
- `--sans` (Arial,Helvetica,sans-serif) — corpo de texto, formulários, UI

## 3. Typography Rules

- Títulos (h1, h2, seções): fonte serif, peso 400, letter-spacing negativo (-0.03em a -0.045em), tamanhos responsivos de clamp(36px, 5vw, 82px)
- Corpo de texto: Arial/Helvetica, 15px, line-height 1.5 a 1.8 para leitura longa
- Labels, hints, metadados: 10px–12px, letter-spacing 0.04em a 0.18em, cor `--muted`
- Itálico serif para notas e destaques sutis (ex: "mais bonitos.", "Summer" em itálico)

## 4. Component Stylings

- Botão primário (`--pink`): fundo rosa, texto branco, min-height 44px, padding 0 21px, fonte 11px, letter-spacing 0.05em, sem borda
- Botão secundário (`--ink`): fundo escuro, texto off-white, mesma métrica do primário
- Botão fantasma: fundo transparente, borda 1px `--line`, texto `--ink`, hover com cor `--pink`
- Input: fundo `#fffdf8`, borda 1px `#cfbda5`, sem border-radius, min-height 44px, foco com outline 3px `#a91755`
- Card de produto: imagem 4:5 com object-fit cover, tag absoluta no canto superior esquerdo, quick-view absoluto no rodapé, coração rosa à direita
- Badge de status: padding 6px 8px, fonte 10px, fundo varia por status (publicado = verde claro, pausado = laranja claro)
- Painel admin: fundo `#fffdf8`, borda 1px `--line`, padding 24px, título serif 27px

## 5. Layout Principles

- Container máximo: 1240px, centralizado, padding horizontal responsivo (max(calc((100vw - 1240px)/2), 5vw))
- Grid de produtos: 4 colunas desktop, 2 colunas mobile, gap 17px desktop / 12px mobile
- Barra superior da loja: 76px, grid 1fr 2fr 1fr, logo à esquerda, navegação centro, sacola à direita
- Hero: grid 1.04fr .96fr, fundo `--cream`, imagem à direita, texto à esquerda, min-height 580px
- Abas admin: flex row, border-bottom 1px `--line`, estado ativo com border-bottom 2px `--pink`
- Checkout: layout grid 1fr .65fr desktop, 1 coluna mobile, resumo sticky no topo

## 6. Depth & Elevation

- Sem sombras pesadas. Elevação sutil via bordas (`--line`) e fundos ligeiramente diferentes (`--cream` sobre `--paper`)
- Hover de imagem de produto: transform scale 1.035, transição 0.4s
- Focus-visible: outline 3px `#a91755`, offset 3px
- Estados ativos de aba: border-bottom 2px `--pink`, texto `--ink`

## 7. Do's and Don'ts

**Do:**
- Use fotografia real ou de alta qualidade como protagonista
- Mantenha tipografia serif para títulos e sem serif para UI
- Use `--pink` com parcimônia (CTAs, tags, estados ativos)
- Mantenha espaçamento generoso e respiro entre seções
- Use itálico serif para notas sutis e destaques

**Don't:**
- Não use cores neon ou escuras agressivas
- Não use sombras de caixa pesadas
- Não use mais de duas famílias tipográficas
- Não sobrecarregue cards de produto com muitos elementos sobrepostos
- Não use border-radius em inputs (manter arestas retas)

## 8. Responsive Behavior

- Mobile (< 760px): hero 1 coluna, navegação em linha rolável, grid de produtos 2 colunas, showroom 1 coluna
- Tablet (< 1024px): ajustar padding e gap proporcionalmente
- Touch targets mínimos: 44px
- Fontes escalam com clamp() e vw para títulos grandes

## 9. Agent Prompt Guide

Ao gerar novas telas para o Summer Love:
1. Comece com a paleta de cores definida (cream, paper, pink, ink, muted, line)
2. Use fonte serif para títulos e Arial/Helvetica para corpo e UI
3. Mantenha o container máximo de 1240px com padding responsivo
4. Botões primários sempre em `--pink`, secundários em `--ink`
5. Inputs sem border-radius, foco com outline `#a91755`
6. Imagens de produto em proporção 4:5 com object-fit cover
7. Não adicione sombras pesadas; use bordas sutis e fundos em camadas
8. Mantenha touch targets de pelo menos 44px
9. Use itálico serif para notas e destaques sutis