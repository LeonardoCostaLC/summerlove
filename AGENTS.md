# AGENTS.md — Ecommerce Summer Love 027
## Contexto
Cliente: Rafaela Luiza.
Necessidade: A rafaela possui um shooroom de roupas e assessorios femininos, mais de 10 mil seguidores no instagram https://www.instagram.com/summerlove027/ está recebendo muitas encomendas e vendendo online pelo direct e pelo WhatsApp, para otimizar esta operacao ella deseja ter um ecommerce completo para vender para todo brasil.
Quem usa: A admin Rafaela
Stack: seguir a arquitetura aprovada abaixo; não trocar sem registrar a decisão.
## Regras de trabalho (vibe coding com disciplina)
- Plano antes do código: antes de cada tarefa, diga o que vai fazer e quais arquivos vai tocar.
- Uma tarefa por vez, na ordem do backlog. Mudanças pequenas e verificáveis.
- Não reescreva o que já funciona. Não mude o escopo sem registrar o motivo.
- Ao fim de cada tarefa: rode testes, lint e build; só então faça commit do checkpoint verificado.
- Nunca coloque segredos, senhas ou chaves no código. Use variáveis de ambiente.
- Pare e peça aprovação humana antes de: publicar em produção, mexer em dados reais, ativar pagamentos ou executar qualquer ação externa.
- Se um critério de aceite estiver ambíguo, pergunte em vez de inventar comportamento.
## Arquitetura aprovada (resumo)
Loja em React e Vite publicada como site estático na Hostinger, com Supabase para dados, login, imagens, permissões e funções seguras de checkout. Preço, frete e estoque serão validados no servidor, e o pagamento ocorrerá em página externa do provedor.
## Verificação e entrega (resumo)
Plano enxusto para verificar, publicar e reverter a loja com segurança, usando React, Vite, TypeScript, Supabase, GitHub e Hostinger. A venda em produção permanece bloqueada até fechar as decisões e controles apontados na revisão independente.
## Fonte da verdade
O PRD e os critérios de aceite mandam. Se o código divergir da especificação, a especificação vence até ser alterada e aprovada.