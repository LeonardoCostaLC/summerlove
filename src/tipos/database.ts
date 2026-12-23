export type PapelUsuario = 'admin' | 'cliente';
export type StatusProduto = 'rascunho' | 'publicado' | 'pausado' | 'arquivado';

export interface Perfil {
  id: string;
  nome: string;
  telefone: string | null;
  papel: PapelUsuario;
  created_at: string;
  updated_at: string;
}

export interface Categoria {
  id: string;
  nome: string;
  slug: string;
  ordem: number;
  ativa: boolean;
  created_at: string;
  updated_at: string;
}

export interface Produto {
  id: string;
  categoria_id: string | null;
  nome: string;
  slug: string;
  descricao: string;
  preco_centavos: number;
  preco_promocional_centavos: number | null;
  status: StatusProduto;
  peso_gramas: number | null;
  destaque: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProdutoImagem {
  id: string;
  produto_id: string;
  caminho_storage: string;
  ordem: number;
  texto_alternativo: string;
  created_at: string;
}

export interface Variacao {
  id: string;
  produto_id: string;
  tamanho: string | null;
  cor: string | null;
  sku: string | null;
  estoque: number;
  ativa: boolean;
  created_at: string;
  updated_at: string;
}

export type StatusPedido =
  | 'aguardando_pagamento'
  | 'pago'
  | 'em_preparo'
  | 'enviado'
  | 'entregue'
  | 'cancelado'
  | 'expirado';

export type StatusPagamento = 'pendente' | 'aprovado' | 'recusado' | 'estornado';

export interface RegraFrete {
  id: string;
  uf: string;
  valor_centavos: number;
  prazo_minimo_dias: number;
  prazo_maximo_dias: number;
  ativa: boolean;
  created_at: string;
  updated_at: string;
}

export interface Pedido {
  id: string;
  numero: string;
  cliente_id: string | null;
  token_consulta_hash: string | null;
  chave_idempotencia: string;
  status: StatusPedido;
  status_pagamento: StatusPagamento;
  subtotal_centavos: number;
  frete_centavos: number;
  total_centavos: number;
  metodo_entrega: string | null;
  codigo_rastreio: string | null;
  nome_contato: string | null;
  email_contato: string | null;
  telefone_contato: string | null;
  endereco_entrega: Record<string, string>;
  provedor_pagamento: string | null;
  pagamento_externo_id: string | null;
  expira_em: string | null;
  created_at: string;
  updated_at: string;
}

export interface PedidoItem {
  id: string;
  pedido_id: string;
  variacao_id: string | null;
  quantidade: number;
  produto_nome: string;
  variacao_tamanho: string | null;
  variacao_cor: string | null;
  preco_unitario_centavos: number;
  created_at: string;
}
