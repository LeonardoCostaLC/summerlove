import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { alterarQuantidadeSacola, CHAVE_SACOLA, lerSacola, revalidarSacola, sacolaDisponivelParaCheckout, subtotalSacola, type ItemSacola } from '../../funcionalidades/catalogo/produtoPublico';
import { getSupabaseClient } from '../../lib/supabase';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function SacolaPublica() {
  const [items, setItems] = useState(() => lerSacola());
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [removed, setRemoved] = useState<ItemSacola | null>(null);
  const subtotal = useMemo(() => subtotalSacola(items), [items]);
  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) { setLoading(false); return; }
    let active = true;
    void revalidarSacola(client, items).then(next => {
      if (!active) return;
      localStorage.setItem(CHAVE_SACOLA, JSON.stringify(next));
      setItems(next);
      setError(false);
    }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  // Validate only on page entry; quantity changes are checked against this result.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const paths = items.flatMap(item => item.caminhoImagem ? [item.caminhoImagem] : []);
    const client = getSupabaseClient();
    if (!client || !paths.length) { setImageUrls({}); return; }
    let active = true;
    void client.storage.from('summerlove-produto-imagens').createSignedUrls(paths, 3600).then(result => {
      if (!active || result.error) return;
      const next: Record<string, string> = {};
      paths.forEach((path, index) => { const url = result.data?.[index]?.signedUrl; if (url) next[path] = url; });
      setImageUrls(next);
    }).catch(() => { if (active) setImageUrls({}); });
    return () => { active = false; };
  }, [items]);

  function remove(item: ItemSacola) {
    const next = items.filter(entry => entry.chave !== item.chave);
    localStorage.setItem(CHAVE_SACOLA, JSON.stringify(next));
    setItems(next);
    setRemoved(item);
  }

  function undoRemove() {
    if (!removed) return;
    const next = [...items, removed];
    localStorage.setItem(CHAVE_SACOLA, JSON.stringify(next));
    setItems(next);
    setRemoved(null);
  }

  function setQuantity(item: ItemSacola, quantity: number) {
    const next = alterarQuantidadeSacola(items, item.chave, quantity);
    if (!next) return;
    localStorage.setItem(CHAVE_SACOLA, JSON.stringify(next));
    setItems(next);
  }

  const canCheckout = !loading && !error && Boolean(getSupabaseClient()) && sacolaDisponivelParaCheckout(items);

  return <main className="cart-page">
    <p className="eyebrow">SUMMER LOVE 027</p>
    <h1>Sua sacola</h1>
    {loading && <p role="status">Conferindo disponibilidade e preços…</p>}
    {error && <div role="alert" className="catalog-state"><p>Não conseguimos conferir os itens agora. Tente novamente.</p><button type="button" onClick={() => window.location.reload()}>Tentar novamente</button></div>}
    {!loading && !items.length ? <div className="catalog-state"><p>Sua sacola está vazia.</p><Link to="/">Ver a coleção ↗</Link></div> : items.length > 0 && <>
      <div className="cart-items">{items.map(item => <article className="cart-item" key={item.chave}>
        {item.caminhoImagem && imageUrls[item.caminhoImagem] && <img src={imageUrls[item.caminhoImagem]} alt="" />}
        <div><h2>{item.nome}</h2><p>{item.variacao} · {currency.format(item.precoUnitarioCentavos / 100)}</p>
          {item.produtoAtivo === false ? <p role="alert">Peça ou variação indisponível.</p> : item.quantidade > item.estoqueInformado ? <p role="alert">Estoque atualizado: restam {item.estoqueInformado}.</p> : <p>Em estoque: {item.estoqueInformado}</p>}
          <label>Quantidade <input aria-label={`Quantidade de ${item.nome}`} type="number" min="1" max={item.estoqueInformado} value={item.quantidade} disabled={item.produtoAtivo === false || item.estoqueInformado < 1} onChange={event => setQuantity(item, Number(event.target.value))} /></label>
        </div>
        <p>{currency.format(item.precoUnitarioCentavos * item.quantidade / 100)}</p>
        <button type="button" onClick={() => remove(item)}>Remover</button>
      </article>)}</div>
      <div className="cart-summary"><p>Subtotal <strong>{currency.format(subtotal / 100)}</strong></p><p>Frete calculado no checkout.</p>{canCheckout ? <Link className="dark-button" to="/checkout">Continuar para checkout</Link> : <button className="dark-button" type="button" disabled>Confira a disponibilidade para continuar</button>}</div>
    </>}
    {removed && <p role="status">Item removido. <button type="button" onClick={undoRemove}>Desfazer</button></p>}
  </main>;
}
