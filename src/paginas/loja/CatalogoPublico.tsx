import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSupabaseClient } from '../../lib/supabase';
import { carregarCatalogoPublico, filtrarCatalogo, itensDemonstracao, type ItemCatalogo, type OrdenacaoCatalogo } from '../../funcionalidades/catalogo/catalogoPublico';
import type { Categoria } from '../../tipos/database';
import { usePageMeta } from '../../funcionalidades/seo/usePageMeta';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function CatalogoPublico() {
  usePageMeta({
    title: 'Coleção de verão — Summer Love 027',
    description: 'Escolhas de looks e peças de verão da Summer Love 027: moda praia, looks leves, para sair e novidades. Peças selecionadas para levar o verão com você.',
    canonical: '/#colecao',
    ogType: 'website',
  });
  const client = getSupabaseClient();
  const [items, setItems] = useState<ItemCatalogo[]>(client ? [] : itensDemonstracao);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(Boolean(client));
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState<OrdenacaoCatalogo>('recentes');

  const load = useCallback(async () => {
    if (!client) {
      setItems(itensDemonstracao);
      setCategories([]);
      setError(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const result = await carregarCatalogoPublico(client);
      setItems(result.items);
      setCategories(result.categories);
    } catch {
      setItems([]);
      setCategories([]);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => { void load(); }, [load]);

  const visibleItems = useMemo(() => filtrarCatalogo(items, search, categoryId, sort), [items, search, categoryId, sort]);
  const demo = !client;

  function clearFilters() {
    setSearch('');
    setCategoryId('');
    setSort('recentes');
  }

  return <section className="collection" id="novidades" aria-labelledby="colecao">
    <div className="section-heading"><div><p className="eyebrow">UM POUQUINHO DE VERÃO, SEMPRE</p><h2 id="colecao">Escolhas <i>Summer</i></h2></div><a href="https://www.instagram.com/summerlove027/">Ver no Instagram ↗</a></div>
    {demo && <p className="demo-note" role="note">Vitrine de demonstração · imagens inspiradas nas publicações do Instagram · nomes e valores ilustrativos</p>}
    <div className="catalog-controls">
      <label>Buscar peças<input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Nome, categoria…" /></label>
      <label>Categoria<select value={categoryId} onChange={event => setCategoryId(event.target.value)}><option value="">Todas as categorias</option>{(demo ? Array.from(new Map(items.map(item => [item.categoriaId, item.categoriaNome])).entries()).filter(([id]) => id) : categories.map(category => [category.id, category.nome] as [string, string])).map(([id, name]) => <option key={id} value={id ?? ''}>{name}</option>)}</select></label>
      <label>Ordenar por<select value={sort} onChange={event => setSort(event.target.value as OrdenacaoCatalogo)}><option value="recentes">Mais recentes</option><option value="menor-preco">Menor preço</option><option value="maior-preco">Maior preço</option></select></label>
    </div>
    {loading ? <p className="catalog-state" role="status">Carregando a coleção…</p> : error ? <div className="catalog-state" role="alert"><p>Não conseguimos carregar a coleção agora.</p><button type="button" onClick={() => void load()}>Tentar novamente</button></div> : visibleItems.length === 0 ? <div className="catalog-state"><p>{items.length ? 'Nenhuma peça encontrada com esses filtros.' : 'Novas peças chegando em breve.'}</p>{items.length > 0 && <button type="button" onClick={clearFilters}>Limpar busca e filtros</button>}</div> : <div className="product-grid">{visibleItems.map((item, index) => <article className="product-card" key={item.id}>
      <a className="product-image" href={`/produto/${item.slug}`}>{item.imageUrl || item.demo ? <img src={item.imageUrl ?? '/demo/look-1.jpg'} alt={item.alt} loading="lazy" /> : <span className="catalog-image-placeholder">Foto em breve</span>}{item.tag && <span className="product-tag">{item.tag}</span>}<a className="quick-view" href={`/produto/${item.slug}`} aria-label={`Conhecer peça ${item.nome}`}>Conhecer peça ↗</a></a>
      <div className="product-info"><div><h3>{item.nome}</h3><p>{item.descricao || item.categoriaNome}</p></div><span className="product-heart" aria-hidden="true">♡</span></div>
      <p className="product-price">{currency.format(item.precoCentavos / 100)}</p>{item.demo && <span className="demo-index">DEMO · 0{index + 1}</span>}
    </article>)}</div>}
  </section>;
}
