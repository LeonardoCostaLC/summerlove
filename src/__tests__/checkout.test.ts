import { describe, expect, it } from 'vitest';
import {
  chavePedidoDaSessao,
  guardarTokenConsultaPedido,
  limparTentativaCheckout,
  tokenConsultaDaSessao,
  validarContatoCheckout,
  validarEnderecoCheckout,
} from '../funcionalidades/checkout/checkout';

describe('validação do checkout visitante', () => {
  it('exige nome e ao menos um contato em formato válido', () => {
    expect(validarContatoCheckout({ nome: '', email: '', telefone: '' })).toMatchObject({
      nome: expect.any(String), email: expect.any(String), telefone: expect.any(String),
    });
    expect(validarContatoCheckout({ nome: 'Rafaela Luiza', email: 'rafaela@example.com', telefone: '' })).toEqual({});
    expect(validarContatoCheckout({ nome: 'Rafaela Luiza', email: '', telefone: '(27) 99970-5974' })).toEqual({});
    expect(validarContatoCheckout({ nome: 'Rafaela Luiza', email: 'x', telefone: '' })).toHaveProperty('email');
    expect(validarContatoCheckout({ nome: 'Rafaela Luiza', email: '', telefone: 'abc' })).toHaveProperty('telefone');
  });

  it('valida CEP, endereço obrigatório e UF brasileira', () => {
    const valid = { cep: '29100-000', logradouro: 'Rua A', numero: '12', complemento: '', bairro: 'Centro', cidade: 'Vila Velha', uf: 'ES' };
    expect(validarEnderecoCheckout(valid)).toEqual({});
    expect(validarEnderecoCheckout({ ...valid, cep: '123', uf: 'XX', numero: '' })).toMatchObject({
      cep: expect.any(String), uf: expect.any(String), numero: expect.any(String),
    });
  });
});

describe('segredos e idempotência do checkout', () => {
  it('gera token de consulta com 32 bytes e reaproveita a mesma tentativa na sessão', () => {
    const storage = sessionStorage;
    storage.clear();
    const token = tokenConsultaDaSessao('pedido-chave', storage);
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    expect(tokenConsultaDaSessao('pedido-chave', storage)).toBe(token);
    expect(tokenConsultaDaSessao('outro-pedido', storage)).not.toBe(token);
    const key = chavePedidoDaSessao(storage);
    expect(key).toMatch(/^[0-9a-f-]{36}$/i);
    expect(chavePedidoDaSessao(storage)).toBe(key);
    guardarTokenConsultaPedido('SL-TESTE', token, storage);
    expect(storage.getItem('summerlove:pedido:consulta:v1:SL-TESTE')).toBe(token);
    limparTentativaCheckout(storage);
    expect(chavePedidoDaSessao(storage)).not.toBe(key);
    storage.clear();
  });
});
