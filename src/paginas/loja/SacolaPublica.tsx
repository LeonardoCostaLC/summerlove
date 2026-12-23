import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CHAVE_SACOLA, lerSacola, subtotalSacola, type ItemSacola } from '../../funcionalidades/catalogo/produtoPublico';
import { getSupabaseClient } from '../../lib/supabase';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function SacolaPublica() {
  const [items, setItems] = useState(() => lerSacola());
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const subtotal = useMemo(() => subtotalSacola(items), [items]);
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
    });
    return () => { active = false; };
  }, [items]);

  function remove(item: ItemSacola) {
    const next = items.filter(entry => entry.chave !== item.chave);
    localStorage.setItem(CHAVE_SACOLA, JSON.stringify(next));
    setItems(next);
  }

  return <main className="cart-page">
    <p className="eyebrow">SUMMER LOVE 027</p>
    <h1>Sua sacola</h1>
    {!items.length ? <div className="catalog-state"><p>Sua sacola está vazia.</p><Link to="/">Ver a coleção ↗</Link></div> : <>
      <div className="cart-items">{items.map(item => <article className="cart-item" key={item.chave}>
        {item.caminhoImagem && imageUrls[item.caminhoImagem] && <img src={imageUrls[item.caminhoImagem]} alt="" />}
        <div><h2>{item.nome}</h2><p>{item.variacao} · {currency.format(item.precoUnitarioCentavos / 100)}</p><p>Quantidade: {item.quantidade}</p></div>
        <p>{currency.format(item.precoUnitarioCentavos * item.quantidade / 100)}</p>
        <button type="button" onClick={() => remove(item)}>Remover</button>
      </article>)}</div>
      <div className="cart-summary"><p>Subtotal <strong>{currency.format(subtotal / 100)}</strong></p><p>Frete calculado no checkout.</p><Link className="dark-button" to="/checkout">Continuar para checkout</Link></div>
    </>}
  </main>;
}
