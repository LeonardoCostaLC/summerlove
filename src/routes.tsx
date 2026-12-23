/* eslint-disable react-refresh/only-export-components */
import './App.css';
import { RequireAdmin } from './funcionalidades/auth/RequireAdmin';
import { AdminHome } from './paginas/admin/AdminHome';
import { LoginAdmin } from './paginas/admin/LoginAdmin';

const demo = [
  { name: 'Saída de praia em renda', detail: 'Branco · leve e delicada', price: 'R$ 189,90', image: '/demo/look-1.jpg', tag: 'Mais amada' },
  { name: 'Conjunto resort', detail: 'Textura especial · off-white', price: 'R$ 219,90', image: '/demo/look-2.jpg', tag: 'Novidade' },
  { name: 'Vestido para brindar', detail: 'Branco · feito para a noite', price: 'R$ 249,90', image: '/demo/look-3.jpg', tag: 'Summer mood' },
  { name: 'Look leve de verão', detail: 'Renda · edição especial', price: 'R$ 199,90', image: '/demo/look-4.jpg', tag: 'Escolha da loja' },
];

function Storefront() {
  return <div className="storefront">
    <div className="announcement">Vila Velha, ES · Enviamos para todo o Brasil <span>♡</span></div>
    <header className="shop-header">
      <a className="logo" href="/" aria-label="Summer Love, página inicial"><img src="/brand/summer-love-instagram.png" alt="Summer Love" /></a>
      <nav aria-label="Navegação da loja"><a href="#novidades">Novidades</a><a href="#colecao">A coleção</a><a href="#showroom">Nosso showroom</a></nav>
      <a className="bag" href="/sacola">Sacola <span>♡</span></a>
    </header>
    <main className="shop-main">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">SUMMER LOVE · VILA VELHA</p>
          <h1>Vista os dias<br /><i>mais bonitos.</i></h1>
          <p>Looks femininos para você se sentir linda, leve e inteiramente você.</p>
          <a className="pink-button" href="#novidades">Descobrir a coleção <span>↗</span></a>
          <span className="hero-note">Aquele toque de verão que fica com você.</span>
        </div>
        <div className="hero-photo"><img src="/demo/look-1.jpg" alt="Look branco de verão da vitrine demonstrativa" /><span className="photo-stamp">feito para<br /><i>brilhar</i> ♡</span></div>
        <span className="hero-side">SUMMER DAYS · SUMMER LOVE · 027</span>
      </section>

      <section className="category-row" aria-label="Categorias">
        <a href="#colecao"><span>01</span> Moda praia <b>↗</b></a>
        <a href="#colecao"><span>02</span> Looks leves <b>↗</b></a>
        <a href="#colecao"><span>03</span> Para sair <b>↗</b></a>
        <a href="#colecao"><span>04</span> Novidades <b>↗</b></a>
      </section>

      <section className="collection" id="novidades">
        <div className="section-heading"><div><p className="eyebrow">UM POUQUINHO DE VERÃO, SEMPRE</p><h2 id="colecao">Escolhas <i>Summer</i></h2></div><a href="https://www.instagram.com/summerlove027/">Ver no Instagram ↗</a></div>
        <p className="demo-note">Vitrine de demonstração · imagens inspiradas nas publicações do Instagram · nomes e valores ilustrativos</p>
        <div className="product-grid">{demo.map((item, index) => <article className="product-card" key={item.name}>
          <a className="product-image" href="/produto/colecao-demo"><img src={item.image} alt={item.name} /><span className="product-tag">{item.tag}</span><span className="quick-view">Conhecer peça ↗</span></a>
          <div className="product-info"><div><h3>{item.name}</h3><p>{item.detail}</p></div><span className="product-heart" aria-label="Favorito">♡</span></div>
          <p className="product-price">{item.price}</p><span className="demo-index">DEMO · 0{index + 1}</span>
        </article>)}</div>
      </section>

      <section className="showroom" id="showroom"><div className="showroom-mark">S<span>♡</span>L</div><div><p className="eyebrow">COM CARINHO, DE VILA VELHA</p><h2>Seu próximo look<br /><i>começa por aqui.</i></h2><p>Temos um cantinho especial esperando por você. E, se estiver longe, a Summer chega até aí.</p><a className="dark-button" href="https://wa.me/5527997095974" target="_blank" rel="noreferrer">Fale com a Summer no WhatsApp ↗</a></div></section>
      <footer className="shop-footer"><a href="https://www.instagram.com/summerlove027/">Instagram @summerlove027 ↗</a><span>Summer Love 027 · Vila Velha, ES</span><span>Feita para os seus dias de sol ♡</span></footer>
    </main>
  </div>;
}

export const routes = [
  { path: '/', Component: Storefront },
  { path: '/produto/:slug', Component: () => <main className="route-message"><p className="eyebrow">SUMMER LOVE 027</p><h1>Essa peça está na vitrine de demonstração.</h1><a href="/">Voltar para a loja ↗</a></main> },
  { path: '/sacola', Component: () => <main className="route-message"><h1>Sua sacola está vazia.</h1><a href="/">Ver a coleção ↗</a></main> },
  { path: '/checkout', Component: () => <main className="route-message"><h1>As compras online ainda estão sendo preparadas.</h1><a href="/">Voltar para a loja ↗</a></main> },
  { path: '/admin/login', Component: LoginAdmin },
  { path: '/admin', element: <RequireAdmin><AdminHome /></RequireAdmin> },
  { path: '*', Component: () => <h1>Página não encontrada</h1> },
];
