export interface DadosContatoCheckout {
  nome: string;
  email: string;
  telefone: string;
}

export interface EnderecoCheckout {
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
}

export interface ErrosCheckout {
  nome?: string;
  email?: string;
  telefone?: string;
  cep?: string;
  logradouro?: string;
  numero?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
}

const UFS = new Set([
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS',
  'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC',
  'SP', 'SE', 'TO',
]);

export function validarContatoCheckout(dados: DadosContatoCheckout): ErrosCheckout {
  const errors: ErrosCheckout = {};
  if (dados.nome.trim().length < 2 || dados.nome.trim().length > 120) errors.nome = 'Informe seu nome completo.';
  const email = dados.email.trim();
  const telefone = dados.telefone.replace(/\D/g, '');
  if (!email && !telefone) {
    errors.email = 'Informe um e-mail ou telefone para contato.';
    errors.telefone = 'Informe um e-mail ou telefone para contato.';
  } else {
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.email = 'Confira o formato do e-mail.';
    if (telefone && (telefone.length < 10 || telefone.length > 13)) errors.telefone = 'Informe um telefone com DDD.';
  }
  return errors;
}

export function validarEnderecoCheckout(endereco: EnderecoCheckout): ErrosCheckout {
  const errors: ErrosCheckout = {};
  const cep = endereco.cep.replace(/\D/g, '');
  const uf = endereco.uf.trim().toUpperCase();
  if (!/^\d{8}$/.test(cep)) errors.cep = 'Informe um CEP válido com 8 números.';
  if (!endereco.logradouro.trim() || endereco.logradouro.trim().length > 160) errors.logradouro = 'Informe o logradouro.';
  if (!endereco.numero.trim() || endereco.numero.trim().length > 30) errors.numero = 'Informe o número.';
  if (!endereco.bairro.trim() || endereco.bairro.trim().length > 100) errors.bairro = 'Informe o bairro.';
  if (!endereco.cidade.trim() || endereco.cidade.trim().length > 100) errors.cidade = 'Informe a cidade.';
  if (!UFS.has(uf)) errors.uf = 'Informe uma UF brasileira válida.';
  return errors;
}

export function gerarSegredoCheckout(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

export function chavePedidoDaSessao(storage: Pick<Storage, 'getItem' | 'setItem'> = sessionStorage): string {
  const storageKey = 'summerlove:checkout:attempt:v1';
  const current = storage.getItem(storageKey);
  if (current && /^[0-9a-f-]{36}$/i.test(current)) return current;
  const next = crypto.randomUUID();
  storage.setItem(storageKey, next);
  return next;
}

export function tokenConsultaDaSessao(attemptKey: string, storage: Pick<Storage, 'getItem' | 'setItem'> = sessionStorage): string {
  const storageKey = `summerlove:checkout:consulta:v1:${attemptKey}`;
  const current = storage.getItem(storageKey);
  if (current && /^[0-9a-f]{64}$/i.test(current)) return current;
  const next = gerarSegredoCheckout();
  storage.setItem(storageKey, next);
  return next;
}

export function guardarTokenConsultaPedido(numero: string, token: string, storage: Pick<Storage, 'setItem'> = sessionStorage): void {
  storage.setItem(`summerlove:pedido:consulta:v1:${numero}`, token);
}

export function limparTentativaCheckout(storage: Pick<Storage, 'getItem' | 'removeItem'> = sessionStorage): void {
  const attemptKey = storage.getItem('summerlove:checkout:attempt:v1');
  if (attemptKey) storage.removeItem(`summerlove:checkout:consulta:v1:${attemptKey}`);
  storage.removeItem('summerlove:checkout:attempt:v1');
}
