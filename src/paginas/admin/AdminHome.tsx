import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../funcionalidades/auth/useAuth';
import { getSupabaseClient } from '../../lib/supabase';
import type { Categoria, Produto, StatusProduto, Variacao } from '../../tipos/database';
import { ProductImageManager } from './ProductImageManager';
import { AdminPedidos } from './AdminPedidos';
import {
  hasDuplicateVariation,
  isOutOfStock,
  normalizeOption,
  parsePriceCents,
  parseStockUnits,
  slugify,
  variationLabel,
} from './catalogValidation';

// The Supabase connection intentionally has no generated production schema types in this checkout.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CatalogClient = { from: (table: string) => any };
const statuses: StatusProduto[] = ['rascunho', 'publicado', 'pausado', 'arquivado'];
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function AdminHome() {
  const { signOut } = useAuth();
  const client = getSupabaseClient();
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [products, setProducts] = useState<Produto[]>([]);
  const [variations, setVariations] = useState<Variacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'produtos' | 'categorias' | 'pedidos'>('produtos');
  const [editing, setEditing] = useState<Produto | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [initialStock, setInitialStock] = useState('0');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<StatusProduto>('rascunho');
  const [categoryName, setCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [variationEditingId, setVariationEditingId] = useState<string | null>(null);
  const [variationSize, setVariationSize] = useState('');
  const [variationColor, setVariationColor] = useState('');
  const [variationSku, setVariationSku] = useState('');
  const [variationStock, setVariationStock] = useState('0');

  const load = useCallback(async () => {
    if (!client) { setLoading(false); setError('Configure a conexão da loja com o Supabase para administrar o catálogo.'); return; }
    const db = client as unknown as CatalogClient;
    setLoading(true);
    setError('');
    const [categoryResult, productResult, variationResult] = await Promise.all([
      db.from('summerlove_categorias').select('*').order('ordem').order('nome'),
      db.from('summerlove_produtos').select('*').order('updated_at', { ascending: false }),
      db.from('summerlove_variacoes').select('*').order('created_at'),
    ]);
    if (categoryResult.error || productResult.error || variationResult.error) setError('Não foi possível carregar o catálogo. Verifique a conexão e tente novamente.');
    else {
      setCategories((categoryResult.data ?? []) as Categoria[]);
      setProducts((productResult.data ?? []) as Produto[]);
      setVariations((variationResult.data ?? []) as Variacao[]);
    }
    setLoading(false);
  }, [client]);

  useEffect(() => { void load(); }, [load]);

  function startEdit(product?: Produto) {
    setFormOpen(true);
    setEditing(product ?? null);
    setName(product?.nome ?? '');
    setDescription(product?.descricao ?? '');
    setPrice(product ? (product.preco_centavos / 100).toFixed(2).replace('.', ',') : '');
    setInitialStock('0');
    setCategoryId(product?.categoria_id ?? '');
    setStatus(product?.status ?? 'rascunho');
    setError('');
    setVariationEditingId(null);
    setVariationSize('');
    setVariationColor('');
    setVariationSku('');
    setVariationStock('0');
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cents = parsePriceCents(price);
    const stock = parseStockUnits(initialStock);
    if (!name.trim() || !slugify(name) || cents === null) {
      setError('Informe um nome válido e um preço como 129,90.');
      return;
    }
    if (!editing && stock === null) { setError('O estoque inicial precisa ser um número inteiro igual ou maior que zero.'); return; }
    if (!client) return;
    const db = client as unknown as CatalogClient;
    setSaving(true);
    setError('');
    const values = { nome: name.trim(), slug: slugify(name), descricao: description.trim(), preco_centavos: cents,
      categoria_id: categoryId || null, status, destaque: editing?.destaque ?? false };
    if (editing) {
      const { error: updateError } = await db.from('summerlove_produtos').update(values).eq('id', editing.id);
      setSaving(false);
      if (updateError) { setError('Não foi possível salvar. Confira se o slug já existe e tente novamente.'); return; }
    } else {
      const { data, error: insertError } = await db.from('summerlove_produtos').insert(values).select('id').single();
      if (insertError || !data?.id) {
        setSaving(false);
        setError('Não foi possível salvar o produto. Confira se o slug já existe e tente novamente.');
        return;
      }
      const { error: variationError } = await db.from('summerlove_variacoes').insert({
        produto_id: data.id,
        tamanho: null,
        cor: null,
        estoque: stock,
      });
      if (variationError) {
        setSaving(false);
        setError('Produto salvo, mas não foi possível criar a opção única. Abra o produto e tente novamente.');
        setFormOpen(false);
        await load();
        return;
      }
      setSaving(false);
    }
    setFormOpen(false);
    setEditing(null);
    await load();
  }

  function startVariationEdit(variation?: Variacao) {
    setVariationEditingId(variation?.id ?? null);
    setVariationSize(variation?.tamanho ?? '');
    setVariationColor(variation?.cor ?? '');
    setVariationSku(variation?.sku ?? '');
    setVariationStock(String(variation?.estoque ?? 0));
    setError('');
  }

  async function saveVariation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || !editing) return;
    const stock = parseStockUnits(variationStock);
    const size = normalizeOption(variationSize);
    const color = normalizeOption(variationColor);
    const sku = normalizeOption(variationSku);
    if (stock === null) { setError('O estoque precisa ser um número inteiro igual ou maior que zero.'); return; }
    if (size && size.length > 30) { setError('O tamanho deve ter até 30 caracteres.'); return; }
    if (color && color.length > 50) { setError('A cor deve ter até 50 caracteres.'); return; }
    if (sku && sku.length > 80) { setError('O SKU deve ter até 80 caracteres.'); return; }
    if (hasDuplicateVariation(variations.filter(item => item.produto_id === editing.id), variationEditingId, size, color)) {
      setError('Já existe uma variação com esse tamanho e essa cor.');
      return;
    }
    const db = client as unknown as CatalogClient;
    const values = { tamanho: size, cor: color, sku, estoque: stock };
    setSaving(true);
    setError('');
    const result = variationEditingId
      ? await db.from('summerlove_variacoes').update(values).eq('id', variationEditingId)
      : await db.from('summerlove_variacoes').insert({ ...values, produto_id: editing.id });
    setSaving(false);
    if (result.error) { setError('Não foi possível salvar. Confira se o SKU já está em uso.'); return; }
    startVariationEdit();
    await load();
  }

  async function deleteVariation(variation: Variacao) {
    if (!client || !editing || variations.filter(item => item.produto_id === editing.id).length < 2) return;
    if (!window.confirm(`Excluir a variação ${variationLabel(variation.tamanho, variation.cor)} e seu estoque?`)) return;
    const db = client as unknown as CatalogClient;
    const { error: deleteError } = await db.from('summerlove_variacoes').delete().eq('id', variation.id);
    if (deleteError) setError('Não foi possível excluir a variação.');
    else {
      if (variationEditingId === variation.id) startVariationEdit();
      await load();
    }
  }

  async function createCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || !categoryName.trim()) return;
    if (!slugify(categoryName)) { setError('Use letras ou números no nome da categoria.'); return; }
    const db = client as unknown as CatalogClient;
    setSaving(true);
    setError('');
    const values = { nome: categoryName.trim(), slug: slugify(categoryName) };
    const result = editingCategoryId
      ? await db.from('summerlove_categorias').update(values).eq('id', editingCategoryId)
      : await db.from('summerlove_categorias').insert({ ...values, ordem: categories.length });
    setSaving(false);
    if (result.error) { setError('Não foi possível criar a categoria. Confira se o nome já está em uso.'); return; }
    setCategoryName('');
    setEditingCategoryId(null);
    await load();
  }

  async function toggleCategory(category: Categoria) {
    if (!client) return;
    const db = client as unknown as CatalogClient;
    const { error: updateError } = await db.from('summerlove_categorias').update({ ativa: !category.ativa }).eq('id', category.id);
    if (updateError) setError('Não foi possível atualizar a categoria.');
    else await load();
  }

  async function cycleStatus(product: Produto) {
    if (!client) return;
    const db = client as unknown as CatalogClient;
    const next = product.status === 'publicado' ? 'pausado' : product.status === 'pausado' ? 'publicado' : product.status;
    if (next === product.status) { startEdit(product); return; }
    const { error: updateError } = await db.from('summerlove_produtos').update({ status: next }).eq('id', product.id);
    if (updateError) setError('Não foi possível atualizar o produto.');
    else await load();
  }

  async function archiveProduct(product: Produto) {
    if (!client || product.status === 'arquivado') return;
    const db = client as unknown as CatalogClient;
    const { error: updateError } = await db.from('summerlove_produtos').update({ status: 'arquivado' }).eq('id', product.id);
    if (updateError) setError('Não foi possível arquivar o produto.');
    else await load();
  }

  return <main className="admin-shell">
    <header className="admin-bar"><div><span className="admin-kicker">SUMMER LOVE 027</span><h1>Seu cantinho de gestão</h1></div><button type="button" onClick={() => void signOut()}>Sair</button></header>
    <p className="admin-intro">Cuide das peças e novidades da sua loja.</p>
    <div className="admin-tabs" role="tablist" aria-label="Catálogo"><button type="button" role="tab" aria-selected={tab === 'produtos'} onClick={() => { setTab('produtos'); setFormOpen(false); }}>Produtos</button><button type="button" role="tab" aria-selected={tab === 'categorias'} onClick={() => { setTab('categorias'); setFormOpen(false); }}>Categorias</button><button type="button" role="tab" aria-selected={tab === 'pedidos'} onClick={() => { setTab('pedidos'); setFormOpen(false); }}>Pedidos</button></div>
    {error && <div className="admin-error" role="alert"><span>{error}</span><button type="button" onClick={() => void load()}>Tentar novamente</button></div>}
    {loading ? <p className="admin-state" role="status">Carregando catálogo…</p> : !client ? <div className="admin-state"><p>O catálogo fica indisponível até conectar o ambiente Summer Love ao Supabase.</p></div> : tab === 'produtos' ? <section className="admin-panel">
      <div className="admin-panel-head"><h2>Produtos <span>{products.length}</span></h2><button className="admin-primary" type="button" onClick={() => startEdit()}>Novo produto <b>＋</b></button></div>
      {products.length === 0 && !formOpen && <div className="admin-empty"><span>♡</span><h3>Nenhum produto cadastrado</h3><p>Cadastre a primeira peça para começar a montar sua vitrine.</p><button className="admin-primary" type="button" onClick={() => startEdit()}>Cadastrar primeiro produto</button></div>}
      {formOpen && <form className="admin-form" onSubmit={saveProduct}><div className="admin-panel-head"><h2>{editing ? 'Editar produto' : 'Novo produto'}</h2><button type="button" onClick={() => { setFormOpen(false); setEditing(null); setError(''); }}>Cancelar</button></div>
        <label>Nome do produto<input required maxLength={120} value={name} onChange={e => setName(e.target.value)} /></label>
        <label>Descrição<textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} /></label>
        <div className="admin-form-row"><label>Preço em reais<input required inputMode="decimal" placeholder="129,90" value={price} onChange={e => setPrice(e.target.value)} /></label>
          <label>Categoria<select value={categoryId} onChange={e => setCategoryId(e.target.value)}><option value="">Sem categoria</option>{categories.filter(c => c.ativa).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
          <label>Status<select value={status} onChange={e => setStatus(e.target.value as StatusProduto)}>{statuses.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></label></div>
        {!editing && <label>Estoque inicial da opção única<input required type="number" min="0" step="1" inputMode="numeric" value={initialStock} onChange={e => setInitialStock(e.target.value)} /><span className="admin-hint">Você pode editar esta opção para informar tamanho e cor depois.</span></label>}
        <p className="admin-hint">O endereço da peça será {slugify(name) || 'nome-da-peca'}. Preço salvo em centavos.</p>
        <button className="admin-primary" disabled={saving}>{saving ? 'Salvando…' : 'Salvar produto'}</button>
      </form>}
      {formOpen && editing && <section className="admin-variations" aria-labelledby="variations-title">
        <div className="admin-panel-head"><h2 id="variations-title">Variações e estoque</h2><span>{variations.filter(item => item.produto_id === editing.id).length} opções</span></div>
        <p className="admin-hint">Use “Única” quando a peça não tiver tamanho nem cor. Estoque zero aparece como esgotado.</p>
        <div className="admin-variation-list">
          {variations.filter(item => item.produto_id === editing.id).map(variation => <article className="admin-variation" key={variation.id}>
            <div><h3>{variationLabel(variation.tamanho, variation.cor)}</h3><p>{variation.sku ? `SKU ${variation.sku} · ` : ''}<span className={isOutOfStock(variation.estoque) ? 'admin-stock is-empty' : 'admin-stock'}>{isOutOfStock(variation.estoque) ? 'Esgotada' : `${variation.estoque} em estoque`}</span></p></div>
            <button type="button" onClick={() => startVariationEdit(variation)}>Editar</button>
            {variations.filter(item => item.produto_id === editing.id).length > 1 && <button type="button" onClick={() => void deleteVariation(variation)}>Excluir</button>}
          </article>)}
          {variations.filter(item => item.produto_id === editing.id).length === 0 && <p className="admin-state">Este produto ainda não tem variações. Salve uma opção única ou informe tamanho e cor.</p>}
        </div>
        <form className="admin-variation-form" onSubmit={saveVariation}>
          <h3>{variationEditingId ? 'Editar variação' : 'Nova variação'}</h3>
          <div className="admin-form-row">
            <label>Tamanho<input maxLength={30} value={variationSize} onChange={e => setVariationSize(e.target.value)} placeholder="Ex. M" /></label>
            <label>Cor<input maxLength={50} value={variationColor} onChange={e => setVariationColor(e.target.value)} placeholder="Ex. Preto" /></label>
            <label>SKU (opcional)<input maxLength={80} value={variationSku} onChange={e => setVariationSku(e.target.value)} /></label>
            <label>Estoque<input required type="number" min="0" step="1" inputMode="numeric" value={variationStock} onChange={e => setVariationStock(e.target.value)} /></label>
          </div>
          <div className="admin-variation-actions"><button className="admin-primary" disabled={saving}>{saving ? 'Salvando…' : 'Salvar variação'}</button>
            {variationEditingId && <button type="button" onClick={() => startVariationEdit()}>Nova variação</button>}
          </div>
        </form>
      </section>}
      {formOpen && editing && <ProductImageManager productId={editing.id} />}
      <div className="admin-product-list">{products.map(product => <article className="admin-product" key={product.id}><div className="admin-product-mark">♡</div><div className="admin-product-copy"><h3>{product.nome}</h3><p>{currency.format(product.preco_centavos / 100)} · {categories.find(c => c.id === product.categoria_id)?.nome ?? 'Sem categoria'}</p></div><span className={'admin-status is-' + product.status}>{product.status}</span><button type="button" onClick={() => startEdit(product)}>Editar</button>{product.status === 'publicado' || product.status === 'pausado' ? <button type="button" onClick={() => void cycleStatus(product)}>{product.status === 'publicado' ? 'Pausar' : 'Publicar'}</button> : null}{product.status !== 'arquivado' && <button type="button" onClick={() => void archiveProduct(product)}>Arquivar</button>}</article>)}</div>
    </section> : tab === 'categorias' ? <section className="admin-panel">
      <div className="admin-panel-head"><h2>Categorias <span>{categories.length}</span></h2></div>
      <form className="admin-category-form" onSubmit={createCategory}><label htmlFor="category-name">{editingCategoryId ? 'Editar categoria' : 'Nova categoria'}</label><input id="category-name" required maxLength={60} value={categoryName} onChange={e => setCategoryName(e.target.value)} placeholder="Ex. Moda praia" /><button className="admin-primary" disabled={saving}>{editingCategoryId ? 'Salvar' : 'Adicionar'}</button>{editingCategoryId && <button type="button" onClick={() => { setEditingCategoryId(null); setCategoryName(''); }}>Cancelar</button>}</form>
      {categories.length === 0 ? <div className="admin-empty"><h3>Nenhuma categoria cadastrada</h3><p>Crie categorias para organizar as peças.</p></div> : <div className="admin-category-list">{categories.map(category => <article key={category.id}><div><h3>{category.nome}</h3><p>/{category.slug}</p></div><span className={'admin-status ' + (category.ativa ? 'is-publicado' : 'is-pausado')}>{category.ativa ? 'Ativa' : 'Inativa'}</span><button type="button" onClick={() => { setEditingCategoryId(category.id); setCategoryName(category.nome); }}>Editar</button><button type="button" onClick={() => void toggleCategory(category)}>{category.ativa ? 'Desativar' : 'Ativar'}</button></article>)}</div>}
    </section> : <AdminPedidos />}
  </main>;
}
