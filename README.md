# Summer Love 027

## Aplicação oficial

A aplicação ativa da loja fica no submódulo [`versoni`](versoni/). O código React na raiz continua no repositório como uma versão anterior; novas funcionalidades devem ser feitas no submódulo.

O plano e o registro de execução estão em [`PLANO_EXECUCAO.md`](PLANO_EXECUCAO.md).

Os comandos da raiz encaminham para o submódulo:

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

Para instalar as dependências da aplicação:

```bash
npm --prefix versoni ci
```

## Atualização do submódulo

Faça e sincronize as alterações da aplicação no repositório `versoni`. Depois, na raiz deste repositório, registre o novo commit do submódulo:

```bash
git add versoni
git commit -m "chore: atualiza aplicacao Summer Love"
```

Assim, o repositório principal aponta para uma versão reproduzível da aplicação.

## Banco e migrations

As migrations oficiais da Summer Love ficam em `versoni/supabase/migrations/`; os testes SQL locais ficam em `versoni/testes/banco/`. As migrations legadas do LC PRO foram retiradas da pasta lida pelo Supabase CLI e estão preservadas em `versoni/supabase/legacy-migrations/`.

A migration local `20261226120000_summerlove_storage_imagens_edicao.sql` ainda não consta no histórico remoto consultado em 26/12/2026. Ela não foi aplicada ao banco. Antes de publicar alterações de banco, conferir a lista atual de migrations e validar a alteração localmente.

## Limite de publicação

Este repositório registra código. Atualizar o ponteiro do submódulo não confirma publicação do site, deploy de Edge Functions ou aplicação de migrations no Supabase.
