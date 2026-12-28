import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { carregarProdutoPublico, lerSacola, adicionarNaSacola, CHAVE_SACOLA, type ProdutoDetalhePublico } from '../../funcionalidades/catalogo/produtoPublico';
import { itensDemonstracao } from '../../funcionalidades/catalogo/catalogoPublico';
import { getSupabaseClient } from '../../lib/supabase';
import { usePageMeta, SITE_URL } from '../../funcionalidades/seo/usePageMeta';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function ProdutoPublico() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const client = getSupabaseClient();
  const [details, setDetails] = useState<ProdutoDetalhePublico | null>(null);
  const [loading, setLoading] = useState(Boolean(client));
  const [error, setError] = useState(false);
  const [selectedVariation, setSelectedVariation] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [notice, setNotice] = useState('');
  const demo = !client ? itensDemonstracao.find(item => item.slug === slug) : undefined;
  const price = details?.produto.preco_promocional_centavos ?? details?.produto.preco_centavos ?? (demo?.precoCentavos ?? 0);
  const productName = details?.produto.nome ?? demo?.nome ?? '';
  const productDescription = details?.produto.descricao ?? demo?.descricao ?? '';
  usePageMeta({
    title: productName,
    description: productDescription,
    canonical: `/produto/${slug}`,
    ogType: 'product',
    product: details
      ? {
          name: details.produto.nome,
          description: details.produto.descricao,
          images: details.imagens.map(img => img.url ?? '').filter(Boolean),
          price,
          availability: details.variacoes.some(v => v.estoque > 0) ? 'in_stock' : 'out_of_stock',
          url: `${SITE_URL}/produto/${slug}`,
        }
      : undefined,
  });

  const load = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    setError(false);
    try {
      const result = await carregarProdutoPublico(client, slug);
      setDetails(result);
      setSelectedVariation(result?.variacoes.find(variation => variation.estoque > 0)?.id ?? '');
      setQuantity(1);
      setActiveImage(0);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [client, slug]);
  useEffect(() => { void load(); }, [load]);

  const selected = useMemo(() => details?.variacoes.find(variation => variation.id === selectedVariation), [details, selectedVariation]);

  function addToBag() {
    if (!details || !selected || quantity < 1 || quantity > selected.estoque) return;
    const variantLabel = [selected.tamanho, selected.cor].filter(Boolean).join(' · ') || 'Padrão';
    const current = lerSacola();
    const next = adicionarNaSacola(current, {
      chave: `${details.produto.id}:${selected.id}`,
      produtoId: details.produto.id,
      slug: details.produto.slug,
      nome: details.produto.nome,
      variacaoId: selected.id,
      variacao: variantLabel,
      precoUnitarioCentavos: price,
      quantidade: quantity,
      estoqueInformado: selected.estoque,
      caminhoImagem: details.imagens[0]?.caminho_storage ?? null,
    });
    if (!next) {
      setNotice('A quantidade solicitada ultrapassa o estoque disponível.');
      return;
    }
    localStorage.setItem(CHAVE_SACOLA, JSON.stringify(next));
    setNotice('Peça adicionada à sacola.');
    navigate('/sacola');
  }

  if (loading) return <main className="route-message" role="status"><p className="eyebrow">SUMMER LOVE 027</p><h1>Carregando a peça…</h1><Link to="/">Voltar para a coleção</Link></main>;
  if (error) return <main className="route-message" role="alert"><p className="eyebrow">SUMMER LOVE 027</p><h1>Não conseguimos carregar esta peça.</h1><button type="button" onClick={() => void load()}>Tentar novamente</button> <Link to="/">Voltar para a coleção</Link></main>;
  if (!details && !demo) return <main className="route-message"><p className="eyebrow">SUMMER LOVE 027</p><h1>Esta peça não está disponível.</h1><Link to="/">Ver a coleção ↗</Link></main>;

  const image = details?.imagens[activeImage];
  return <main className="product-detail" aria-labelledby="product-title">
    <p className="eyebrow"><Link to="/">SUMMER LOVE 027</Link> / {details?.produto.nome ?? demo?.nome}</p>
    {demo && <p className="demo-note" role="note">Vitrine de demonstração · peça, estoque e valor ilustrativos; compra indisponível.</p>}
    <div className="product-detail-grid">
      <div className="product-gallery">
        <div className="product-detail-image">{image?.url || demo?.imageUrl ? <img src={image?.url ?? demo?.imageUrl ?? ''} alt={image?.texto_alternativo || demo?.alt || details?.produto.nome || ''} /> : <span className="catalog-image-placeholder">Foto em breve</span>}</div>
        {details && details.imagens.length > 1 && <div className="product-thumbnails" aria-label="Galeria de imagens">{details.imagens.map((entry, index) => <button key={entry.id} type="button" aria-label={`Ver imagem ${index + 1}`} aria-pressed={activeImage === index} onClick={() => setActiveImage(index)}>{entry.url ? <img src={entry.url} alt="" /> : <span>Foto {index + 1}</span>}</button>)}</div>}
      </div>
      <section className="product-detail-copy">
        <p className="eyebrow">FEITA PARA VOCÊ</p>
        <h1 id="product-title">{details?.produto.nome ?? demo?.nome}</h1>
        <p className="product-price">{currency.format(price / 100)}</p>
        <p>{details?.produto.descricao ?? demo?.descricao}</p>
        {details && <>
          <label>Variação<select value={selectedVariation} onChange={event => { setSelectedVariation(event.target.value); setQuantity(1); }}>
            <option value="">Selecione uma variação</option>
            {details.variacoes.map(variation => {
              const label = [variation.tamanho, variation.cor].filter(Boolean).join(' · ') || 'Padrão';
              return <option key={variation.id} value={variation.id} disabled={variation.estoque <= 0}>{label}{variation.estoque <= 0 ? ' · Esgotada' : ''}</option>;
            })}
          </select></label>
          {selected && <p className="stock-hint">{selected.estoque > 0 ? `${selected.estoque} disponível${selected.estoque === 1 ? '' : 'is'}` : 'Esgotada'}</p>}
          <label>Quantidade<input type="number" min="1" max={selected?.estoque ?? 1} value={quantity} disabled={!selected || selected.estoque <= 0} onChange={event => setQuantity(Math.max(1, Math.min(selected?.estoque ?? 1, Number(event.target.value) || 1)))} /></label>
          <button className="pink-button" type="button" disabled={!selected || selected.estoque <= 0} onClick={addToBag}>Adicionar à sacola ↗</button>
          {!details.variacoes.some(variation => variation.estoque > 0) && <p className="catalog-state">Esta peça está indisponível no momento.</p>}
        </>}
        {notice && <p role="status">{notice}</p>}
        <Link to="/" className="back-to-shop">← Continuar olhando a coleção</Link>
      </section>
    </div>
  </main>;
}
