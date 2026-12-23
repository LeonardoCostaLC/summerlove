import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { fireEvent } from '@testing-library/dom';
import { CatalogoPublico } from '../paginas/loja/CatalogoPublico';
import { carregarCatalogoPublico, filtrarCatalogo, itensDemonstracao } from '../funcionalidades/catalogo/catalogoPublico';

const { getClient } = vi.hoisted(() => ({ getClient: vi.fn() }));
vi.mock('../lib/supabase', () => ({ getSupabaseClient: getClient }));

function query(result: { data: unknown; error: unknown }) {
  const builder = {
    select: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    order: vi.fn(() => builder),
    in: vi.fn(() => builder),
    then: (resolve: (value: typeof result) => unknown) => Promise.resolve(result).then(resolve),
  };
  return builder;
}

const published = { id: 'p1', slug: 'vestido', nome: 'Vestido leve', descricao: 'Renda branca', preco_centavos: 18990, preco_promocional_centavos: null, categoria_id: 'c1', status: 'publicado', created_at: '2026-12-22' };
const category = { id: 'c1', nome: 'Moda praia', slug: 'moda-praia', ordem: 0, ativa: true, created_at: '', updated_at: '' };

describe('catálogo público', () => {
  it('filtra por termo e categoria e ordena por preço', () => {
    const result = filtrarCatalogo(itensDemonstracao, 'renda', '', 'menor-preco');
    expect(result.map(item => item.id)).toEqual(['demo-1', 'demo-4']);
    expect(filtrarCatalogo(itensDemonstracao, '', 'demo-noite', 'recentes').map(item => item.id)).toEqual(['demo-3']);
  });

  it('consulta somente publicados e categorias ativas, adicionando URL assinada', async () => {
    const products = query({ data: [published, { ...published, id: 'p2', status: 'pausado' }], error: null });
    const categories = query({ data: [category], error: null });
    const images = query({ data: [{ produto_id: 'p1', caminho_storage: 'p1/a.webp', texto_alternativo: 'Vestido' }], error: null });
    const client = { from: vi.fn((table: string) => table.endsWith('_produtos') ? products : table.endsWith('_categorias') ? categories : images), storage: { from: () => ({ createSignedUrls: async () => ({ data: [{ signedUrl: 'https://signed/image' }], error: null }) }) } };
    const result = await carregarCatalogoPublico(client as never);
    expect(products.eq).toHaveBeenCalledWith('status', 'publicado');
    expect(categories.eq).toHaveBeenCalledWith('ativa', true);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].imageUrl).toBe('https://signed/image');
  });

  it('exibe as peças demo somente sem cliente configurado e oferece limpar filtros', async () => {
    getClient.mockReturnValue(null);
    render(<CatalogoPublico />);
    expect(screen.getByRole('note').textContent).toContain('Vitrine de demonstração');
    fireEvent.change(screen.getByLabelText('Buscar peças'), { target: { value: 'sem resultado' } });
    expect(screen.getByText('Nenhuma peça encontrada com esses filtros.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Limpar busca e filtros' }));
    await waitFor(() => expect(screen.getByText('Saída de praia em renda')).toBeTruthy());
  });

  it('com backend configurado e catálogo vazio mostra vazio real, sem demo', async () => {
    const emptyProducts = query({ data: [], error: null });
    const activeCategories = query({ data: [], error: null });
    getClient.mockReturnValue({ from: (table: string) => table.endsWith('_produtos') ? emptyProducts : activeCategories, storage: { from: vi.fn() } });
    render(<CatalogoPublico />);
    expect(await screen.findByText('Novas peças chegando em breve.')).toBeTruthy();
    expect(screen.queryByText(/Vitrine de demonstração/)).toBeNull();
  });

  it('mostra erro recuperável e tenta carregar novamente', async () => {
    let fail = true;
    getClient.mockReturnValue({
      from: (table: string) => table.endsWith('_produtos')
        ? query({ data: fail ? null : [published], error: fail ? new Error('offline') : null })
        : query({ data: fail ? null : [category], error: fail ? new Error('offline') : null }),
      storage: { from: () => ({ createSignedUrls: async () => ({ data: [], error: null }) }) },
    });
    render(<CatalogoPublico />);
    expect(await screen.findByText('Não conseguimos carregar a coleção agora.')).toBeTruthy();
    fail = false;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByText('Vestido leve')).toBeTruthy();
  });
});
