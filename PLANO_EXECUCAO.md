# Plano de execução — Summer Love 027

Atualizado em 26/12/2026 após revisão dos dois repositórios e consulta somente leitura ao histórico de migrations do Supabase.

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

**Status: executada localmente, sem alteração no banco remoto.**

- Consultar o histórico remoto antes de reorganizar migrations.
- Preservar os três arquivos legados do LC PRO fora de `supabase/migrations/`, pois essa é a pasta lida pelo Supabase CLI.
- Registrar a migration local de edição de imagens como pendente de reconciliação, pois ela não constava no histórico remoto consultado.

**Critério de conclusão:** migrations legadas permanecem preservadas fora do diretório de aplicação, e nenhuma migration é publicada por esta fase.

## Fase 3 — Paridade entre banco e testes

**Status: correção local aplicada; execução da suíte pendente.**

- Alinhar o espelho PGlite da política de upload de imagens à migration de produção.
- Manter documentadas as adaptações necessárias do PGlite.
- Validar depois com `npm test` na raiz, além de lint, typecheck e build.

**Critério de conclusão:** os testes exercitam as mesmas permissões de leitura, inserção, atualização e exclusão definidas para imagens em produção.

## Fase 4 — Validação de operação

**Status: pendente de validação no ambiente real.**

- Conferir as rotas da aplicação publicada e identificar qual revisão está ativa.
- Validar o painel com conta admin e MFA/TOTP.
- Revisar o catálogo, estoque e regras de entrega com dados reais.
- Homologar criação do pedido, Mercado Pago e webhook em ambiente apropriado.
- Só então decidir a ativação do checkout online e a aplicação da migration pendente de edição de imagens.

## Limites desta execução

- Nenhuma migration foi aplicada ao Supabase.
- Nenhum deploy foi feito.
- A suíte, lint, typecheck e build ainda não foram executados nesta etapa.
- A ativação do checkout online permanece pendente de credenciais e homologação do fluxo.
