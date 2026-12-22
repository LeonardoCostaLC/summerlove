# Prompt de construção — Ecommerce Summer Love 027
Você vai construir este software no Codex, trabalhando como uma equipe de engenharia disciplinada: analista, arquiteto, desenvolvedor, QA e revisor. Siga este documento como fonte da verdade.
## Contexto
Projeto: Ecommerce Summer Love 027
Cliente: Rafaela Luiza
Necessidade relatada: A rafaela possui um shooroom de roupas e assessorios femininos, mais de 10 mil seguidores no instagram https://www.instagram.com/summerlove027/ está recebendo muitas encomendas e vendendo online pelo direct e pelo WhatsApp, para otimizar esta operacao ela deseja ter um ecommerce completo para vender para todo brasil.
Quem vai usar: A admin Rafaela
Restrições e contexto: usaremos vibecoding, hospedagem na hostinger, banco de dados supabase, repositorio github sincronizando com a hospedagem e desenvolvimento com codex e claude no visula studio. nao gastar com ferramentas, somente a hospedagem será contratada.
Stack preferida: não definida, recomendar a mais simples.
Ferramenta de codificação destino: Codex
Tem tela para usuário final: sim
Áreas sensíveis: autenticação e contas de usuário, dados pessoais ou sensíveis, pagamentos e dinheiro, infraestrutura e produção

Áreas sensíveis que exigem cuidado redobrado: autenticação e contas de usuário, dados pessoais ou sensíveis, pagamentos e dinheiro, infraestrutura e produção.

## Brief do cliente
# Brief estruturado: Ecommerce Summer Love 027

## 1. Problema real por trás do pedido

- A venda online hoje depende de atendimento manual pelo direct do Instagram e pelo WhatsApp.
- A cliente relata muitas encomendas e quer otimizar essa operação.
- A confirmar: quais dificuldades concretas mais pesam hoje, por exemplo tempo de resposta, controle de pedidos, controle de estoque, cobrança ou envio. Isso não foi detalhado.
- A confirmar: se o objetivo principal é vender mais, reduzir trabalho manual, profissionalizar a loja ou todos esses pontos.

## 2. Quem usa

- Rafaela Luiza, como administradora da loja.
- Clientes finais que compram roupas e acessórios femininos, pois foi informado que haverá tela para usuário final.
- A confirmar: se outras pessoas da equipe também vão administrar produtos, pedidos ou atendimento.
- A confirmar: perfil das compradoras, regiões atendidas hoje e se há clientes recorrentes.

## 3. Situação atual

- Rafaela possui um showroom de roupas e acessórios femininos.
- A marca Summer Love 027 tem mais de 10 mil seguidores no Instagram: https://www.instagram.com/summerlove027/
- As encomendas e vendas online acontecem pelo direct e pelo WhatsApp.
- Não foram informados quantidade de produtos, volume de pedidos, ticket médio, formas de pagamento atuais nem forma de entrega atual.

## 4. Resultado esperado

- Ter um ecommerce completo para vender para todo o Brasil.
- Otimizar a operação que hoje é feita pelo direct e pelo WhatsApp.
- A confirmar: se a cliente final deve concluir toda a compra na loja, incluindo pagamento e escolha da entrega, sem precisar chamar no WhatsApp.
- A confirmar: o que Rafaela precisa gerenciar sozinha no dia a dia, por exemplo produtos, preços, estoque, pedidos, clientes e relatórios.
- A confirmar: como será medido o sucesso, por exemplo mais pedidos, menos tempo de atendimento ou alcance nacional.

## 5. Fora do escopo até nova confirmação

- Aplicativo nativo para celular.
- Venda em marketplaces de terceiros.
- Gestão da operação presencial do showroom, como caixa e estoque físico integrado.
- Contabilidade, emissão de nota fiscal e gestão financeira completa.
- Produção de fotos, textos, identidade visual e campanhas de marketing.
- A confirmar: se algum item acima deve entrar no projeto.

## 6. Restrições e contexto informados

- Desenvolvimento por vibecoding, com Codex como ferramenta de codificação destino e uso de Claude no Visual Studio.
- Hospedagem na Hostinger, banco de dados Supabase e repositório GitHub sincronizado com a hospedagem.
- Não gastar com ferramentas. Somente a hospedagem será contratada.
- Stack ainda não definida, com preferência pela opção mais simples. A decisão técnica fica para a estação responsável.
- Áreas sensíveis envolvidas: autenticação e contas de usuário, dados pessoais, pagamentos e dinheiro, infraestrutura e produção.

## 7. Perguntas abertas para a cliente

### Produtos e estoque

1. Quantos produtos serão cadastrados no lançamento e com que frequência entram novidades?
2. Os produtos têm variações de tamanho, cor ou modelo? O estoque é controlado por variação?
3. Quem fornecerá fotos, descrições, preços e medidas? Já existe esse material organizado?

### Pagamento e entrega

4. Quais formas de pagamento devem ser aceitas: Pix, cartão, boleto ou outras? Haverá parcelamento ou desconto no Pix?
5. Rafaela já tem conta em algum serviço de pagamento ou prefere receber de outra forma?
6. Como será a entrega para todo o Brasil: Correios, transportadora ou outro meio? Quem calcula o frete e o prazo?
7. Haverá retirada no showroom, entrega local, frete grátis ou valor mínimo de compra?
8. Quais serão as regras de troca, devolução, cancelamento e reembolso?

### Operação e clientes

9. Quantos pedidos por semana ou por mês a loja recebe hoje e qual é o valor médio de uma compra?
10. A compra exigirá cadastro da cliente ou poderá ser feita sem conta?
11. Depois da compra, quem avisa a cliente sobre confirmação, envio e entrega, e por qual canal?
12. O Instagram e o WhatsApp continuarão como canais de venda e atendimento após o lançamento?

### Negócio, custo e prazo

13. A loja vende como pessoa física ou jurídica? Precisa emitir nota fiscal?
14. O limite de gasto inclui taxas de pagamento e de frete por venda, ou apenas ferramentas e mensalidades?
15. Existe prazo desejado para lançamento ou alguma data comercial importante?

## 8. Premissas assumidas

- A confirmar: ecommerce completo inclui vitrine de produtos, carrinho, finalização de compra, pagamento online, cálculo de entrega e área administrativa para Rafaela.
- A confirmar: a loja será o canal principal de venda online, e Instagram e WhatsApp passarão a divulgar a loja e apoiar o atendimento.
- A confirmar: Rafaela será a única administradora no lançamento.
- A confirmar: não haverá migração de pedidos ou clientes antigos para a nova loja.



## Especificação (PRD) e critérios de aceite
# PRD: Ecommerce Summer Love 027

## 1. Objetivo

- Permitir que clientes de todo o Brasil comprem roupas e acessórios femininos sem depender do direct ou do WhatsApp para concluir o pedido.
- Permitir que Rafaela gerencie catálogo, estoque e pedidos em painel próprio.
- A confirmar: meta de sucesso e volume esperado de pedidos.

## 2. Usuários e permissões

- Visitante: ver catálogo e produtos. Não acessa painel nem dados de outras clientes.
- Cliente: comprar, acompanhar os próprios pedidos e editar os próprios dados. A confirmar: cadastro obrigatório ou compra como visitante.
- Admin Rafaela: acesso autenticado para produtos, preços, estoque, pedidos e status de envio.
- A confirmar: se outra pessoa da equipe terá acesso admin.

## 3. Fluxos principais

### F1. Compra

1. Cliente encontra produto por categoria, busca ou link compartilhado.
2. Escolhe variação disponível, se houver, e adiciona ao carrinho.
3. Revisa itens, quantidades, subtotal, frete e total.
4. Informa identificação, contato e endereço de entrega.
5. Escolhe forma de entrega e pagamento disponíveis.

### F2. Pagamento e confirmação

1. Sistema cria pedido com número único e status inicial.
2. Cliente paga em ambiente do provedor externo. A confirmar: provedor e meios aceitos.
3. Sistema recebe o resultado, atualiza o status e exibe confirmação ou orientação para tentar novamente.
4. A confirmar: canal de notificação do pedido para cliente e Rafaela.

### F3. Gestão de catálogo

1. Rafaela entra no painel e cadastra ou edita produto, categoria, fotos, preço, variações e estoque.
2. Publica, pausa ou arquiva o produto.
3. Loja reflete a alteração sem nova publicação manual do site.

### F4. Gestão de pedidos

1. Rafaela filtra pedidos por status e abre detalhes de itens, cliente, pagamento e entrega.
2. Atualiza status de preparo e envio e informa rastreio, se houver.
3. Cliente consulta o status atualizado dos próprios pedidos.

## 4. Regras de negócio

- RN1: produto pausado, arquivado ou sem estoque não pode ser comprado.
- RN2: quantidade no carrinho não pode superar o estoque disponível. A confirmar: se o estoque é compartilhado com o showroom e quando é reservado ou baixado.
- RN3: total exibido antes do pagamento deve somar itens, frete e descontos, sem cobrança oculta.
- RN4: pedido só é considerado pago após confirmação do provedor de pagamento.
- RN5: alteração de preço ou estoque não altera pedidos já criados.
- RN6: somente Rafaela, ou pessoa autorizada por ela, altera catálogo e status de pedidos.
- A confirmar: cupons, promoções, parcelamento, retirada local, troca, devolução, cancelamento e reembolso.

## 5. Requisitos funcionais

- RF1: catálogo com categorias, busca, fotos, preço e disponibilidade.
- RF2: página de produto com descrição, variações e quantidade.
- RF3: carrinho com adicionar, remover e alterar quantidade.
- RF4: checkout com identificação, endereço, entrega, revisão e total.
- RF5: pagamento por provedor externo, sem armazenar dados de cartão na loja.
- RF6: confirmação com número, itens, total, entrega e status.
- RF7: área da cliente com dados e histórico dos próprios pedidos.
- RF8: login admin protegido e encerramento de sessão.
- RF9: painel para produtos, categorias, fotos, preços, variações e estoque.
- RF10: painel de pedidos com busca, filtro por status, detalhes e atualização de envio.
- RF11: páginas de entrega, troca, privacidade e contato. A confirmar: textos e canais oficiais.

## 6. Requisitos não funcionais

- RNF1: uso completo no celular e no computador, com navegação acessível por teclado e textos legíveis.
- RNF2: hospedagem Hostinger, banco Supabase e código no GitHub sincronizado com a hospedagem, conforme restrição informada.
- RNF3: adotar a stack mais simples compatível com essas restrições. A confirmar: stack escolhida antes do desenvolvimento.
- RNF4: nenhuma ferramenta paga além da hospedagem. A confirmar: taxas de pagamento e frete, que podem conflitar com essa regra.
- RNF5: HTTPS, senhas protegidas pelo serviço de autenticação, permissões validadas no servidor e segredos fora do repositório.
- RNF6: coletar apenas dados necessários, registrar finalidade e permitir correção e exclusão conforme a LGPD. A confirmar: responsável e textos legais.
- RNF7: backup do banco e procedimento testado de restauração antes da publicação.
- RNF8: registrar erros e mudanças de status sem gravar cartão, senha ou dado sensível desnecessário.

## 7. Critérios de aceite

### F1 e F2. Compra e pagamento

- Dado produto publicado com estoque, quando a cliente concluir checkout válido, então o sistema cria um único pedido e mostra número, itens, frete e total conferindo com o carrinho.
- Dado pagamento aprovado pelo provedor, quando a confirmação chegar, então o pedido muda para pago e a cliente vê a confirmação.
- Dado pagamento recusado ou abandonado, quando a cliente voltar à loja, então o pedido não consta como pago e ela pode tentar novamente sem duplicar cobrança aprovada.
- Dado item sem estoque ou quantidade acima do disponível, quando tentar comprar, então o sistema bloqueia e explica o motivo.

### F3. Catálogo

- Dado login admin válido, quando Rafaela publicar produto com dados obrigatórios, então ele aparece na loja com preço e estoque informados.
- Dado produto pausado ou arquivado, quando a cliente acessar catálogo ou link direto, então não consegue adicioná-lo ao carrinho.
- Dado acesso sem login admin, quando tentar abrir o painel, então o sistema nega acesso e não expõe dados de clientes.

### F4. Pedidos

- Dado pedido pago, quando Rafaela atualizar preparo ou envio, então a cliente vê o novo status e o rastreio informado.
- Dado cliente autenticada, quando consultar pedidos, então vê somente os próprios pedidos.
- Dado alteração de preço após pedido criado, quando consultar esse pedido, então os valores originais permanecem.

## 8. Fora de escopo

- Aplicativo nativo, marketplaces, caixa do showroom, contabilidade e emissão de nota fiscal.
- Produção de fotos, textos e identidade visual.
- Funções não listadas neste PRD até confirmação de Rafaela.

## 9. Perguntas em aberto

- Quais meios e provedor de pagamento serão usados? Há CNPJ, conta e aceite de taxas?
- Como serão calculados frete e prazo para todo o Brasil? Haverá retirada no showroom?
- Quantos produtos existem e quais variações, como tamanho e cor, precisam de estoque separado?
- O estoque online é o mesmo do showroom? Quem atualiza e com que frequência?
- Quais são as regras de troca, devolução, cancelamento e reembolso?
- Cadastro será obrigatório? Quais notificações serão enviadas e por qual canal?
- Quem fornece domínio, fotos, descrições, preços, políticas e dados legais da loja?


## Arquitetura aprovada
# Decisões de arquitetura e modelo de dados

Premissa central: site estático na Hostinger e Supabase como backend gerenciado, sem servidor próprio para operar.

## 1. Stack recomendada

- **React, Vite e TypeScript:** interface tipada e build estático simples para a Hostinger.
- **Tailwind CSS:** layout mobile consistente sem grande volume de CSS próprio.
- **React Router:** rotas da loja, checkout, conta e admin no mesmo aplicativo.
- **Supabase Postgres, Auth, Storage, RLS e Edge Functions:** dados, login, imagens, permissões e lógica segura sem backend próprio.
- **Mercado Pago Checkout Pro, A confirmar:** Pix e cartão em página do provedor, sem coletar dados de cartão.
- **GitHub Actions e Vitest:** build, testes de preço, estoque, permissões e transições de pedido antes da publicação.

## 2. Estrutura de pastas

```text
src/
  paginas/          loja, produto, carrinho, checkout, pedido, admin
  componentes/      interface, loja, admin
  funcionalidades/  catalogo, carrinho, checkout, pedidos, admin
  lib/              supabase, formatacao, validacoes
  tipos/
public/             arquivos estaticos e regra de rotas da SPA
supabase/
  migrations/
  functions/        criar-pedido, webhook-pagamento, consultar-pedido
```

O build gera a pasta `dist`, servida com HTTPS e redirecionamento das rotas para `index.html`. A confirmar: se o plano da Hostinger executa o build a partir do GitHub. Se apenas sincronizar arquivos, o GitHub Actions fará o build e publicará `dist` por SFTP. Não versionar `dist`, `.env` nem segredos.

## 3. Modelo de dados

Usar UUID nas chaves, datas de criação e atualização e dinheiro em centavos inteiros, nunca em número decimal.

- **profiles:** `id` ligado a `auth.users`, nome, telefone, papel `admin` ou `cliente`.
- **categorias:** nome, `slug` único, ordem, ativa.
- **produtos:** `categoria_id`, nome, `slug` único, descrição, `preco_centavos`, `preco_promocional_centavos`, status, peso em gramas, destaque.
- **produto_imagens:** `produto_id`, caminho no Storage, ordem, texto alternativo.
- **variacoes:** `produto_id`, tamanho, cor, SKU opcional único, estoque, ativa. Produto sem variação recebe uma variação padrão.
- **regras_frete:** UF única, valor em centavos, prazos mínimo e máximo em dias, ativa.
- **configuracoes_loja:** registro único com WhatsApp, Instagram, permite retirada e prazo de reserva do estoque. A confirmar: valores e existência de retirada.
- **pedidos:** número único, `cliente_id` opcional, hash do token de consulta, chave de idempotência única, status, status do pagamento, subtotal, frete e total em centavos, método de entrega, rastreio, nome, email, telefone e endereço de entrega como cópia histórica, provedor, identificador externo do pagamento único, data de expiração.
- **pedido_itens:** `pedido_id`, `variacao_id`, quantidade e cópia de nome, tamanho, cor e preço unitário no momento da compra.
- **eventos_pagamento:** provedor, identificador externo do evento único, `pedido_id`, tipo, data de processamento.
- **movimentacoes_estoque:** `variacao_id`, `pedido_id` opcional, tipo, quantidade, motivo, usuário responsável opcional.

Relações principais: categoria possui muitos produtos; produto possui muitas imagens e variações; pedido possui muitos itens e eventos; cliente possui muitos pedidos. Status do pedido: `aguardando_pagamento`, `pago`, `em_preparo`, `enviado`, `entregue`, `cancelado`, `expirado`. Pagamento fica separado: `pendente`, `aprovado`, `recusado`, `estornado`.

## 4. Contratos e ações principais

- **Leitura pública:** consultar categorias ativas, produtos publicados com busca, categoria e paginação, detalhe por `slug` e regra de frete por UF.
- **POST `criar-pedido`:** recebe itens com `variacao_id` e quantidade, dados da cliente, endereço, método de entrega e chave de idempotência. Nunca recebe preço nem total como fonte confiável. Uma função transacional no Postgres valida disponibilidade, recalcula preço e frete, reserva o estoque e cria pedido e itens. Depois, a Edge Function cria o pagamento e retorna número do pedido, token de consulta e URL de pagamento. Se o provedor falhar, cancela a reserva.
- **POST `webhook-pagamento`:** valida a assinatura, consulta o pagamento no provedor e processa cada evento uma única vez. Aprovação confirma o pedido; recusa, cancelamento ou expiração devolve o estoque uma única vez.
- **POST `consultar-pedido`:** recebe número e token e retorna status, itens resumidos e rastreio, sem liberar leitura pública da tabela de pedidos.
- **Admin:** CRUD de categorias, produtos, imagens, variações, fretes e configurações via Supabase com RLS. Mudança de status e rastreio passa por função que valida a transição permitida.
- **Carrinho:** fica no navegador somente com variação e quantidade. Preço e disponibilidade são conferidos novamente no carrinho e no checkout.
- **Expiração:** tarefa agendada no Supabase expira pedidos não pagos e libera o estoque reservado.

## 5. Autenticação e permissões

- **Visitante:** lê apenas categorias ativas, produtos publicados, imagens e variações ativas.
- **Cliente:** conta opcional na recomendação inicial. A confirmar: compra como visitante ou cadastro obrigatório. Cliente logada lê somente os próprios pedidos.
- **Visitante compradora:** acompanha o pedido por número e token aleatório, guardado no banco apenas como hash.
- **Admin Rafaela:** conta criada manualmente e promovida a `admin` fora da interface pública. Cadastro público sempre cria papel `cliente`.
- **RLS:** ativar em todas as tabelas e testar acessos de visitante, cliente e admin. Usar função `is_admin()` nas políticas para evitar regras duplicadas.
- **Segredos:** navegador recebe somente URL do Supabase e chave pública. Chave de serviço e token do pagamento ficam apenas nos segredos das Edge Functions.
- **Imagens:** bucket público para leitura e escrita somente da admin, com compressão em WebP e limite de tamanho.

## 6. Integrações externas

- **Pagamento:** redirecionamento, retorno ao site e webhook. Testar Pix, cartão, recusa e webhook repetido no ambiente de testes do provedor.
- **Frete:** começar com tabela manual por UF. Integração futura com Correios ou Melhor Envio exigirá conta, CEP de origem, peso e dimensões confiáveis.
- **Instagram e WhatsApp:** apenas links configuráveis no início, sem automação nem API.
- **Notificações:** A confirmar: email transacional, contato manual pelo WhatsApp ou ambos. A tela de confirmação e o link de consulta não dependem dessa decisão.

## 7. Decisões e alternativas descartadas

- **SPA estática em vez de Next.js com servidor:** simplifica Hostinger e operação, com perda inicial de SEO e prévia individual de produto ao compartilhar links.
- **Supabase em vez de backend Express próprio:** evita manter servidor, autenticação e banco separados.
- **Aplicação própria em vez de WooCommerce:** atende às restrições de Supabase, GitHub e vibe coding, embora exija construir checkout e painel.
- **Pagamento hospedado em vez de cartão no site:** reduz risco de segurança e responsabilidade sobre dados de cartão.
- **Compra sem cadastro obrigatório em vez de conta forçada:** reduz atrito para tráfego vindo do Instagram, mantendo conta opcional.
- **Frete manual em vez de cotação em tempo real:** evita conta e complexidade de integração na primeira versão.

## 8. Riscos técnicos e mitigação

- **Deploy incompatível com o plano da Hostinger:** validar domínio, SSL e publicação de um build simples antes de desenvolver a loja.
- **Venda acima do estoque:** transação com bloqueio das variações, reserva com expiração e devolução controlada.
- **Preço adulterado no navegador:** servidor recalcula itens, frete e total a partir do banco.
- **Webhook falso ou duplicado:** validar assinatura, consultar o provedor, usar identificador único do evento e não confiar na página de retorno.
- **Vazamento de dados pessoais:** RLS restritiva, coleta mínima, segredos fora do frontend e testes de permissão. A confirmar: textos de privacidade, termos, troca e devolução.
- **Limites dos planos gratuitos:** otimizar imagens, acompanhar uso do Supabase e manter exportação periódica dos dados. A confirmar: orçamento futuro se os limites forem atingidos.
- **Estoque divergente do showroom:** A confirmar: se o estoque é compartilhado. No início, registrar movimentações e definir rotina de conferência da admin.


## Experiência e telas
# Mapa de telas e regras de interface: Summer Love 027

## 1. Navegação e hierarquia

- Fluxo de compra: Início, Produto, Sacola, Checkout, pagamento externo, Confirmação.
- Cabeçalho fixo da loja: marca, busca, conta e sacola com contador. Categorias em botões roláveis logo abaixo.
- Uma ação principal por tela. Em Produto, Sacola e Checkout, ela fica fixa no rodapé, acima da área segura do celular.
- Ordem visual nos cards: foto, nome, preço, preço promocional quando houver e selo de esgotado.
- Painel admin com navegação inferior fixa: Pedidos, Produtos, Ver loja e Configurações. Sem link público para o admin.
- A confirmar: logo, cores, fontes, tom dos textos e padrão das fotos. Até lá, não fixar identidade visual.

## 2. Telas da loja

### L1. Início, categoria e busca

- Objetivo: encontrar um produto rapidamente, inclusive ao chegar por link do Instagram.
- Elementos e ações: destaque da loja, busca por nome, categorias, ordenação por relevância, menor preço e maior preço, grade em duas colunas. Toque no card abre o produto.
- Estados: carregando com esqueletos no formato dos cards; vazio com “Nenhum produto encontrado” e “Limpar busca e filtros”; erro com “Tentar novamente”; sucesso com a grade atualizada e posição de rolagem preservada ao voltar.

### L2. Produto

- Objetivo: decidir a compra e escolher a variação correta.
- Elementos e ações: galeria com indicadores, nome, preços, descrição, tamanho e cor quando houver, quantidade, estoque por variação e “Adicionar à sacola”. Variação esgotada fica visível, desabilitada e rotulada “Esgotado”. A confirmar: ajuda pelo WhatsApp e canal de atendimento.
- Estados: carregando com esqueleto de foto e textos; sem foto com espaço reservado e nome do produto; erro com “Tentar novamente”; sucesso com “Produto adicionado à sacola” e ações “Ver sacola” e “Continuar comprando”.

### L3. Sacola

- Objetivo: revisar itens antes do checkout.
- Elementos e ações: foto, nome, variação, preço, seletor de quantidade, “Remover”, subtotal e aviso de que o frete será calculado no checkout. Botão principal: “Finalizar compra”. Remover é imediato, com “Desfazer” por alguns segundos.
- Estados: carregando com esqueletos; vazio com “Sua sacola está vazia” e “Ver produtos”; erro de estoque informa qual item mudou e mantém os demais; sucesso atualiza quantidades, contador e subtotal na mesma tela.

### L4. Checkout

- Objetivo: concluir dados, entrega e revisão com pouco atrito. A confirmar: compra como visitante ou cadastro obrigatório.
- Elementos e ações: etapas “Dados”, “Entrega” e “Revisão”; nome, contato, endereço, opções de entrega com prazo e valor, resumo recolhível com itens, subtotal, frete e total. Botões: “Continuar”, “Voltar” e, na revisão, “Ir para o pagamento”. A confirmar: regras de frete, prazos e retirada no showroom.
- Estados: sacola vazia bloqueia o acesso e oferece “Ver produtos”; ao calcular frete ou criar pedido, botão desabilitado com “Processando...”; erro junto ao campo e em resumo no topo, preservando o que foi digitado; sucesso de cada etapa avança e mantém os dados ao voltar.

### L5. Pagamento e confirmação

- Objetivo: deixar claro se o pedido foi pago, está pendente ou falhou.
- Elementos e ações: antes de sair, aviso “Você será redirecionada para concluir o pagamento com segurança”. No retorno, número do pedido, itens, total, forma de pagamento, endereço e status. Ações conforme o status: “Ver meus pedidos”, “Tentar pagar novamente” ou “Verificar pagamento”. A confirmar: provedor, meios aceitos e canal de notificação.
- Estados: carregando com “Confirmando seu pagamento...”, sem botão de pagar duplicado; pedido não localizado com orientação para conferir o link; erro ou recusa sem apagar o pedido; sucesso com “Pagamento confirmado” e número do pedido em destaque.

### L6. Entrar, criar conta e recuperar senha

- Objetivo: acessar pedidos e dados salvos com o menor atrito possível.
- Elementos e ações: e-mail, senha, “Entrar”, “Criar conta”, “Esqueci minha senha” e mostrar ou ocultar senha. A mesma tela atende a Rafaela: conta admin vai ao painel, sem expor essa opção publicamente.
- Estados: campos vazios mostram rótulos e instruções; carregando desabilita o envio; erro de acesso usa mensagem genérica, sem revelar se o e-mail existe; sucesso leva à tela anterior, aos pedidos ou ao painel, conforme o papel.

### L7. Meus pedidos e detalhe do pedido

- Objetivo: acompanhar compra, pagamento e envio sem chamar a loja.
- Elementos e ações: lista com número, data, total e status em texto; detalhe com itens, endereço, pagamento, preparo, envio e código de rastreio quando houver. A confirmar: como a visitante acessa o pedido, por link, código ou conta criada depois da compra.
- Estados: carregando com esqueletos; vazio com “Você ainda não fez pedidos” e “Ver produtos”; erro com “Tentar novamente”; sucesso mostra status e rastreio atualizados.

## 3. Telas do painel da Rafaela

### A1. Pedidos

- Objetivo: ver primeiro o que exige ação.
- Elementos e ações: contadores de novos, aguardando pagamento e a enviar; busca por número ou nome; filtro por status; lista com número, cliente, total, data e status. Toque abre o detalhe.
- Estados: carregando com esqueletos; vazio por filtro com “Nenhum pedido neste status”; erro com “Tentar novamente” sem limpar o filtro; sucesso atualiza contadores e lista após mudança de status.

### A2. Detalhe do pedido

- Objetivo: preparar, enviar e registrar o andamento.
- Elementos e ações: itens e variações, cliente, contato, endereço, pagamento, frete e total; seletor de status; campo de rastreio ao marcar como enviado; “Salvar atualização”. Cancelar pede confirmação com o número do pedido.
- Estados: não encontrado com volta para a lista; carregando com esqueleto; erro ao salvar mantém a alteração e oferece “Tentar novamente”; sucesso mostra “Pedido atualizado” e o novo status.

### A3. Produtos

- Objetivo: localizar, pausar, publicar e corrigir estoque rapidamente.
- Elementos e ações: busca, filtro por status e categoria, lista com foto, nome, preço, estoque total e status; ações “Editar”, “Pausar” ou “Publicar”; botão principal “Novo produto”.
- Estados: carregando com esqueletos; vazio com “Nenhum produto cadastrado” e “Cadastrar primeiro produto”; erro com “Tentar novamente”; sucesso confirma a ação e atualiza status e estoque na lista.

### A4. Novo e editar produto

- Objetivo: cadastrar sem perder informações em formulário longo.
- Elementos e ações: seções “Informações”, “Fotos”, “Preço”, “Variações e estoque” e “Publicação”; várias fotos com prévia, reordenação e remoção; linhas de tamanho, cor e estoque com “Adicionar variação”; botões fixos “Salvar rascunho” e “Publicar produto”. Sair com alterações não salvas pede confirmação.
- Estados: produto novo começa com campos vazios e uma variação; envio de fotos mostra progresso por imagem; erro aponta seção e campo, sem apagar o formulário; sucesso mostra “Produto salvo” e oferece “Ver na loja” e “Voltar aos produtos”.

### A5. Configurações da loja

- Objetivo: manter categorias e regras de entrega sem depender de código.
- Elementos e ações: abas “Categorias” e “Frete”; criar, editar, ordenar, ativar e desativar categoria; cadastrar frete com região, valor e prazo. A confirmar: regras e prazos de frete.
- Estados: vazio em cada aba com botão de criação; carregando com esqueleto; erro ao salvar preserva os dados; sucesso mostra “Configuração salva” e reflete na loja e no checkout.

## 4. Textos e mensagens padrão

- Escolha obrigatória: “Escolha um tamanho para continuar.” Adaptar para cor quando aplicável.
- Estoque insuficiente: “Restam apenas X unidades desta variação.”
- Falha de rede: “Não foi possível carregar agora. Verifique sua conexão e tente novamente.”
- Pagamento pendente: “Estamos aguardando a confirmação do pagamento. Não pague novamente ainda.”
- Evitar termos técnicos como erro de servidor, token ou webhook em qualquer tela.

## 5. Acessibilidade e toque

- Alvos de toque com no mínimo 44 por 44 px e espaçamento de 8 px entre ações vizinhas.
- Contraste mínimo de 4,5 para 1 em textos e botões; status nunca só por cor, sempre com texto.
- Todo campo com rótulo visível, instrução quando necessária e erro ligado ao campo. Não usar texto de exemplo como único rótulo.
- Ícones com nome acessível; contador da sacola e avisos de sucesso anunciados para leitor de tela.
- Foco visível, ordem de leitura igual à ordem visual e foco levado ao título ou ao resumo de erros ao trocar de tela.
- Fonte dos campos com no mínimo 16 px, textos ampliáveis até 200 por cento sem rolagem horizontal e nenhuma ação dependente de passar o mouse.
- Fotos com texto alternativo editável no cadastro. A confirmar: quem escreverá esses textos.
- Botões em processamento ficam desabilitados e mudam o texto, para impedir toque duplicado, principalmente em pagamento e salvamento.


## Backlog ordenado de tarefas
# Backlog ordenado: Ecommerce Summer Love 027

## Regra de execução

- Executar na ordem indicada. Uma tarefa só fecha quando o critério de pronto for demonstrado.
- Tamanhos relativos: P pequeno, M médio e G grande.
- Decisões marcadas como A confirmar bloqueiam somente as tarefas que dependem delas.

## Tarefas

- **T1. Esqueleto publicável (M).** Objetivo: criar o app com rotas temporárias da loja e do admin e publicar um build de teste. Áreas: `package.json`, `src/`, `public/`, `.env.example`, `README`. Depende: acesso ao GitHub e à Hostinger, A confirmar. Pronto: desenvolvimento local e build funcionam; a URL de teste abre as duas rotas e mantém a rota ao atualizar a página.
- **T2. Banco de dados base (M).** Objetivo: criar migrations de perfis, categorias, produtos, imagens e variações, com dinheiro em centavos e dados de teste. Áreas: `supabase/migrations/`, `supabase/seed.sql`, `src/tipos/`. Depende: T1. Pronto: o banco de teste é recriado do zero e os dados de exemplo podem ser consultados.
- **T3. Permissões e RLS (M).** Objetivo: permitir leitura pública apenas do catálogo ativo, escrita somente para admin e acesso da cliente somente aos próprios dados. Áreas: migrations e testes em `supabase/`. Depende: T2. Pronto: testes provam que visitante e cliente não alteram o catálogo nem leem dados de outra pessoa.
- **T4. Login da administradora (M).** Objetivo: implementar entrada, saída, expiração de sessão e bloqueio de rotas do admin por papel. Áreas: `src/funcionalidades/auth/`, `src/paginas/admin/`, rotas. Depende: T3. Pronto: a conta admin de teste entra; visitante e cliente são bloqueados.
- **T5. Categorias e produtos no admin (M).** Objetivo: cadastrar, editar, publicar, pausar e arquivar categorias e produtos com preço e descrição. Áreas: `src/paginas/admin/`, `src/funcionalidades/admin/`. Depende: T4. Pronto: Rafaela cria e pausa um produto de teste e a mudança aparece no banco.
- **T6. Variações e estoque (M).** Objetivo: gerenciar tamanho, cor, SKU opcional, estoque e variação padrão para produto sem variação. Áreas: admin de produtos e validações. Depende: T5. Pronto: estoque negativo é recusado e variação sem estoque fica identificada como esgotada.
- **T7. Imagens dos produtos (M).** Objetivo: configurar o Storage e permitir envio, ordenação, texto alternativo e exclusão de imagens. Áreas: políticas do Supabase Storage, admin e `src/lib/`. Depende: T3 e T5. Pronto: admin envia e remove imagem; visitante apenas visualiza imagens de produtos ativos.
- **T8. Catálogo público (M).** Objetivo: exibir produtos ativos com categoria, busca, ordenação e estados de carregamento, vazio e erro. Áreas: `src/paginas/loja/`, componentes e `src/funcionalidades/catalogo/`. Depende: T5 e T7. Pronto: produto pausado não aparece; busca sem resultado e erro oferecem ação de recuperação.
- **T9. Página do produto (M).** Objetivo: mostrar galeria, preço, descrição, variações, quantidade e ação de adicionar à sacola. Áreas: página do produto e componentes da loja. Depende: T6, T7 e T8. Pronto: variação esgotada fica desabilitada e uma seleção válida entra na sacola.
- **T10. Sacola persistente (M).** Objetivo: manter itens no navegador, alterar quantidades, remover com desfazer e calcular o subtotal em centavos. Áreas: `src/funcionalidades/carrinho/` e testes. Depende: T9. Pronto: atualizar a página mantém os itens; testes de limite de estoque e total passam.
- **T11. Modelo de pedidos e frete (M).** Objetivo: criar pedidos, itens com nome e preço congelados, contato, endereço, status e regras de frete. Áreas: `supabase/migrations/` e tipos. Depende: T2. Pronto: alterar um produto depois não muda os dados de um pedido de teste já criado.
- **T12. Criação segura do pedido (G).** Objetivo: criar função no servidor que recalcula preço e frete, valida estoque, evita duplicidade e grava o pedido como pendente. Áreas: `supabase/functions/criar-pedido/` e função transacional no banco. Depende: T10, T11 e regra de reserva de estoque, A confirmar. Pronto: preço adulterado no navegador é ignorado, compra simultânea não gera estoque negativo e repetição não duplica o pedido.
- **T13. Tela de checkout (G).** Objetivo: coletar identificação, contato, endereço e entrega, mostrar o resumo e chamar a criação segura do pedido. Áreas: `src/paginas/checkout/` e `src/funcionalidades/checkout/`. Depende: T12 e campos e modelo de frete, A confirmar. Pronto: uma compra de teste gera pedido pendente com itens, frete e total conferidos.
- **T14. Pagamento em ambiente de teste (M).** Objetivo: integrar o provedor escolhido, redirecionar a cliente e tratar retornos de sucesso, falha e pendência. Áreas: `supabase/functions/criar-pagamento/` e checkout. Depende: T13, provedor e credenciais de teste, A confirmar. Pronto: o pedido de teste chega à página do provedor sem a loja coletar dados de cartão.
- **T15. Confirmação automática do pagamento (G).** Objetivo: validar o webhook, atualizar o status do pedido e baixar ou liberar o estoque conforme a regra definida. Áreas: `supabase/functions/webhook-pagamento/` e migrations. Depende: T14. Pronto: evento repetido não altera o pedido duas vezes e pagamento recusado permite nova tentativa.
- **T16. Conta e pedidos da cliente (M).** Objetivo: permitir acesso da cliente e consulta dos próprios pedidos e status. Áreas: autenticação, `src/paginas/conta/` e pedidos. Depende: T3 e T15; cadastro obrigatório ou compra como visitante, A confirmar. Pronto: a cliente vê somente os próprios pedidos e o acesso ao pedido de outra pessoa é negado.
- **T17. Gestão de pedidos no admin (M).** Objetivo: listar e filtrar pedidos, ver cliente, itens, pagamento e entrega e atualizar preparo, envio e rastreio. Áreas: `src/paginas/admin/` e `src/funcionalidades/pedidos/`. Depende: T4 e T15. Pronto: transição de status inválida é recusada e a cliente vê a atualização válida.
- **T18. Configurações da loja e do frete (M).** Objetivo: permitir à admin editar regras de frete e dados de atendimento sem nova publicação do site. Áreas: admin de configurações e `regras_frete`. Depende: T4 e T11. Pronto: uma regra nova afeta o checkout e não altera pedidos antigos.
- **T19. Notificações do pedido (M).** Objetivo: avisar cliente e admin sobre pagamento e envio pelo canal definido, sem expor dados sensíveis. Áreas: funções do Supabase e modelos de mensagem. Depende: T15, T17 e canal sem custo adicional, A confirmar. Pronto: pagamento aprovado gera um aviso por destinatário e uma falha de envio fica registrada.
- **T20. Regressão, celular e acessibilidade (M).** Objetivo: automatizar testes de preço, estoque, permissões e compra de teste e revisar uso por teclado e em telas pequenas. Áreas: testes, GitHub Actions e roteiro manual. Depende: T16, T17, T18 e T19. Pronto: a suíte passa no GitHub e o roteiro em celular fica registrado sem erro bloqueante.
- **T21. Publicação em produção (G).** Objetivo: automatizar build, testes e publicação na Hostinger, separar segredos de teste e produção e preparar backup e retorno à versão anterior. Áreas: `.github/workflows/`, Hostinger e Supabase. Depende: T20, domínio e contas, A confirmar. Pronto: a URL oficial usa HTTPS, segredos não estão no repositório e o retorno à versão anterior foi ensaiado.
- **T22. Homologação para lançamento (M).** Objetivo: cadastrar o catálogo real, conferir fretes, políticas e atendimento e fazer uma compra controlada. Áreas: admin, configurações e checklist de lançamento. Depende: T21 e conteúdo real da loja, A confirmar. Pronto: compra controlada é aprovada, o pedido aparece no admin e o checklist é concluído por Rafaela.

## Marcos de validação

- Após T7: Rafaela consegue montar o catálogo.
- Após T10: a cliente consegue montar a sacola.
- Após T15: uma compra de teste é paga e confirmada automaticamente.
- Após T22: a loja está pronta para divulgação.


## Plano de implementação
# Estratégia de codificação tarefa a tarefa

T1 a T6 seguem o backlog recebido. De T7 em diante, a sequência proposta fecha os fluxos do PRD sem mudar o escopo.

## 1. Regra de execução

- Uma tarefa por vez, na ordem abaixo, em branch `tarefa/tN-nome-curto`. A `main` só recebe tarefa com checkpoint verde, pois ela pode sincronizar com a Hostinger.
- Antes de codar, passar ao Codex: objetivo, critério de pronto, arquivos permitidos e o que está fora. Pedir primeiro a lista de arquivos que serão tocados.
- Se um item A confirmar bloquear a tarefa, parar e registrar a pergunta. Não preencher a lacuna com chute silencioso.
- Se o diff crescer além do objetivo, dividir a tarefa antes de continuar.

## 2. Ordem de execução

| Tarefa | Fazer | Checkpoint específico |
|---|---|---|
| T1. Esqueleto publicável | Criar app React, Vite e TypeScript, rotas temporárias da loja e do admin, scripts `lint`, `typecheck`, `test` e `build`, `.env.example` e regra de rotas da SPA | Build local passa e a URL de teste mantém rota profunda ao atualizar a página |
| T2. Banco base | Migrations de perfis, categorias, produtos, imagens e variações, dinheiro em centavos, seed fictício e tipos gerados do banco | Banco de teste recriado do zero e seed consultável |
| T3. Permissões e RLS | Leitura pública só do catálogo ativo, escrita só do admin, cliente só nos próprios dados, com testes para visitante, cliente e admin | Tentativas indevidas de leitura e escrita são negadas nos testes |
| T4. Login da administradora | Entrada, saída, expiração de sessão e guarda de rota por papel | Admin entra; visitante e cliente são bloqueados; sessão expirada volta ao login |
| T5. Catálogo no admin | Criar, editar, publicar, pausar e arquivar categorias e produtos, com preço em centavos | Criar e pausar produto de teste e conferir o resultado no banco |
| T6. Variações e estoque | Tamanho, cor, SKU opcional, estoque e variação padrão para produto sem variação | Estoque negativo é recusado e variação sem estoque fica identificada |
| T7. Imagens do produto | Upload no Storage, ordem, remoção e texto alternativo. A confirmar: formatos e tamanho máximo aceitos | Imagens aparecem na ordem definida e a remoção não quebra o produto |
| T8. Vitrine | Início, categoria, busca, ordenação e página do produto, somente leitura, com os estados previstos no mapa de telas | Produto pausado não é comprável; busca vazia e erro são testados em tela de celular |
| T9. Sacola | Itens persistidos no navegador, quantidade limitada ao estoque e subtotal conferido contra dados atuais | Recarregar mantém a sacola; item que ficou indisponível é sinalizado, não vendido em silêncio |
| T10. Frete e checkout | A confirmar: regra de frete e compra como visitante ou com cadastro. Edge Function cria o pedido recalculando preço, frete e estoque em transação | Total adulterado no navegador é ignorado; pedido nasce com número único e status inicial |
| T11. Pagamento | A confirmar: provedor e meios aceitos. Redirecionamento ao provedor e webhook idempotente atualizando o status | Em ambiente de teste, aprovado, recusado e webhook duplicado não duplicam pedido nem baixa de estoque |
| T12. Pedidos | Admin filtra, detalha e atualiza preparo, envio e rastreio; cliente consulta só os próprios pedidos | Transição de status inválida é recusada e cliente não acessa pedido de outra pessoa |
| T13. Lançamento controlado | Revisão no celular, links compartilháveis, HTTPS, domínio e forma de voltar à versão anterior. A confirmar: rotina de backup no plano contratado | Compra completa de teste em produção, sem dados reais indevidos |

## 3. Padrões de código e reaproveitamento

- TypeScript em modo estrito. Nada de `any` novo sem justificativa registrada no diff.
- Componentes exibem dados e emitem eventos. Acesso ao Supabase fica nos serviços e hooks de cada funcionalidade, não espalhado pelas telas.
- Regras de preço, estoque e status do pedido em funções puras e testáveis, reaproveitadas por tela e Edge Function sempre que possível.
- Dinheiro sempre em centavos inteiros; formatação em pt-BR só na exibição. Datas gravadas em UTC.
- Toda tela que busca dados trata carregando, vazio, erro com tentar novamente e sucesso.
- Antes de criar componente ou helper, buscar o que já existe com `rg`. Reaproveitar botão, campo, card, esqueleto, estado vazio, formatadores e validações.
- Biblioteca nova só com motivo registrado e sem custo novo, conforme a restrição do projeto.
- RLS é a barreira real de segurança. Esconder botão não protege dado. A chave `service_role` fica somente nas Edge Functions, nunca em variável `VITE_` nem no frontend.

## 4. Armadilhas prováveis e como evitar

- Atualizar a página em rota profunda e receber 404 na Hostinger: testar a regra de rotas já em T1, não no lançamento.
- Abrir policy permissiva para destravar o desenvolvimento e esquecer: repetir os testes de permissão após toda migration nova.
- Confiar em preço, frete ou estoque vindos do navegador: o servidor recalcula tudo em T10.
- Dois checkouts disputando a última peça: verificar e baixar ou reservar o estoque dentro da transação. A confirmar: em que momento o estoque é reservado ou baixado.
- Webhook repetido ou fora de ordem: guardar o identificador do evento e aceitar somente transições válidas de status.
- Foto pesada travando a loja no celular: validar formato e tamanho no upload, conforme os limites confirmados em T7.
- Commit direto na `main` publicando trabalho incompleto: branch por tarefa e merge só após o checkpoint.

## 5. Checkpoint e commit ao fim de cada tarefa

Rodar nesta ordem:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

- Somar o checkpoint específico da tarefa. Havendo migration, recriar o banco de teste do zero antes dos testes de permissão.
- Conferir `git status` e `git diff`: só arquivos da tarefa, sem `.env`, sem `dist` e sem dados reais de clientes.
- Commit somente com tudo verde, um commit principal por tarefa, por exemplo `feat(T3): aplica RLS do catalogo`.
- Se o checkpoint falhar, corrigir dentro da tarefa ou registrar o bloqueio. Não fazer merge nem iniciar a próxima tarefa.
- Commit intermediário para não perder trabalho fica só na branch, marcado como `wip(TN): descricao`.

## 6. O que não fazer

- Não reescrever o que funciona nem refatorar área fora da tarefa atual.
- Não mudar escopo, regra de negócio, stack ou provedor sem registrar a decisão e atualizar o backlog.
- Não esconder uma segunda tarefa dentro da atual: bug colateral vira tarefa nova registrada, salvo se bloquear a atual.
- Não desativar RLS ou teste para o checkpoint passar.
- Não expor segredo no repositório, não usar dados reais de clientes em seed ou teste e não testar cobrança real sem autorização expressa registrada.
- Não tratar item A confirmar como decisão tomada.


## Segurança: riscos e controles obrigatórios
# Riscos e controles obrigatórios: Ecommerce Summer Love 027

A loja concentra conta admin, dados de clientes, pedidos e pagamento em site estático com Supabase e publicação via GitHub. Os controles abaixo são condição para vender em produção, não melhoria opcional.

## 1. Riscos concretos deste projeto

- **Vazamento por RLS:** política permissiva ou tabela nova sem RLS pode expor pedidos, telefones e endereços de outras clientes.
- **Tomada da conta admin:** senha reutilizada ou ausência de MFA pode permitir alterar preços, estoque, status de pedidos e dados de clientes. A confirmar: haverá outras contas admin?
- **Fraude no checkout:** preço, frete ou total confiado ao navegador pode ser adulterado. Webhook falso ou duplicado pode marcar pedido não pago como pago.
- **Segredo exposto:** chave `service_role`, token de pagamento ou credencial de publicação no código, no GitHub ou no pacote publicado contorna permissões e compromete banco e pagamentos.
- **Publicação automática indevida:** commit errado, conta invadida ou dependência comprometida na `main` pode chegar direto à Hostinger e atingir clientes.
- **Upload e conteúdo malicioso:** imagem disfarçada, SVG, HTML, script em descrição ou EXIF com localização podem gerar XSS e exposição indevida.
- **Perda sem retorno:** exclusão, migration errada ou perda da conta sem backup testado pode interromper vendas e apagar pedidos. A confirmar: plano do Supabase e retenção de backup.

## 2. Controles obrigatórios

### 2.1. Autenticação e autorização

- MFA obrigatório para admin e para GitHub, Hostinger, Supabase, provedor de pagamento e e-mail de recuperação. Senha longa e única por conta. Revogar sessões ao trocar responsável.
- RLS ativado e negando por padrão em todas as tabelas e buckets. Visitante lê só catálogo ativo e imagens públicas. Cliente acessa só os próprios pedidos e perfil. Escrita de catálogo e gestão de pedidos somente para admin.
- Papel admin só pode ser concedido por processo controlado no servidor. Cliente nunca edita o próprio papel. Não confiar em papel vindo do navegador ou de metadados editáveis pelo usuário.
- Edge Function administrativa valida JWT e papel antes de agir. CORS restrito ao domínio da loja, sem tratar CORS como autenticação.
- Limitar tentativas de login, cadastro e recuperação de senha. A confirmar: cadastro obrigatório ou compra como visitante. Consulta de pedido sem login exige token longo e aleatório, nunca só número sequencial.

### 2.2. Entradas, pedidos e pagamentos

- Validar tipo, tamanho, formato e limites no navegador e no servidor. Descrições tratadas como texto, sem HTML livre. Erros exibidos sem detalhe interno.
- Servidor recalcula preço, desconto, frete e total em centavos a partir do banco, confere estoque e faz reserva ou baixa de forma atômica. A confirmar: momento da reserva e compartilhamento de estoque com o showroom.
- Criação de pedido idempotente contra clique repetido e reenvio da requisição.
- Pagamento somente na página do provedor. A confirmar: Mercado Pago e meios aceitos. A loja não recebe, não armazena e não registra número de cartão nem CVV.
- Webhook valida assinatura, consulta o provedor e confere valor, moeda e referência do pedido antes de marcar como pago. Evento duplicado não duplica baixa nem confirmação.
- Estorno somente por admin, com motivo e registro de auditoria.
- Upload aceita só formatos de imagem definidos, com tamanho e dimensões máximos, nome aleatório e remoção de EXIF. Recusar SVG, HTML e executável. Bucket público contém apenas fotos de produtos.

### 2.3. Segredos, publicação e infraestrutura

- Somente URL e chave pública do Supabase podem ir ao navegador. `service_role`, token de pagamento, segredo do webhook e credencial SFTP ficam nos cofres do Supabase e do GitHub, fora de código, prints e logs.
- `.env` fora do Git e varredura de segredos ativa. Se vazar, rotacionar imediatamente. Apagar o commit não basta.
- Repositório privado, acesso mínimo, dependências travadas por lockfile e revisão humana do diff gerado por IA. Não instalar pacote sugerido sem conferir origem e necessidade.
- `main` protegida e promoção para produção com aprovação humana após testes. Credencial de publicação limitada à pasta do site.
- HTTPS obrigatório, redirecionamento de HTTP e cabeçalhos CSP, `X-Content-Type-Options`, `Referrer-Policy` e proteção contra enquadramento, testados sem quebrar o provedor de pagamento.
- Auditoria de login admin, mudança de papel, preço, estoque, status e estorno, sem senhas, tokens ou dados de cartão. A confirmar: quem recebe alertas de acesso e falha de webhook.

### 2.4. Dados pessoais, LGPD e backup

- Coletar só o necessário para vender, entregar e atender. A confirmar: necessidade de CPF, retenção de pedidos e contas e canal para direitos das titulares.
- Publicar política de privacidade com finalidade, compartilhamento com pagamento, entrega, hospedagem e banco de dados, retenção e exclusão.
- Não colocar nome, telefone, endereço ou e-mail em URL, analytics ou log. Exportação de dados de clientes deve ser controlada e apagada após o uso.
- Ter processo para corrigir e excluir dados e para responder a incidente, avaliando comunicação à ANPD e às titulares quando aplicável.
- Backup automatizado de banco e imagens fora da conta principal, criptografado e com acesso restrito. Migration no Git não é backup de dados.
- Testar restauração em ambiente separado antes do lançamento e periodicamente. A confirmar: perda aceitável de dados e tempo aceitável de retorno.

## 3. Aprovação humana antes de produção

- Rafaela confirma contas e domínio em seu nome e e-mail, MFA ativo, quem terá acesso admin, conta recebedora e provedor de pagamento escolhido.
- Responsável revisa matriz de permissões, inventário de segredos, política de privacidade, retenção, preços, frete e resultado da restauração de backup.
- Compra real de baixo valor, cancelamento ou estorno e webhook são conferidos de ponta a ponta. Chaves de teste e produção ficam separadas.
- Plano de retorno à publicação anterior e contato para incidente definidos. Se RLS, webhook, MFA ou backup falhar, não lançar.

## 4. Testes de segurança mínimos

- Matriz com visitante, cliente A, cliente B e admin para leitura e escrita em cada tabela e bucket. Cliente não lê pedido de outra, não vira admin e visitante não escreve.
- Admin sem login e com sessão expirada é bloqueado. Recuperação de senha e limite de tentativas funcionam.
- Alterar preço, frete, quantidade ou estoque na requisição é recusado ou corrigido pelo servidor. Compras simultâneas da última unidade não geram venda duplicada.
- Webhook com assinatura inválida, valor divergente, repetido ou fora de ordem não marca pagamento indevido nem duplica efeitos.
- Arquivo disfarçado, SVG, HTML, arquivo grande e texto com script são recusados ou neutralizados. Foto publicada sai sem EXIF.
- Busca de segredos no repositório e no pacote publicado, auditoria de dependências, HTTPS, cabeçalhos e rotas admin verificados em cada publicação sensível.


## Plano de testes (a partir da especificação)
# Plano de testes: Ecommerce Summer Love 027

## Execução

- **A:** automatizado. **M:** manual. Usar dados fictícios, banco de teste e pagamento sandbox.
- O PRD não numera critérios de aceite. O rastreio usa fluxos F1 a F4, regras RN e seções do PRD e da UX.
- Caso marcado como bloqueado só pode ser concluído após a decisão citada ser registrada.

## Casos de teste

| ID | Ligação | Tipo | Pré-condição | Passos | Resultado esperado |
|---|---|---|---|---|---|
| CT01 | F1, L1 | A/M | Catálogo com ativos e pausados | Buscar nome; filtrar categoria; ordenar por menor preço | Só ativos correspondentes e ordenados; card abre produto |
| CT02 | F1, L1 | A/M | Busca sem resultado; depois falha de rede | Buscar termo inexistente; repetir e tocar Tentar novamente | Vazio com Limpar busca e filtros; erro recuperável, sem tela branca |
| CT03 | F1, RN1, L2 | A | Variação P esgotada e M disponível | Selecionar P; selecionar M e adicionar | P desabilitada como Esgotado; só M entra na sacola |
| CT04 | F1, L2, L3 | A | Produto disponível | Adicionar duas unidades; abrir sacola | Contador, variação, quantidade e subtotal corretos |
| CT05 | RN2 | A | Estoque igual a 2 | Tentar quantidades 3, 0 e negativa na tela e API | Nenhuma aceita acima de 2; mensagem clara |
| CT06 | RN1, RN2 | A | Item na sacola; admin pausa, arquiva ou zera estoque | Atualizar sacola; tentar checkout | Item bloqueado com aviso; pedido não criado |
| CT07 | F1, L3 | A/M | Sacola com dois itens | Remover um; desfazer; remover novamente | Subtotal recalcula; desfazer restaura item; estado vazio ao final |
| CT08 | F1 | A | Checkout aberto | Enviar vazio; usar contato e CEP inválidos | Erros por campo; dados válidos preservados; pagamento não inicia |
| CT09 | F1, RN3 | A | Preço promocional e frete conhecidos. Bloqueado parcial | Conferir sacola, checkout e pedido | Subtotal mais frete igual ao total, em centavos |
| CT10 | F2, segurança | A | Checkout interceptável em teste | Alterar preço, frete, total e estoque na requisição | Servidor recalcula ou recusa; pedido usa valores do banco |
| CT11 | F2 | A/M | Pagamento sandbox aprovado | Pagar; atualizar confirmação | Número único, status de pago, itens e total conferem |
| CT12 | F2 | A/M | Pagamento recusado, cancelado ou abandonado | Voltar; tentar novamente | Não consta pago; orientação clara; sem cobrança duplicada |
| CT13 | F2, segurança | A | Webhook válido e assinatura inválida | Repetir válido; enviar falso e fora de ordem | Processamento idempotente; falso ignorado; status não regride |
| CT14 | RN2 | A | Estoque igual a 1; duas clientes no checkout. Bloqueado parcial | Confirmar pagamentos simultâneos | Só uma venda confirmada; outra recebe tratamento definido |
| CT15 | Permissões, F3, F4 | A | Visitante e cliente logada | Abrir admin; tentar escrever catálogo via API | Acesso negado; nenhum dado administrativo exposto |
| CT16 | Permissões, segurança | A | Clientes A e B com pedidos | A lê ou altera pedido de B e o próprio papel via API | Negado; dados de B e papel inalterados |
| CT17 | Permissões, segurança | A/M | Admin válida; sessão expirada | Errar senha; entrar com MFA; sair; reabrir admin | Só admin autenticada entra; expirada exige login |
| CT18 | F3 | A/M | Admin logada | Criar, publicar, editar preço, pausar e arquivar produto | Loja reflete cada estado sem republicação; inativo não compra |
| CT19 | F3, RN2 | A | Produto e SKU existentes | Salvar nome vazio, preço ou estoque negativo, slug ou SKU duplicado | Validação recusa; banco inalterado |
| CT20 | F3, segurança | A/M | Imagens válidas e arquivo malicioso renomeado | Enviar, reordenar, remover; enviar SVG ou HTML | Válidas na ordem; malicioso recusado; sem foto não quebra layout |
| CT21 | F4 | A/M | Pedidos em vários status | Filtrar; abrir detalhe; avançar preparo e envio com rastreio | Detalhe confere; status e rastreio salvos |
| CT22 | F4, permissões | A | Cliente com pedido; outra cliente cadastrada | Consultar pedidos após atualização da admin | Vê só os próprios, com status atual |
| CT23 | F4 | A | Pedido finalizado. Bloqueado parcial | Tentar regredir status; cancelar pedido pago | Transição inválida recusada; histórico preservado |
| CT24 | F1, UX | M | Link de produto no celular | Abrir direto; atualizar; voltar | Rota mantida; produto carrega; ação principal visível e tocável |
| CT25 | UX | M | Rede lenta; navegação por teclado | Carregar loja e checkout; tabular pelos controles | Esqueletos exibidos; foco visível; rótulos compreensíveis |
| CT26 | Segurança | A/M | Build e repositório de teste | Buscar segredos; revisar RLS de tabelas e buckets | Sem service_role ou token; padrão é negar acesso |
| CT27 | Segurança, produção | M | Backup e build anterior disponíveis | Restaurar em teste; simular rollback | Dados recuperados; loja anterior volta sem apagar pedidos |
| CT28 | F2, F4 | M | Pedido pago e enviado. Bloqueado | Aguardar avisos para cliente e Rafaela | Canal, conteúdo e prazo ainda precisam ser definidos |

## Critérios não testáveis como escritos

- RN3 foi recebida incompleta: faltam fórmula do total, desconto, frete, arredondamento e regra para preço zero.
- Pagamento sem provedor, meios, parcelas, expiração, cancelamento, reembolso e nomes oficiais dos status definidos.
- Entrega sem cálculo por CEP, prazo, frete grátis, retirada e regiões definidas. Vender para todo o Brasil não é verificável sem isso.
- Estoque sem definir compartilhamento com showroom, reserva, baixa e devolução após falha. Isso afeta CT11 e CT14.
- Conta e avisos sem definir compra como visitante, recuperação de senha, canal e prazo de notificação.
- Completo e otimizar não têm meta. Faltam prazo para refletir catálogo, desempenho, aparelhos, navegadores e acessibilidade exigidos.

## Critério de liberação proposto

- Automatizar primeiro permissões, estoque, total, pagamento e webhook, e rodar a suíte antes de cada publicação.
- Não liberar venda real com bloqueio de pagamento, frete, estoque ou permissão, nem com defeito que permita compra indevida ou vazamento de dados.


## Revisão independente e checklist de diff
# Veredito: devolver

Não liberar a codificação completa nem a venda em produção com o plano atual. As correções abaixo devem voltar às estações responsáveis e ser reapresentadas com rastreio entre critério de aceite, tarefa e teste.

## Achados críticos

- **Artefatos incompletos para revisão.** O material recebido corta o brief, as regras do PRD a partir de RN3, o modelo de frete e pedidos, telas após a sacola, tarefas após T6, estratégia após T7, controles de segurança e testes após CT11. Sem o texto integral não é possível confirmar cobertura de checkout, pedidos, admin e produção. Responsável: Orquestrador, reunindo as versões completas de todas as estações.
- **Decisões que mudam o modelo de dados continuam abertas.** Pagamento e meios aceitos, cálculo e formas de frete ou retirada, cadastro obrigatório ou compra como visitante, reserva e baixa de estoque, notificações, cancelamento, troca, devolução e estorno estão como A confirmar ou ausentes. Essas decisões afetam tabelas, Edge Functions, telas, estados do pedido e testes. Responsável: Analista de Produto, com decisão da Rafaela; depois Arquiteto e UX atualizam seus artefatos.
- **Controles obrigatórios de segurança não viraram tarefas nem testes visíveis.** MFA, criação e promoção segura da primeira conta admin, impedimento de a cliente alterar o próprio papel, backup com restauração testada, separação entre teste e produção, proteção da branch principal e retenção e exclusão de dados pessoais não aparecem no critério de pronto de T1 a T6 nem nos testes CT01 a CT11 recebidos. Responsável: Orquestrador e Segurança no backlog; QA nos testes.
- **A ordem valida tarde o maior risco.** T1 a T6 constroem infraestrutura, login e catálogo antes de provar compra completa com pagamento sandbox, webhook, frete e disputa pela última unidade em estoque. Também não está definida a máquina de estados do pedido nem o que acontece com estoque em pagamento pendente, expirado, cancelado ou estornado. Responsável: Orquestrador e Desenvolvedor, incluindo uma prova vertical cedo e testes de concorrência e idempotência.

## Achados altos

- **Custo e publicação estão contraditórios.** A entrada diz que somente a hospedagem será contratada e que o GitHub sincroniza com a Hostinger. A arquitetura propõe GitHub Actions com SFTP, Supabase e Mercado Pago, ainda sem confirmar plano, limites, taxas, domínio, e-mails e comportamento ao exceder cotas gratuitas. A estratégia admite que a branch principal pode sincronizar com produção, mas T1 fala em URL de teste sem definir ambientes, aprovação de merge e rollback. Responsável: Arquiteto e Orquestrador.
- **Rastreio fraco entre PRD, tarefas e testes.** O próprio QA registra que os critérios de aceite do PRD não são numerados. T5 considera pronto quando a mudança aparece no banco, embora o PRD exija reflexo na loja. T3 promete acesso da cliente somente aos próprios dados antes de existirem pedidos no recorte de T2. A UX cria Configurações no admin sem o PRD definir o que será configurado. Relevância da busca, produto em destaque, validade do preço promocional e uso dos termos carrinho e sacola também precisam de regra única. Responsável: Analista de Produto, UX, Orquestrador e QA.
- **Testes sensíveis ausentes no material visível.** Faltam casos para webhook falso ou duplicado, Pix expirado, cancelamento e estorno, elevação de papel, recuperação de conta e MFA, upload malicioso e remoção de EXIF, restauração de backup, publicação e rollback, compra completa em celular, acessibilidade e abertura de link direto de produto. Responsável: QA, com Segurança.

## Achados médios

- **Sucesso sem medição.** Não há meta, linha de base do atendimento atual nem decisão sobre analytics, embora o objetivo seja otimizar a operação e vender para todo o Brasil. Responsável: Analista de Produto.
- **Identidade e conteúdo sem dono no plano.** Logo, cores, fontes, fotos, textos, ajuda pelo WhatsApp e exibição da quantidade exata em estoque seguem indefinidos. Isso não bloqueia o banco, mas bloqueia a loja final. Responsável: Analista de Produto e UX.
- **Sacola e links pouco especificados.** Persistência da sacola, expiração, junção após login, mudança de slug de produto e prévia do link compartilhado não estão definidos. Responsável: Arquiteto e UX.

## Condições para reaprovação

- Reenviar os artefatos completos e numerar os critérios de aceite do PRD.
- Registrar as decisões de pagamento, frete, cadastro, estoque, notificações e pós-venda, ou bloquear explicitamente as tarefas dependentes.
- Revisar o backlog com segurança, ambientes, backup, publicação, LGPD e prova vertical de compra.
- Entregar matriz simples ligando cada critério à tarefa e ao teste que o comprova.

## Checklist de revisão de diff

Antes de aceitar qualquer mudança, conferir:

- **Escopo:** a tarefa, o critério de pronto e os arquivos alterados combinam; nenhum item A confirmar virou chute silencioso; não há mudança oportunista fora do objetivo.
- **Dados e acesso:** migration é revisável e compatível com dados existentes; RLS nega por padrão; testes cobrem visitante, cliente, outra cliente e admin; papel admin não é editável pela cliente.
- **Segredos:** nenhuma chave privada, token, senha ou arquivo de ambiente entrou no diff, no build ou no navegador; chave de serviço existe somente no servidor.
- **Dinheiro e estoque:** valores em centavos; servidor recalcula preço, promoção, frete e total; baixa e reserva de estoque são transacionais; webhook valida origem, é idempotente e só permite transições de estado previstas.
- **Conteúdo e upload:** tipo e tamanho de arquivo são validados no servidor; SVG, HTML e script não são aceitos como imagem ou descrição; EXIF é removido; texto alternativo está presente.
- **Interface:** estados de carregamento, vazio, erro e sucesso foram tratados; produto esgotado não entra na sacola; uso em celular, foco, contraste, alvos de toque e textos foram conferidos.
- **Qualidade:** lint, verificação de tipos, testes e build passaram; o fluxo alterado tem teste automatizado ou roteiro manual registrado; dados de teste são fictícios.
- **Publicação:** ambiente de teste está separado de produção; rota profunda abre após atualizar a página; merge para a branch que publica teve aprovação; existe caminho de rollback para código e migration.


## Entrega, verificação e operação
# Comandos de verificação e checklist de entrega: Summer Love 027

Premissa: a `main` pode sincronizar com a Hostinger, portanto nada entra nela sem verificação verde e aprovação humana. A confirmar: se a Hostinger executa o build do GitHub ou apenas recebe a pasta `dist` publicada pelo GitHub Actions.

## 1. Comandos de verificação

Executar na raiz do repositório, nesta ordem, parando no primeiro erro:

```bash
git status
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

- `npm ci` exige `package-lock.json` versionado. A confirmar: npm como gerenciador oficial do projeto.
- O script `test` deve rodar uma vez e encerrar sozinho, sem modo watch, para funcionar igual no computador e no GitHub Actions.
- Com o `preview` aberto, testar a loja, uma rota profunda de produto, a sacola e o login do admin, atualizando a página em cada rota.
- Antes de enviar: `git diff --check` e revisão manual do diff, procurando segredos, arquivos `.env` e a pasta `dist`.
- Banco e funções, somente em ambiente local ou de teste e se a CLI do Supabase estiver configurada, A confirmar: `supabase db reset` para recriar do zero com seed fictício e testes de RLS. Nunca rodar esse comando em produção.

## 2. Variáveis de ambiente, sem valores

Nomes propostos. A confirmar: nomes finais conforme provedor de pagamento e forma de publicação.

No navegador, via `.env` local e configuração do build. Tudo com prefixo `VITE_` fica visível para qualquer visitante:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Somente nos segredos das Edge Functions do Supabase, nunca no código nem com prefixo `VITE_`:

- `SUPABASE_SERVICE_ROLE_KEY`
- `MERCADO_PAGO_ACCESS_TOKEN`, se o Mercado Pago for confirmado
- `MERCADO_PAGO_WEBHOOK_SECRET`, se o provedor oferecer essa validação
- `ORIGEM_PERMITIDA`, com o domínio oficial da loja

Somente nos segredos do GitHub Actions, se ele publicar na Hostinger:

- `HOSTINGER_SFTP_HOST`
- `HOSTINGER_SFTP_USUARIO`
- `HOSTINGER_SFTP_SENHA` ou chave equivalente

Regras: versionar apenas `.env.example` com os nomes e valores fictícios; ambientes de teste e produção com chaves separadas; segredo vazado exige revogação imediata, não apenas remoção do commit.

## 3. Checklist de entrega, em ordem

1. Fechar as decisões bloqueantes da revisão: pagamento e meios aceitos, frete ou retirada, cadastro ou compra como visitante, reserva e baixa de estoque, notificações, cancelamento, troca e estorno.
2. Confirmar acessos e custos: GitHub, Hostinger, Supabase e provedor de pagamento, com MFA ativo em todas as contas e somente a hospedagem como gasto previsto.
3. Separar teste e produção: projetos, chaves, dados e credenciais distintos; nenhum dado real de cliente em teste.
4. Rodar os comandos da seção 1 e os testes de RLS, preço, estoque, webhook duplicado e disputa pela última unidade, todos verdes.
5. Homologar com a Rafaela em ambiente de teste: cadastrar produto, pausar, comprar em sandbox, receber confirmação e atualizar status do pedido.
6. Testar backup e restauração do banco de teste antes de qualquer migration em produção. A confirmar: plano do Supabase e retenção de backup.
7. Preparar produção: domínio e HTTPS, migrations revisadas, Edge Functions publicadas, primeira conta admin criada por processo controlado e catálogo real conferido.
8. Publicar a partir de commit identificado na `main`, registrando commit, migrations aplicadas e versão das funções.
9. Fazer teste de fumaça logo após publicar: loja abre, produto abre por link direto, sacola funciona, login admin funciona e checkout chega ao provedor sem concluir compra real sem autorização.
10. Acompanhar os primeiros pedidos e os registros de erro da Hostinger, do Supabase e do provedor de pagamento. A confirmar: quem acompanha e em quais horários.

## 4. O que exige aprovação humana explícita

- Merge na `main` e qualquer publicação em produção.
- Migration, exclusão ou alteração em massa no banco de produção.
- Criação ou promoção de conta admin e revogação de acessos.
- Troca de chaves de teste por chaves reais de pagamento e primeira compra real.
- Preços, fretes, estoques e produtos reais publicados na loja.
- Domínio, DNS, HTTPS e mudanças na conta da Hostinger.
- Uso, exportação, retenção ou exclusão de dados pessoais de clientes.
- Rollback que envolva banco de dados, estorno ou comunicação com clientes.

Nenhum agente de codificação executa esses itens sozinho. A aprovação fica registrada com data, responsável e commit ou versão aprovada.

## 5. Rollback

Gatilhos: loja fora do ar, total cobrado errado, pedido pago sem confirmação, vazamento de dados ou acesso admin indevido.

1. Suspender novas vendas pelo meio definido antes do lançamento. A confirmar: como pausar o checkout rapidamente.
2. Site: republicar o último commit ou artefato `dist` conhecido como bom, sem apagar o commit com problema do histórico.
3. Edge Functions: republicar a versão anterior registrada no passo 8 do checklist.
4. Banco: não reverter migration de forma automática. Aplicar migration corretiva revisada ou restaurar backup somente com aprovação humana, sabendo que pedidos criados depois do backup podem ser perdidos.
5. Segredo vazado: revogar e trocar a chave antes de republicar qualquer versão.
6. Repetir o teste de fumaça, conferir pedidos afetados e só reabrir vendas após aprovação humana.

## 6. O que documentar no README

- Objetivo da loja, stack e desenho resumido: site estático na Hostinger, Supabase como backend e pagamento externo.
- Pré-requisitos, instalação, comandos da seção 1 e como rodar loja, testes e banco de teste.
- Tabela de variáveis da seção 2, indicando onde cada uma vive, sem nenhum valor real.
- Estrutura de pastas, migrations, seed fictício e como criar a primeira conta admin com segurança.
- Fluxo de branches, quem aprova merge na `main` e como a publicação chega à Hostinger.
- Checklist de entrega, rollback, backup e restauração testados.
- Operação diária da Rafaela: produtos, estoque, pedidos, envio e o que fazer se pagamento e pedido divergirem.
- Decisões pendentes marcadas como A confirmar e links dos painéis usados, sem credenciais.


## Como trabalhar (obrigatório)
1. Crie primeiro o arquivo AGENTS.md na raiz do repositório com a stack, as regras e os comandos de verificação, e siga-o em todas as tarefas.
2. Antes de codar, apresente o plano da tarefa atual: objetivo, arquivos que serão tocados e como será verificado. Só então implemente.
3. Execute uma tarefa por vez, na ordem do backlog. Mudanças pequenas: nada de reescrever o projeto inteiro de uma vez.
4. Ao concluir cada tarefa, rode os testes do plano de QA que se aplicam, o lint e o build. Mostre o resultado. Só faça commit do checkpoint depois que tudo passar.
5. Antes de aceitar cada mudança, revise o próprio diff com o checklist do Revisor Independente: escopo respeitado, sem segredo no código, sem comportamento inventado fora do PRD.
6. Se um critério de aceite estiver ambíguo ou faltar informação do cliente, pare e pergunte. Não invente regra de negócio.
7. Pare e peça aprovação humana antes de publicar em produção, alterar dados reais, ativar pagamentos ou executar qualquer ação externa.
## Critério de conclusão
O trabalho termina quando todos os critérios de aceite do PRD estiverem atendidos e demonstrados pelos testes, o build estiver limpo e o checklist de entrega estiver cumprido. Ao final, entregue um resumo do que foi construído, como rodar, como testar e o que ficou pendente.
Comece pela tarefa T1 do backlog, apresentando o plano dela antes de escrever qualquer código.