# Plano de execução — Summer Love 027

Atualizado em 26/12/2026 após revisão dos repositórios, consulta ao Supabase e conferência pública das rotas da loja.

## Objetivo

Manter uma única aplicação oficial, impedir que migrations do LC PRO entrem no fluxo de deploy da loja e fazer com que os comandos de validação da raiz apontem para o código atual.

## Fase 1 — Fonte oficial e fluxo local

**Status: executada localmente.**

- Definir `versoni/` como a aplicação oficial; preservar o código anterior na raiz sem novas funcionalidades.
- Fazer os scripts npm da raiz encaminharem para `versoni/`.
- Documentar como trabalhar com o submódulo e atualizar seu ponteiro.
- Integrar o ponteiro atualizado do submódulo no repositório principal.

**Critério de conclusão:** os comandos npm iniciados na raiz operam sobre a aplicação em `versoni/`, e o repositório principal registra a mesma revisão que `versoni/origin/main`.

## Fase 2 — Segurança do caminho de migrations

**Status: executada localmente e aplicada ao Supabase.**

- Consultar o histórico remoto antes de reorganizar migrations.
- Preservar os três arquivos legados do LC PRO fora de `supabase/migrations/`, pois essa é a pasta lida pelo Supabase CLI.
- Aplicar a migration de edição de imagens depois de confirmar que ainda não havia política com esse nome.
- Registrar no arquivo o timestamp gerado pelo Supabase (`20261226161650`) e conferir a política em `pg_policies`.

**Critério de conclusão:** migrations legadas permanecem fora do diretório de aplicação e a migration aplicada aparece no histórico remoto com sua política registrada.

## Fase 3 — Paridade entre banco e testes

**Status: concluída.**

- Alinhar o espelho PGlite da política de upload de imagens à migration de produção.
- Manter documentadas as adaptações necessárias do PGlite.
- Validar com `npm test` na raiz, além de lint, typecheck e build.

`npm test` passou com 29 arquivos e 227 testes, além de 8 suítes SQL com 241 assertions. Lint, typecheck e build passaram. Para reduzir o bundle inicial, as páginas passaram a carregar sob demanda por rota: o chunk principal caiu de 704,60 kB (204,34 kB gzip) para 565,89 kB (167,94 kB gzip), redução de cerca de 19,7% no tamanho sem compressão. O aviso do Vite continua porque o chunk ainda supera 500 kB. Os testes, lint, typecheck e build foram repetidos após a mudança e passaram. O travamento inicial veio de arquivos TypeScript `dataless` no File Provider; recriar `node_modules` offline resolveu. O teste `securitySelected.test.ts` foi atualizado para buscar as migrations preservadas em `supabase/legacy-migrations/`.

**Critério de conclusão:** os testes exercitam as mesmas permissões de leitura, inserção, atualização e exclusão definidas para imagens em produção.

## Fase 4 — Validação de operação

**Status: parcialmente pendente de validação no ambiente real.**

- A verificação HTTP pública de `/`, `/sacola`, `/checkout`, `/entrar`, `/conta`, `/pedido/teste` e `/admin` respondeu `200` em todas as rotas. Isso confirma resposta da SPA, sem validar os fluxos internos nem identificar a revisão publicada.
- Os bundles JavaScript e CSS servidos pelo domínio são byte a byte iguais aos gerados pelo build local. Isso confirma que o frontend publicado corresponde ao artefato local verificado.
- As três Edge Functions de pedidos e pagamento estão ativas; os fontes publicados coincidem byte a byte com os arquivos locais.
- Uma chamada controlada com corpo inválido a `processar-pagamento` respondeu `503 payment_not_configured`, antes de validar pedido ou fazer qualquer chamada de pagamento. A configuração exigida pelo checkout está incompleta; não foi criado pedido nem alterado secret.
- Consulta agregada somente leitura ao banco encontrou 0 produtos, 0 produtos publicados, 0 variações, 0 variações publicadas com estoque e 0 UFs com frete ativo. A loja ainda não tem dados reais para apresentar nem para calcular entrega.
- Confirmar a revisão Git da publicação quando o provedor a expuser; o domínio só retornou um identificador de deployment.
- Validar o painel com conta admin e MFA/TOTP.
- Revisar o catálogo, estoque e regras de entrega com dados reais.
- Homologar criação do pedido, Mercado Pago e webhook em ambiente apropriado.
- Só então decidir a ativação do checkout online.
- Publicar a divisão por rota e conferir no ambiente publicado os chunks carregados para loja e painel; a melhoria está validada localmente e ainda não foi implantada.

O cadastro real do catálogo e as regras de frete dependem dos dados comerciais da loja. Não preencher esses registros com valores demonstrativos.

## Limites desta execução

- Foi aplicada somente a migration de Storage `20261226161650_summerlove_storage_imagens_edicao`.
- Nenhum deploy foi feito.
- Suíte, lint, typecheck e build passaram; o chunk principal caiu para 565,89 kB, mas ainda está acima do limite de 500 kB. A divisão por rota ainda não foi implantada.
- A ativação do checkout online permanece pendente de credenciais e homologação do fluxo.
- O endpoint real de pagamento ainda responde `payment_not_configured`; não ativar o checkout até completar a configuração e a homologação.
- O Supabase está sem produtos e sem regras de frete ativas; catálogo e valores comerciais precisam ser fornecidos pela operação da loja.
