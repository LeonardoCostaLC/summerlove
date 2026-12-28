/* eslint-disable react-refresh/only-export-components */
import './App.css';
import { RequireAdmin } from './funcionalidades/auth/RequireAdmin';
import { AdminHome } from './paginas/admin/AdminHome';
import { LoginAdmin } from './paginas/admin/LoginAdmin';
import { CatalogoPublico } from './paginas/loja/CatalogoPublico';
import { ProdutoPublico } from './paginas/loja/ProdutoPublico';
import { SacolaPublica } from './paginas/loja/SacolaPublica';
import { CheckoutPublico } from './paginas/loja/CheckoutPublico';
import { usePageMeta } from './funcionalidades/seo/usePageMeta';

function Storefront() {
  usePageMeta({
    title: 'Summer Love 027 — Loja de roupas e acessórios femininos',
    description: 'Looks femininos para o verão. Peças selecionadas para você se sentir linda, leve e inteiramente você. Envio para todo o Brasil a partir de Vila Velha, ES.',
    canonical: '/',
    ogType: 'website',
  });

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

      <CatalogoPublico />

      <section className="showroom" id="showroom"><div className="showroom-mark">S<span>♡</span>L</div><div><p className="eyebrow">COM CARINHO, DE VILA VELHA</p><h2>Seu próximo look<br /><i>começa por aqui.</i></h2><p>Temos um cantinho especial esperando por você. E, se estiver longe, a Summer chega até aí.</p><a className="dark-button" href="https://wa.me/5527997095974" target="_blank" rel="noreferrer">Fale com a Summer no WhatsApp ↗</a></div></section>
      <footer className="shop-footer"><a href="https://www.instagram.com/summerlove027/">Instagram @summerlove027 ↗</a><span>Summer Love 027 · Vila Velha, ES</span><span>Feita para os seus dias de sol ♡</span></footer>
    </main>
  </div>;
}

export const routes = [
  { path: '/', Component: Storefront },
  { path: '/produto/:slug', Component: ProdutoPublico },
  { path: '/sacola', Component: SacolaPublica },
  { path: '/checkout', Component: CheckoutPublico },
  { path: '/admin/login', Component: LoginAdmin },
  { path: '/admin', element: <RequireAdmin><AdminHome /></RequireAdmin> },
  { path: '*', Component: () => <h1>Página não encontrada</h1> },
];
