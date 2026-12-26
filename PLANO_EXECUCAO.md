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

**Status: correção local aplicada; validação automatizada pendente.**

- Alinhar o espelho PGlite da política de upload de imagens à migration de produção.
- Manter documentadas as adaptações necessárias do PGlite.
- Validar com `npm test` na raiz, além de lint, typecheck e build.

Os quatro comandos foram iniciados, mas ficaram sem saída por cerca de um minuto; os processos Node permaneceram inativos e foram interrompidos. Uma tentativa isolada de `tsc --noEmit` também não terminou. Não há resultado de sucesso ou falha para esses comandos.

**Critério de conclusão:** os testes exercitam as mesmas permissões de leitura, inserção, atualização e exclusão definidas para imagens em produção.

## Fase 4 — Validação de operação

**Status: parcialmente pendente de validação no ambiente real.**

- A verificação HTTP pública de `/`, `/sacola`, `/checkout`, `/entrar`, `/conta`, `/pedido/teste` e `/admin` respondeu `200` em todas as rotas. Isso confirma resposta da SPA, sem validar os fluxos internos nem identificar a revisão publicada.
- Identificar qual revisão está ativa no site.
- Validar o painel com conta admin e MFA/TOTP.
- Revisar o catálogo, estoque e regras de entrega com dados reais.
- Homologar criação do pedido, Mercado Pago e webhook em ambiente apropriado.
- Só então decidir a ativação do checkout online.

## Limites desta execução

- Foi aplicada somente a migration de Storage `20261226161650_summerlove_storage_imagens_edicao`.
- Nenhum deploy foi feito.
- Suíte, lint, typecheck e build foram tentados, mas não terminaram; permanecem sem resultado.
- A ativação do checkout online permanece pendente de credenciais e homologação do fluxo.
