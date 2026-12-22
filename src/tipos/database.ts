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
