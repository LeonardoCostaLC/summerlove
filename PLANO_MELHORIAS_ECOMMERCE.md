# Plano de melhorias do e-commerce — Summer Love 027

**Data da análise:** 26/12/2026  
**Escopo:** loja virtual de roupas e acessórios femininos, operação administrativa, segurança e crescimento.  
**Base:** aplicação canônica em `versoni/`, código local e consulta somente leitura ao Supabase.

## 0. Andamento da execução

Após a autorização para executar o plano, foram implementadas proteções para checkout de visitante e validade de pagamento, além da migration `20261226200000_summerlove_checkout_guardrails.sql`. A migration foi aplicada ao projeto Supabase Summer Love em 26/12/2026 e aparece no histórico remoto como `20261226174518 / summerlove_checkout_guardrails`. O código passou pelos testes locais, typecheck, lint e build e foi enviado para a `main` do repositório canônico `versoni` no commit `a5d5352`. As Edge Functions `criar-pedido` (v6) e `processar-pagamento` (v8) estão ativas no Supabase com `verify_jwt=false` preservado. O ponteiro do submódulo e este plano aguardam sincronização no repositório pai.

| Frente | Resultado atual | Próximo bloqueio |
|---|---|---|
| CAPTCHA de visitante | Turnstile obrigatório no cliente e validado no servidor, com ação e hostname conferidos; função `criar-pedido` v6 ativa | Configurar `TURNSTILE_SECRET_KEY`, `TURNSTILE_ALLOWED_HOSTNAMES` e chave pública no ambiente |
| Validade do pagamento | Link do Mercado Pago passa a expirar junto com a reserva; função `processar-pagamento` v8 ativa; servidor impede abrir sessão após o pedido expirar | Tratar pagamento aprovado recebido depois da expiração/reserva de estoque, com reconciliação operacional e caminho seguro de estorno |
| Banco | Migration aplicada e confirmada no histórico remoto como `20261226174518 / summerlove_checkout_guardrails`; espelho local dos testes incluído | Nenhum bloqueio de migration identificado |
| Qualidade local | 31 arquivos de teste / 234 testes; 8 suítes SQL PGlite / 242 assertions; typecheck, lint e build aprovados | Executar teste de empacotamento/deploy quando Docker estiver disponível |
| Produção | Checkout deve continuar desligado | Há 0 produtos, variações e regras de frete cadastrados; pagamento e secrets ainda não estão configurados |

### Achados P0 confirmados durante a execução

- Checkout de visitante era acessível sem prova anti-automação validada pelo backend. O widget existia apenas numa cópia antiga do app. Foi ligado à revisão canônica e a Edge Function agora falha fechada se o Turnstile não estiver configurado.
- O pedido e sua reserva expiravam em 15 minutos, mas o link do provedor não tinha o mesmo limite. Foi alinhada a expiração da preferência e impedido registrar sessão nova para pedido expirado.
- Ainda existe risco de pagamento aprovado tardiamente quando a reserva já expirou e o estoque foi vendido em outro pedido. A implementação atual não resolve cobrança, reconciliação e estorno desse caso; ele bloqueia ativação do checkout até haver tratamento e homologação ponta a ponta.
- A função `criar-pedido` usa `verify_jwt=false` para permitir visitante; esse modo foi preservado, com validação Turnstile no corpo da função. Não implantar sem enviar os arquivos compartilhados corretos e confirmar o comportamento dos secrets.
- A validação local do Supabase CLI para Edge Function não pôde iniciar porque o Docker daemon não está disponível. O teste de bundling/deploy permanece pendente.

## 1. Recomendação executiva

Priorizar a prontidão operacional e uma primeira venda controlada. O projeto já tem a estrutura principal de catálogo, produto, sacola, checkout, autenticação de cliente, painel administrativo, pedidos, imagens e regras de frete. A operação real ainda não está pronta para venda online: o checkout é desativado por padrão, o banco está sem produtos, variações, fretes e pedidos, e uma chamada anterior ao processador de pagamento retornou `payment_not_configured`.

Recomendação: manter o atendimento pelo WhatsApp disponível enquanto se abastecem os dados reais e se configura o pagamento. Ativar o checkout online somente depois de uma compra de homologação aprovada, confirmação de webhook, conferência do pedido no painel e validação de estoque e frete.

## 2. Estado atual observado

### Já implementado no código

- Loja pública com página inicial, catálogo, detalhe do produto, sacola e checkout.
- Busca textual, filtro por categoria e ordenação por novidades/preço no catálogo.
- Detalhe do produto com galeria, variações, estoque, ficha técnica e tabela de medidas.
- Sacola persistida no navegador e validação de disponibilidade antes do checkout.
- Checkout com dados de contato, endereço, cálculo de frete, criação de pedido e integração planejada com Mercado Pago.
- Área da cliente com pedidos e página pública de consulta do pedido.
- Painel admin com produtos, categorias, imagens, frete e pedidos; login administrativo com MFA/TOTP implementado no código.
- Testes de aplicação e de banco para catálogo, checkout, pedidos, pagamento, webhook e Storage.
- Carregamento das páginas por rota; a alteração está sincronizada no GitHub, mas não foi publicada no site.

### Bloqueios confirmados

- Consulta de 26/12/2026 ao Supabase: **0 produtos, 0 publicados, 0 variações, 0 variações com estoque, 0 regras de frete, 0 regras ativas e 0 pedidos**.
- O checkout online está desligado por padrão: só ativa com `VITE_SUMMERLOVE_CHECKOUT_ENABLED=true`.
- A chamada controlada anterior ao processador de pagamento retornou `503 payment_not_configured`; faltam credenciais/configuração do provedor.
- O bundle JavaScript inicial caiu de 704,60 kB para 565,89 kB, mas permanece acima do limite de 500 kB. A melhoria de divisão por rota ainda não está no site publicado.
- A existência de testes não comprova login admin, MFA, compra e webhook funcionando contra o ambiente real.

### O que ainda não foi medido

Não há baseline confirmado de conversão, abandono da sacola, aprovação de pagamento, tempo de carregamento percebido, vendas por categoria ou custo de aquisição. Não definir metas de crescimento antes de instrumentar e coletar esses dados.

## 3. Decisões de produto recomendadas

| Tema | Recomendação inicial | Estado |
|---|---|---|
| Canal de venda | Manter WhatsApp como alternativa enquanto o checkout online é homologado | Recomendado |
| Ativação do checkout | Liberar somente após os critérios de produção da Fase 1 | Gate obrigatório |
| Catálogo | Usar produtos, fotos, preços, variantes e estoque reais; não inserir dados de demonstração | Pendente de operação |
| Entrega | Começar pelas UFs e prazos que a operação consegue cumprir; expandir depois | Pendente de decisão operacional |
| Crescimento | Medir funil primeiro; decidir cupons, favoritos e campanhas com dados | Recomendado |
| Publicação | Preparar commits na `main`; Leonardo publica manualmente no Lovable | Fluxo confirmado |

## 4. Roadmap priorizado

Esforços são estimativas de engenharia, sem incluir espera por dados, credenciais, aprovação comercial ou propagação da publicação. As fases avançam por critérios de aceite, não apenas por calendário.

### Fase 0 — Preparar operação e catálogo

**Prioridade:** P0 — bloqueia a venda online.  
**Estimativa:** 1–3 dias de engenharia, mais o tempo da operação para fornecer e conferir dados.

**Trabalho**

- Receber e cadastrar categorias e produtos reais, com fotos autorizadas, preços, promoções, tecido/composição, medidas, tamanhos, cores, SKU, peso e estoque por variação.
- Configurar regras reais de frete por UF com valor e prazo; confirmar exceções, frete grátis e áreas não atendidas.
- Confirmar política de troca/devolução e textos apresentados ao cliente.
- Configurar credenciais do Mercado Pago como secrets no ambiente correto, sem colocá-las no Git, frontend ou conversa.
- Confirmar a feature flag de checkout e os ambientes em que deve permanecer desligada.

**Critérios de aceite**

- Há ao menos um produto publicado, com foto, preço e uma variação ativa com estoque real.
- O produto pode ser encontrado e comprado com dados coerentes no detalhe e na sacola.
- Pelo menos uma UF atendida possui frete e prazo aprovados pela operação.
- Nenhum segredo aparece em arquivos versionados ou no bundle público.

**Dependência externa:** dados comerciais e credenciais do titular da conta do provedor.

### Fase 1 — Homologar compra e liberar produção

**Prioridade:** P0 — gate de lançamento.  
**Estimativa:** 2–4 dias de engenharia e homologação, dependendo do acesso ao Mercado Pago.

**Trabalho**

- Fazer compra de teste ponta a ponta: sacola, endereço, frete, criação do pedido, redirecionamento, pagamento, retorno e webhook.
- Confirmar idempotência: repetição de request e reentrega de webhook não pode duplicar cobrança, pedido ou baixa de estoque.
- Verificar estados pago, recusado, pendente, cancelado e expirado, incluindo retomada segura de tentativa de pagamento.
- Conferir pedido, itens, valores, cliente, endereço e rastreio no painel admin e na consulta do cliente.
- Validar políticas RLS para visitante, cliente autenticado e admin; revisar MFA/TOTP com conta autorizada.
- Publicar manualmente a revisão aprovada e comparar o commit, os bundles e as Edge Functions ativas com os fontes sincronizados.
- Fazer uma venda de baixo valor autorizada ou uma homologação oficial do provedor e executar o procedimento de estorno aprovado.

**Critérios de aceite**

- Valor cobrado corresponde ao subtotal, frete e total confirmados pelo servidor.
- Webhook autenticado e repetível atualiza o pedido corretamente sem duplicidade.
- Pedido e pagamento têm estado final coerente no admin e na área da cliente.
- Nenhuma compra é permitida para variante sem estoque nem UF sem regra ativa.
- Erro de configuração do provedor é visível e não cria pedido pago ou promessa falsa ao cliente.
- Admin protegido por MFA; cliente não consegue ler pedidos de outra pessoa; consulta pública exige token válido.
- Checkout só é ativado depois dos itens acima.

**Gate:** se pagamento, webhook, estoque ou permissões falharem, manter o checkout online desligado e preservar o WhatsApp como canal de venda.

### Fase 2 — Conversão e confiança na compra

**Prioridade:** P1 — depois da primeira compra homologada.  
**Estimativa:** 3–6 dias, com validação de uso em celular.

**Trabalho**

- Revisar experiência móvel nas jornadas catálogo → produto → sacola → checkout, incluindo mensagens de erro, carregamento e estados vazios.
- Tornar informações de tamanho, medidas, composição, troca, disponibilidade e entrega fáceis de comparar antes de adicionar à sacola.
- Melhorar filtros de catálogo por tamanho, cor, disponibilidade e faixa de preço conforme o catálogo real justificar.
- Avaliar cálculo/estimativa de entrega na página do produto e explicitar quando uma UF não for atendida.
- Definir uma retomada de sacola que respeite consentimento e privacidade; começar com link compartilhável/WhatsApp antes de automação de marketing.
- Auditar acessibilidade das tarefas principais: teclado, foco, rótulos, contraste, mensagens anunciadas e leitor de tela.
- Aplicar metadados sociais e estruturados aos produtos, URLs canônicas e conteúdo indexável sem expor dados privados.

**Critérios de aceite**

- Uma cliente consegue escolher variante disponível, entender preço e entrega e concluir a compra em celular sem ajuda externa.
- Filtros não escondem resultados incorretamente e podem ser limpos com uma ação evidente.
- Informações de troca, estoque e pagamento não contradizem o que o backend aplica.
- Tarefas críticas podem ser completadas com teclado; defeitos de acessibilidade que bloqueiam compra são resolvidos.

### Fase 3 — Operação diária e pós-venda

**Prioridade:** P1 — antes de aumentar volume.  
**Estimativa:** 3–5 dias, mais integrações externas que forem escolhidas.

**Trabalho**

- Definir rotina para separar, embalar, despachar, informar rastreio, cancelar e estornar pedidos.
- Registrar quem mudou status e quando; impedir transições incompatíveis entre pagamento e pedido.
- Criar alertas operacionais para pagamento sem confirmação, webhook com erro, pedido parado e estoque baixo.
- Definir comunicação transacional de confirmação, pagamento, envio e cancelamento, incluindo canal, templates e consentimentos necessários.
- Documentar reconciliação entre pedidos no sistema, Mercado Pago e movimentação de estoque.
- Verificar backup, restauração e retenção dos dados de pedido e endereço.

**Critérios de aceite**

- Cada estado de pedido tem ação operacional, responsável e condição clara de conclusão.
- Falha de webhook pode ser identificada e reconciliada sem duplicar a cobrança.
- O estoque exibido e o estoque vendável têm uma regra única e conferível.
- Há procedimento documentado para estorno, troca e solicitação de titular dos dados.

### Fase 4 — Crescimento orientado por dados

**Prioridade:** P2 — só após operação estável e volume suficiente.  
**Estimativa:** 1–2 semanas, conforme decisões de marketing e mensuração.

**Trabalho**

- Instrumentar eventos sem PII desnecessária: visualização de produto, seleção de variante, adicionar/remover sacola, início/falha/conclusão de checkout e pagamento.
- Criar painel básico de conversão, receita, ticket médio, abandono, aprovação de pagamento, estoque parado e desempenho por categoria.
- Fazer primeiro ciclo de melhoria com hipóteses e teste controlado; manter uma alteração principal por experimento.
- Avaliar cupons, favoritos, lista de desejos, recomendação de produtos e campanhas de recompra depois de observar demanda.
- Definir limites de frequência, consentimento, descadastro e retenção antes de automação promocional.

**Critérios de aceite**

- Eventos são deduplicados e os totais do painel conciliam com pedidos/pagamentos.
- A equipe consegue distinguir erro técnico de abandono voluntário.
- Toda nova ação promocional tem hipótese, métrica, público, limite e regra de parada.

## 5. Backlog técnico transversal

| Prioridade | Melhoria | Evidência/razão | Critério |
|---|---|---|---|
| P0 | Monitorar erros das Edge Functions e falhas de pagamento/webhook | Checkout depende de serviços externos; endpoint já retornou `payment_not_configured` | Erro acionável aparece sem revelar PII ou segredos |
| P0 | Validar revisão publicada e funções ativas | A divisão por rota foi enviada ao GitHub, ainda não confirmada no site | Bundle live e funções correspondem à revisão aprovada |
| P1 | Auditar rotas lazy e estados de carregamento em produção | Bundle principal 565,89 kB e aviso atual do Vite acima de 500 kB | Definir budget; nenhuma rota crítica fica em branco ou falha por chunk |
| P1 | Rever imagens do catálogo para tamanho, formato, dimensões e texto alternativo | Fotos são essenciais para moda; qualidade e peso afetam conversão e carga | Fotos nítidas, responsivas, sem payload excessivo e com alt útil |
| P1 | Testar concorrência e reserva/baixa de estoque | Variações têm estoque e podem receber compra concorrente | Compras concorrentes nunca vendem acima do estoque permitido |
| P1 | Testar permissões e privacidade do pedido | O pedido contém endereço, contato e token de consulta | Acesso restrito por papel e token; logs não expõem dados pessoais |
| P2 | Adicionar observabilidade de funil | Não existe baseline confirmado nesta análise | Métricas conciliadas com pedidos e pagamentos |
| P2 | Otimizar bundle além da divisão por rota | Chunk caiu 19,7%, mas segue acima de 500 kB | Ganho medido sem piorar o fluxo de login ou o carregamento da loja |

## 6. O que manter, adiar e evitar

### Manter

- `versoni/` como fonte canônica da aplicação e o repositório principal como consumidor do ponteiro do submódulo.
- Testes de segurança de banco e checkout como gate para mudanças de autorização, pedido e pagamento.
- Checkout desligado até existir catálogo, frete, credenciais e homologação reais.
- WhatsApp como canal alternativo enquanto a compra online não estiver aprovada.

### Adiar

- Cupons, favoritos, recomendações, automação promocional e fidelidade até existir tráfego e baseline.
- Otimização adicional de bundle até medir a página publicada e identificar o maior custo restante.
- Integrações de frete em tempo real até a operação definir transportadora, cobertura e regra comercial.

### Evitar

- Inserir catálogo, frete ou pagamento de demonstração em produção.
- Habilitar checkout apenas porque o build passou ou a rota responde HTTP 200.
- Colocar credenciais no frontend, em arquivo versionado ou em mensagem.
- Fazer novas migrations sem necessidade observada e sem verificar histórico remoto e paridade dos testes.
- Tratar mudanças enviadas ao GitHub como publicação confirmada no site.

## 7. Métricas para começar a medir

Registrar baseline do piloto antes de fixar metas numéricas.

- Conversão: sessões com compra aprovada / sessões que iniciaram o checkout.
- Abandono por etapa: dados, entrega, revisão e pagamento.
- Aprovação de pagamento e motivos de recusa disponíveis pelo provedor.
- Erros de criação de pedido, falha de webhook e tentativas duplicadas.
- Divergências de estoque, cancelamentos, devoluções e prazo de despacho.
- Receita, ticket médio e margem por categoria/produto, quando os custos estiverem disponíveis.
- Carregamento das rotas principais em dispositivos móveis reais.

## 8. Entradas necessárias para começar a Fase 0

1. Arquivo ou lista do catálogo real com categoria, nome, descrição, preços, promoção, SKU, tamanho/cor, estoque por variação, peso, medidas, tecido/composição e fotos.
2. Tabela de frete por UF com valor, prazo mínimo/máximo e indicação de cobertura.
3. Política comercial aprovada: troca, devolução, frete grátis, prazo de expedição e contato de atendimento.
4. Acesso do responsável à conta Mercado Pago para configurar secrets e participar da homologação. Segredos não devem ser enviados no chat.
5. Confirmação de quais UFs entram no piloto e quem aprova a primeira venda real/estorno.

## 9. Próximo passo recomendado

Começar pela Fase 0: reunir e cadastrar o catálogo real e as regras de frete. Em paralelo, confirmar o caminho seguro de configuração do Mercado Pago. Depois disso, executar a Fase 1 em ambiente de homologação e decidir a ativação do checkout com base nos critérios de aceite.

**Estado do documento:** plano em execução. A migration acima alterou o banco Supabase; o frontend ainda não foi publicado e o checkout permanece bloqueado até os gates P0 serem atendidos.
