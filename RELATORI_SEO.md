# Relatório de SEO — Summer Love 027

**Data:** 27/12/2026
**Escopo:** site e-commerce React (SPA) com Vite, React Router 7, Supabase
**Arquivos analisados:** index.html, App.tsx, routes.tsx, App.css, index.css, CatalogoPublico.tsx, ProdutoPublico.tsx, SacolaPublica.tsx, CheckoutPublico.tsx, LoginAdmin.tsx, vite.config.ts, public/.htaccess, migrations SQL.

---

## 1. Situação atual (o que existe)

- **index.html** — `<title>` estático, sem meta description, sem Open Graph, sem Twitter Card, sem canonical, sem hreflang, sem JSON-LD, sem favicon customizado (usa `/vite.svg`), sem preload de fontes.
- **SPA pura** — todas as páginas renderizam via JS (`#root`). Meta tags dinâmicas (título, descrição, OG) **não são atualizadas** por página: nenhum `document.title` ou meta dinâmico existe em nenhum componente.
- **Rotas** (`routes.tsx`): `/`, `/produto/:slug`, `/sacola`, `/checkout`, `/admin/login`, `/admin`, `*`. Sem rotas de categoria/filtro dedicadas.
- **Slugs** — únicos e sem case (`summerlove_produtos.slug` unique, `slugify`), com `_` para categoria.
- **Imagens** — `alt` presente no produto (dinâmico via `demo?.alt`/`texto_alternativo`), mas sem `width`/`height` explícitos no HTML (CLS potential), sem `srcset`/`sizes`.
- **Robots** — **não existe** `robots.txt`. Sem arquivo `sitemap.xml`.
- **HTTPS** — não verificado (sem config de deploy). `.htaccess` só reescreve para SPA.
- **Performance** — builds em chunks por rota (bom), mas `index` chunk 587 kB (após CSS/JS otimizado ainda >500 kB aviso). Sem `font-display`/`preconnect` explicitados.
- **Dados comerciais** — Supabase sem produtos/variações/frete ativos; catálogo demo usada quando sem cliente. Isso afeta SEO (nada para indexar em produção real hoje).

---

## 2. Pontos fortes

1. **Slugs semáforo** (unique, lowercased, sem acento) — boa base para URLs limpas e estáveis.
2. **Alt text de imagem** no catálogo e produto (though some images use `demo?.alt`; alternativa fallback existente).
3. **Rotas por recurso** (`/produto/:slug`) — boa para indexação por item.
4. **Loading/estados de erro** com `<main className="route-message">` e `<h1>` — sem layout shift de rota em erro (mas ainda SPA).
5. **Sitemap/schema** não existem — não há risco de meta tags inválidas; é só falta.

---

## 3. Prioridade alta (bloqueiam indexação/impacto direto)

### 3.1 Meta tags por página (título, descrição, OG, Twitter)
Atualmente `index.html` tem só `<title>` estático. Sem `<meta name="description">` nem OG/Twitter. Isso significa que links compartilhados e snippets de busca ficam sem dados úteis.

**Recomendação:** criar um helper `usePageMeta({ title, description, image, canonical, ogType })` que atualiza `document.title` e metas via `useEffect`. Aplicar em `Storefront`, `CatalogoPublico`, `ProdutoPublico`, `SacolaPublica`, `CheckoutPublico`.

Exemplo de meta para produto (dados dinâmicos via produto):
```tsx
usePageMeta({
  title: `${produto.nome} — Summer Love 027`,
  description: produto.descricao.slice(0, 150),
  image: imageUrl ?? '/demo/look-1.jpg',
  canonical: `https://.../produto/${produto.slug}`,
  ogType: 'product',
  product: { id, price, currency: 'BRL', availability: 'in_stock' },
});
```

### 3.2 Sitemap e robots.txt
Faltam completamente. Sem `robots.txt` o crawler é permitido por padrão (OK), mas sem sitemap você perde descoberta de URLs novas e prioridade.

**Recomendação:** gerar `public/sitemap.xml` (ou dinamicamente via build) com `/`, `/produto/<slug>` por produto ativo, `/sacola` (opcional — talvez `noindex`), e `public/robots.txt` apontando para `sitemap.xml`.

Cuidado: `/checkout`, `/sacola`, `/admin/*` devem ser `noindex` (não são páginas de descoberta).

### 3.3 Title e headings hierárquicos
- `/` tem `<h1>` único ("Vista os dias…") — bom.
- `CatalogoPublico` usa `<h2>` ("Escolhas Summer") dentro de `<section>` — OK, mas sem `<h1>` de página (a home já tem). Para a catálogo como página própria, recomendamos `<h1>` na seção.
- `ProdutoPublico` tem `<h1>` do nome do produto — ótimo.
- `CheckoutPublico` usa `<h1>` "Finalizar compra" e `<h2>` de etapas — OK, mas checkout normalmente não deve ser indexado.

**Recomendação:** garantir exatamente um `<h1>` por página renderizada e hierarquia `h1 → h2 → h3` sem saltos. O catálogo (se virar rota) precisa de `<h1>`.

### 3.4 Images: dimensions, lazy, srcset
Imagens de catálogo/produto usam `loading="lazy"` (bom) mas sem `width`/`height` → CLS. Sem `srcset` para retinas/performance.

**Recomendação:** adicionar `width`/`height` fixos (proporção 4:5 do design) e `srcset`/`sizes` se as imagens forem geradas em múltiplas resoluções (Supabase Storage não gera automaticamente; considerar `supabase image` transforms se disponíveis).

---

## 4. Prioridade média

### 4.1 JSON-LD structured data
Faltam dados estruturados. Para e-commerce de moda, útil:
- `Organization` / `WebSite` na home.
- `Product` + `Offer` (preço, moeda BRL, availability) nas páginas de produto.
- `BreadcrumbList` nas categorias/produtos.
- `LocalBusiness` (Vila Velha, ES) se quiser SEO local.

**Recomendação:** injetar `<script type="application/ld+json">` via helper (com dados do produto/categoria), usando `Product` com `Offer` e `aggregateRating` se houver avaliações (hoje não).

### 4.2 Canonical e links canônicos
Sem `canonical`. Para `/produto/:slug` e filtros (busca/categoria), definir canônico para a URL principal (evitar duplicidade com `?sort=`/`?category=`).

**Recomendação:** adicionar `<link rel="canonical">` por página; para filtros com query string, canônico para a versão sem filtro (se for parâmetro de ordenação) ou `noindex` para filtros de busca.

### 4.3 Dados estruturados de categorias
Categorias (`Moda praia`, etc.) existem em DB mas não são rotas dedicadas. Se houver demanda, criar `/categoria/:slug` com conteúdo único (não só filtro) para indexação por termo de categoria.

### 4.4 Sitema do catálogo dinâmico
Sitemap estático com demo não serve para produto real. Ideal: gerar sitemap em build/runtime a partir de `summerlove_produtos` com `status='publicado'`. Alternativa: `sitemap` dinâmico via edge function/servidor.

### 4.5 robots.txt
Criar com `User-agent: *`, `Allow: /`, `Disallow: /checkout`, `/sacola`, `/admin`, e `Sitemap: https://.../sitemap.xml`. Verificar se `/admin` está protegido (é, via auth) mas ainda assim não deve indexar.

---

## 5. Prioridade baixa / boas práticas

- **Favicon** — trocar `/vite.svg` por logo real (`/brand/summer-love-instagram.png` ou favicon otimizado).
- **Open Graph imagem** — precisam de imagens 1200x630 (OG) e 1024x1024 (OG para WhatsApp/Instagram); usar imagens do catálogo quando disponíveis.
- **Preconnect** a `supabase.co` e `pix...`/provedor de pagamento para reduzir RTT.
- **Fontes** — `font-display: swap` já implícito via CSS? Verificar; se usar Google Fonts, preconnect. Atualmente usa serif do sistema + Arial, sem webfonts (bom para performance, mas opcional de personalizar).
- **URLs amigáveis** — `slug` já bom; evitar IDs na URL.
- **Links internos** — breadcrumbs/links para categoria a partir do produto (melhorar navegação e descoberta).
- **Hreflang** — só se houver versões em inglês; hoje é pt-BR only, não necessário.
- **Structured data de reviews** — só quando houver avaliações reais (não inventar).
- **TTFB/hosting** — SPA em CDN; garantir cache de assets com hash e `Cache-Control`. `.htaccess` não define cache.
- **Mobile** — viewport ok; verificar contraste/foco (review impeccable mencionou foco).

---

## 6. Riscos/observações

- **Checkout/sacola não devem indexar** — mas hoje não há `noindex`; garantir via meta ou `robots.txt`.
- **Demo data** — se o site publicar com dados demo (`itensDemonstracao`), isso pode indexar produtos fictícios. Em produção com Supabase real, o catálogo real deve substituir; garantir que demo não seja servida publicamente.
- **Sem SSR/SSG** — Google indexa SPA via JS, mas é mais lento e frágil para previews de link. Se SEO for crítico, considerar migração para SSG (ex.: Vite SSG/SSR, Next/Astro) ou pré-render estático de rota (`/` e produto estático em build). Para MVP, meta dinâmica + sitemap resolve a maior parte.
- **Supabase Storage URLs** — imagens com signed URL expiram; usar `alt` e URL pública/canonical estável para OG (não signed).

---

## 7. Checklist de implementação sugerido (ordem)

1. Criar `public/robots.txt` + `public/sitemap.xml` (estático inicial) e `usePageMeta`.
2. Adicionar meta description/OG/Twitter em `index.html` (defaults) e sobrescrever por página via helper.
3. `<h1>` único em cada página pública (catálogo como página).
4. `canonical` por página (produto/categoria/home); `noindex` em sacola/checkout/admin.
5. JSON-LD `Organization`+`WebSite` na home e `Product`+`Offer` nos produtos.
6. `width`/`height` nas imagens de produto/catálogo; `loading="lazy"` mantido; `decoding="async"`.
7. Favicon real + OG image 1200x630.
8. Sitemap dinâmico de produtos publicados (build/runtime) e exclusão de demo em produção.
9. Preconnect a domínios externos (Supabase, provedor de pagamento).
10. Se SEO crescer: avaliar SSG/SSR para meta garantida (ou pré-render estático das páginas principais).

---

## 8. Resumo executivo

O site tem base de URLs limpas e slugs corretos, mas **não tem nenhuma meta tag por página, sitemap, robots.txt, JSON-LD, canonical ou Open Graph**. Como é SPA, isso é o principal gargalo de SEO: previews de link e snippets ficam genéricos, e a descoberta de produtos/categorias depende só do link único. Prioridade alta: meta tags por página + sitemap/robots + JSON-LD de produto/organização. Média: canonical/noindex em páginas transacionais e dimensões de imagem. Sem SSR/SSG o Google consegue indexar por JS, mas com mais latência; se o tráfego de busca for estratégico, planejar pré-render/SSG.
