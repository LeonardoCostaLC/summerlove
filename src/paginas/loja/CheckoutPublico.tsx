import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CHAVE_SACOLA, lerSacola, revalidarSacola, sacolaDisponivelParaCheckout, subtotalSacola, type ItemSacola } from '../../funcionalidades/catalogo/produtoPublico';
import {
  chavePedidoDaSessao,
  guardarTokenConsultaPedido,
  limparTentativaCheckout,
  tokenConsultaDaSessao,
  validarContatoCheckout,
  validarEnderecoCheckout,
  type DadosContatoCheckout,
  type EnderecoCheckout,
  type ErrosCheckout,
} from '../../funcionalidades/checkout/checkout';
import { getSupabaseClient } from '../../lib/supabase';
import { TurnstileWidget } from './TurnstileWidget';

type EtapaCheckout = 'dados' | 'entrega' | 'revisao' | 'pagamento';
interface RegraFreteCheckout { uf: string; valor_centavos: number; prazo_minimo_dias: number; prazo_maximo_dias: number }
interface PedidoCriado {
  pedido_id: string;
  numero: string;
  status: string;
  subtotal_centavos: number;
  frete_centavos: number;
  total_centavos: number;
  expira_em: string;
  reutilizado: boolean;
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const emptyContact: DadosContatoCheckout = { nome: '', email: '', telefone: '' };
const emptyAddress: EnderecoCheckout = { cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '' };
const checkoutEnabled = import.meta.env.VITE_SUMMERLOVE_CHECKOUT_ENABLED === 'true';
const captchaSiteKey = import.meta.env.VITE_SUMMERLOVE_TURNSTILE_SITE_KEY ?? '';

export function CheckoutPublico() {
  const [items, setItems] = useState<ItemSacola[]>(() => lerSacola());
  const [contact, setContact] = useState(emptyContact);
  const [address, setAddress] = useState(emptyAddress);
  const [step, setStep] = useState<EtapaCheckout>('dados');
  const [freight, setFreight] = useState<RegraFreteCheckout | null>(null);
  const [freightLoading, setFreightLoading] = useState(false);
  const [loadingCart, setLoadingCart] = useState(true);
  const [cartError, setCartError] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ErrosCheckout>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [hasSession, setHasSession] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<PedidoCriado | null>(null);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const client = getSupabaseClient();
  const subtotal = useMemo(() => subtotalSacola(items), [items]);
  const cartAvailable = !loadingCart && !cartError && sacolaDisponivelParaCheckout(items);
  const canSubmit = checkoutEnabled && Boolean(client) && cartAvailable && Boolean(freight)
    && (hasSession || Boolean(captchaToken)) && !busy;

  useEffect(() => {
    if (!client) { setLoadingCart(false); return; }
    let active = true;
    void client.auth.getSession().then(({ data }) => { if (active) setHasSession(Boolean(data.session)); });
    void revalidarSacola(client, items).then(next => {
      if (!active) return;
      localStorage.setItem(CHAVE_SACOLA, JSON.stringify(next));
      setItems(next);
    }).catch(() => { if (active) setCartError(true); }).finally(() => { if (active) setLoadingCart(false); });
    return () => { active = false; };
  // The cart is revalidated once when checkout opens; later quantity changes happen in the bag.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateCaptcha = useCallback((token: string | null) => setCaptchaToken(token), []);

  async function loadFreight(): Promise<boolean> {
    const uf = address.uf.trim().toUpperCase();
    if (!client || !uf) return false;
    setFreightLoading(true);
    setFormError('');
    const { data, error } = await client.from('summerlove_regras_frete')
      .select('uf,valor_centavos,prazo_minimo_dias,prazo_maximo_dias')
      .eq('uf', uf).eq('ativa', true).maybeSingle();
    setFreightLoading(false);
    if (error) { setFreight(null); setFormError('Não foi possível consultar a entrega. Tente novamente.'); return false; }
    if (!data) { setFreight(null); setFormError(`Ainda não há entrega configurada para ${uf}. Fale com a Summer Love pelo WhatsApp.`); return false; }
    setFreight(data as RegraFreteCheckout);
    return true;
  }

  async function goNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    if (step === 'dados') {
      const errors = validarContatoCheckout(contact);
      setFieldErrors(errors);
      if (Object.keys(errors).length) return;
      setStep('entrega');
      return;
    }
    if (step === 'entrega') {
      const errors = validarEnderecoCheckout(address);
      setFieldErrors(errors);
      if (Object.keys(errors).length) return;
      if (!await loadFreight()) return;
      setStep('revisao');
    }
  }

  async function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    if (!canSubmit || !client || !freight) {
      setFormError(checkoutEnabled ? 'Confira os dados e a entrega antes de continuar.' : 'A finalização será ativada após a preparação segura do checkout e do pagamento.');
      return;
    }
    setBusy(true);
    try {
      const session = await client.auth.getSession();
      if (!session.data.session) {
        if (!captchaToken) { setFormError('Conclua a verificação de segurança para continuar.'); return; }
        const anonymous = await client.auth.signInAnonymously({ options: { captchaToken } });
        if (anonymous.error || !anonymous.data.session) { setFormError('Não foi possível iniciar a compra segura. Tente novamente.'); return; }
        setHasSession(true);
      }
      const idempotencyKey = chavePedidoDaSessao();
      const consultaToken = tokenConsultaDaSessao(idempotencyKey);
      const { data, error } = await client.functions.invoke<{ order?: PedidoCriado; error?: string; consulta_token?: string }>('criar-pedido', {
        body: {
          idempotency_key: idempotencyKey,
          consulta_token: consultaToken,
          items: items.map(item => ({ variation_id: item.variacaoId, quantity: item.quantidade })),
          uf: address.uf.trim().toUpperCase(),
          contact: { name: contact.nome.trim(), email: contact.email.trim(), phone: contact.telefone.trim() },
          address: { ...address, cep: address.cep.replace(/\D/g, ''), uf: address.uf.trim().toUpperCase() },
        },
      });
      if (error || !data?.order) {
        const code = data?.error;
        setFormError(code === 'insufficient-stock' || code === 'variation-unavailable' || code === 'product-unavailable'
          ? 'Uma peça da sua sacola mudou de disponibilidade. Volte à sacola para conferir.'
          : code === 'shipping-rule-unavailable' ? 'A entrega para esta UF não está disponível no momento.'
            : 'Não foi possível criar o pedido agora. Seus dados foram mantidos; tente novamente.');
        return;
      }
      setCreatedOrder(data.order);
      guardarTokenConsultaPedido(data.order.numero, consultaToken);
      localStorage.removeItem(CHAVE_SACOLA);
      setItems([]);
      limparTentativaCheckout();
      const { data: pagamento, error: pagamentoError } = await client.functions.invoke<{ url_redirect?: string; status_pagamento_sessao?: string; error?: string }>('processar-pagamento', {
        body: { pedido_id: data.order.pedido_id, provedor: 'teste-provedor' },
      });
      if (pagamentoError || !pagamento?.url_redirect) {
        setFormError('O pedido foi criado, mas não foi possível iniciar o pagamento. Tente novamente.');
        return;
      }
      setPaymentUrl(pagamento.url_redirect);
      setPaymentStatus(pagamento.status_pagamento_sessao ?? 'pendente');
    } catch {
      setFormError('Não foi possível conectar agora. Seus dados foram mantidos; tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="checkout-page">
    <Link className="back-to-shop" to="/sacola">← Voltar à sacola</Link>
    <p className="eyebrow">SUMMER LOVE 027 · COMPRA SEGURA</p>
    <h1>Finalizar compra</h1>
    {!checkoutEnabled && <div className="checkout-notice" role="status">A finalização permanece em preparação até concluirmos a proteção contra abuso e a integração de pagamento.</div>}
    {!client && <div className="checkout-state" role="alert">A loja ainda não está conectada ao ambiente de checkout.</div>}
    {loadingCart && <p role="status">Conferindo sua sacola…</p>}
    {cartError && <div className="checkout-state" role="alert">Não foi possível conferir as peças. <button type="button" onClick={() => window.location.reload()}>Tentar novamente</button></div>}
    {!loadingCart && !cartError && items.length === 0 && !createdOrder && <div className="checkout-state"><p>Sua sacola está vazia.</p><Link to="/">Ver produtos</Link></div>}
    {createdOrder ? <section className="checkout-order-success" aria-live="polite">
      <p className="eyebrow">PEDIDO CRIADO</p>
      <h2>Obrigada, {contact.nome.split(' ')[0]}.</h2>
      <p>Seu pedido <strong>{createdOrder.numero}</strong> está aguardando pagamento.</p>
      <p>Total do pedido: <strong>{currency.format(createdOrder.total_centavos / 100)}</strong></p>
      {paymentUrl ? <>
        <p>O pagamento será processado em ambiente de teste no provedor. Esta tela não informa que houve cobrança.</p>
        <a className="dark-button" href={paymentUrl}>Ir para o pagamento de teste</a>
        {paymentStatus && <p>Status da sessão de pagamento: {paymentStatus}</p>}
      </> : <p>O pagamento online será habilitado na próxima etapa do projeto. Esta tela não informa que houve cobrança.</p>}
      <Link className="dark-button" to="/">Voltar para a loja</Link>
    </section> : cartAvailable && <>
      <ol className="checkout-steps" aria-label="Etapas do checkout">
        {(['dados', 'entrega', 'revisao', 'pagamento'] as const).map((entry, index) => <li key={entry} aria-current={step === entry ? 'step' : undefined}>
          <span>{index + 1}</span>{entry === 'dados' ? 'Dados' : entry === 'entrega' ? 'Entrega' : entry === 'revisao' ? 'Revisão' : 'Pagamento'}
        </li>)}
      </ol>
      <form className="checkout-layout" onSubmit={step === 'revisao' ? createOrder : goNext} noValidate>
        <section className="checkout-form-panel" aria-labelledby="checkout-step-title">
          {formError && <div className="checkout-error-summary" role="alert">{formError}</div>}
          {step === 'dados' && <>
            <h2 id="checkout-step-title">Seus dados</h2>
            <p>Sem cadastro obrigatório. Informe como a Summer Love pode falar com você.</p>
            <label>Nome completo<input autoComplete="name" value={contact.nome} onChange={event => setContact({ ...contact, nome: event.target.value })} aria-invalid={Boolean(fieldErrors.nome)} aria-describedby={fieldErrors.nome ? 'checkout-name-error' : undefined} /></label>
            {fieldErrors.nome && <small id="checkout-name-error" className="checkout-field-error">{fieldErrors.nome}</small>}
            <label>E-mail<input type="email" autoComplete="email" value={contact.email} onChange={event => setContact({ ...contact, email: event.target.value })} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'checkout-email-error' : undefined} /></label>
            {fieldErrors.email && <small id="checkout-email-error" className="checkout-field-error">{fieldErrors.email}</small>}
            <label>Telefone com DDD<input type="tel" autoComplete="tel" value={contact.telefone} onChange={event => setContact({ ...contact, telefone: event.target.value })} aria-invalid={Boolean(fieldErrors.telefone)} aria-describedby={fieldErrors.telefone ? 'checkout-phone-error' : undefined} /></label>
            {fieldErrors.telefone && <small id="checkout-phone-error" className="checkout-field-error">{fieldErrors.telefone}</small>}
            <p className="checkout-hint">Preencha e-mail ou telefone. Ambos são opcionais quando o outro estiver válido.</p>
          </>}
          {step === 'entrega' && <>
            <h2 id="checkout-step-title">Endereço de entrega</h2>
            <label>CEP<input inputMode="numeric" autoComplete="postal-code" value={address.cep} onChange={event => setAddress({ ...address, cep: event.target.value })} aria-invalid={Boolean(fieldErrors.cep)} aria-describedby={fieldErrors.cep ? 'checkout-cep-error' : undefined} /></label>
            {fieldErrors.cep && <small id="checkout-cep-error" className="checkout-field-error">{fieldErrors.cep}</small>}
            <label>Logradouro<input autoComplete="address-line1" value={address.logradouro} onChange={event => setAddress({ ...address, logradouro: event.target.value })} aria-invalid={Boolean(fieldErrors.logradouro)} aria-describedby={fieldErrors.logradouro ? 'checkout-street-error' : undefined} /></label>
            {fieldErrors.logradouro && <small id="checkout-street-error" className="checkout-field-error">{fieldErrors.logradouro}</small>}
            <div className="checkout-fields-row">
              <div><label>Número<input autoComplete="address-line2" value={address.numero} onChange={event => setAddress({ ...address, numero: event.target.value })} aria-invalid={Boolean(fieldErrors.numero)} aria-describedby={fieldErrors.numero ? 'checkout-number-error' : undefined} /></label>{fieldErrors.numero && <small id="checkout-number-error" className="checkout-field-error">{fieldErrors.numero}</small>}</div>
              <label>Complemento (opcional)<input value={address.complemento} onChange={event => setAddress({ ...address, complemento: event.target.value })} /></label>
            </div>
            <div className="checkout-fields-row">
              <div><label>Bairro<input autoComplete="address-level3" value={address.bairro} onChange={event => setAddress({ ...address, bairro: event.target.value })} aria-invalid={Boolean(fieldErrors.bairro)} aria-describedby={fieldErrors.bairro ? 'checkout-neighborhood-error' : undefined} /></label>{fieldErrors.bairro && <small id="checkout-neighborhood-error" className="checkout-field-error">{fieldErrors.bairro}</small>}</div>
              <div><label>Cidade<input autoComplete="address-level2" value={address.cidade} onChange={event => setAddress({ ...address, cidade: event.target.value })} aria-invalid={Boolean(fieldErrors.cidade)} aria-describedby={fieldErrors.cidade ? 'checkout-city-error' : undefined} /></label>{fieldErrors.cidade && <small id="checkout-city-error" className="checkout-field-error">{fieldErrors.cidade}</small>}</div>
            </div>
            <label>Estado (UF)<input autoComplete="address-level1" maxLength={2} value={address.uf} onChange={event => { setAddress({ ...address, uf: event.target.value.toUpperCase() }); setFreight(null); }} aria-invalid={Boolean(fieldErrors.uf)} aria-describedby={fieldErrors.uf ? 'checkout-state-error' : undefined} /></label>
            {fieldErrors.uf && <small id="checkout-state-error" className="checkout-field-error">{fieldErrors.uf}</small>}
            {freightLoading && <p role="status">Consultando entrega…</p>}
            {freight && <p className="checkout-freight">Entrega para {freight.uf}: {currency.format(freight.valor_centavos / 100)} · {freight.prazo_minimo_dias}–{freight.prazo_maximo_dias} dias úteis</p>}
          </>}
          {step === 'revisao' && <>
            <h2 id="checkout-step-title">Revise seu pedido</h2>
            <div className="checkout-review"><h3>Contato</h3><p>{contact.nome}</p><p>{contact.email || contact.telefone}</p><button type="button" onClick={() => setStep('dados')}>Editar dados</button></div>
            <div className="checkout-review"><h3>Entrega</h3><p>{address.logradouro}, {address.numero}{address.complemento ? `, ${address.complemento}` : ''}</p><p>{address.bairro}, {address.cidade} · {address.uf} · CEP {address.cep}</p><p>{freight ? `${currency.format(freight.valor_centavos / 100)} · ${freight.prazo_minimo_dias}–${freight.prazo_maximo_dias} dias úteis` : 'Entrega indisponível'}</p><button type="button" onClick={() => setStep('entrega')}>Editar entrega</button></div>
            {!hasSession && <TurnstileWidget siteKey={captchaSiteKey} onToken={updateCaptcha} />}
          </>}
          <div className="checkout-actions">
            {step !== 'dados' && <button className="checkout-back" type="button" onClick={() => setStep(step === 'revisao' ? 'entrega' : 'dados')}>Voltar</button>}
            {step !== 'revisao' ? <button className="dark-button" type="submit" disabled={freightLoading}>{freightLoading ? 'Consultando entrega…' : 'Continuar'}</button>
              : <button className="dark-button" type="submit" disabled={!canSubmit}>{busy ? 'Criando pedido…' : checkoutEnabled ? 'Criar pedido' : 'Checkout indisponível'}</button>}
          </div>
        </section>
        <aside className="checkout-summary" aria-label="Resumo do pedido">
          <h2>Resumo</h2>
          <ul>{items.map(item => <li key={item.chave}><span>{item.quantidade} × {item.nome}<small>{item.variacao}</small></span><strong>{currency.format(item.precoUnitarioCentavos * item.quantidade / 100)}</strong></li>)}</ul>
          <p><span>Subtotal</span><strong>{currency.format(subtotal / 100)}</strong></p>
          <p><span>Entrega</span><strong>{freight ? currency.format(freight.valor_centavos / 100) : 'A calcular'}</strong></p>
          <p className="checkout-total"><span>Total</span><strong>{currency.format((subtotal + (freight?.valor_centavos ?? 0)) / 100)}</strong></p>
          <small>Preço, estoque e frete serão conferidos novamente no servidor.</small>
        </aside>
      </form>
    </>}
  </main>;
}
