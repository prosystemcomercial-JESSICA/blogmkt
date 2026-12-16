# Editorial até 31/01: 38 carrosséis e 11 estáticos na fila Para aprovar (16/12/2026)

## Pedido
A Jessica pediu para produzir o que faltava no editorial (estáticos e carrosséis). Os temas deviam sair da base de
conhecimento, com ganchos fortes, ligados a problemas do dia a dia de farmácia ou padaria.

O que faltava até 31/01 (de `instagram/grade-ramos.json`):
- **carrossel:** farmácia 15, padaria 16, domingo 7;
- **estático:** farmácia 5, padaria 6.

## Fonte dos temas
`docs/conteudo-prosystem/mapa-funcoes.csv` (dor, gancho, solução e cuidado de cada função). Os cuidados foram respeitados:
- **Funções que precisam de confirmação ficaram de fora:** ContEstoque, apps de delivery, Avant, Proffer, cotação,
  canetas no SNGPC e scanner do Farmácia Popular.
- **Funções validadas só para farmácia** (biometria e sugestão de compras) não entraram nas peças de padaria.
- **Encomendas** não foram tratadas como pedido de bolo.
- **Painel e WhatsApp:** a legenda diz que são "planos Plus".
- **Precificação, DRE e fiscal:** a legenda manda confirmar com o contador.
- **Ponto:** não promete validade trabalhista.

## Peças (fila `instagram/para-aprovar-editorial-jan.json`, 49 itens)
- **Modelos alternados:**
  - carrossel V2, V3 e V4;
  - estáticos em mito ou verdade, checklist, comparativo, foto-painel, foto-cartão e prova social.
- **Fotos:** busca no Orbit, só farmácia moderna, sem botica, sem tablet ou celular, sem texto estrangeiro e sem marca.
- **Domingo:** cor azul e texto "sua loja", nunca farmácia e padaria juntas.
- **Depoimento de domingo (03/01):** usa trechos reais da avaliação do Google de **Paulo Siqueira** (`banco imagens/depoimentos-google/transcricao.md`).
- **Legendas:** de 600 a 1200 caracteres, com a palavra-chave no início, menção a 2027, a chamada da bio e 5 hashtags.
- **Datas:** cada peça foi para a vaga vazia do ramo certo (carrossel às 18h, estático às 12h30).

Temas, por ramo:
- **Farmácia, carrossel:** encomendas, produtos sem giro, painel 2026, curva ABC, avisos no WhatsApp, recebimento com
  conferência, auditoria, combos, fluxo de caixa, sugestão de compras, biometria, entregas, perda de vendas,
  reposição na manipulação e ponto.
- **Padaria, carrossel:** fechamento de caixa, perda de vendas, revenda sem giro, recebimento, curva ABC, auditoria,
  combos, tabloide, fluxo de caixa, WhatsApp, cartão fidelidade, Fidelimax, arquivos do contador, notas no CNPJ,
  entregas e ponto.
- **Domingo:** suporte no domingo, 3 conferências de fim de ano, depoimento do Paulo, precificação, troca de sistema,
  login individual e fechamento de janeiro.
- **Estáticos de farmácia:** mito do desconto, checklist do pedido, comparativo do pré-vencido, entrega sem baixa e
  histórico da atenção farmacêutica.
- **Estáticos de padaria:** mito do lucro, checklist do caixa, comparativo do combo, senha do gerente, estoque parado
  e prova social do suporte.

## Verificado
- Todos os campos estão dentro dos limites do guia, sem travessão e com no máximo 5 hashtags (checagem por script).
- As 49 artes foram conferidas visualmente: quebra de linha, corte e foto.
- **9 carrosséis refeitos:** usavam foto com texto em inglês (cupom "GRAND TOTAL", lousa "MUST TRY", letreiros) ou marca
  de terceiros (caixas "LUNE"). As versões novas estão limpas, e os 9 rascunhos antigos foram marcados como
  **rejeitados** no Orbit.
- Só 1 aviso do Orbit, no estático de suporte da padaria ("+600 clientes"). É falso positivo: o número é o confirmado.

## Pendente (Jessica decide)
- **Aprovar ou reprovar** as 49 peças na fila Para aprovar do Orbit. Ao aprovar, `importar-orbit.py --trazer-aprovados`
  põe cada uma na agenda.
- **Depoimento do Paulo Siqueira:** confirmar se o nome pode ser usado. Os depoimentos anteriores (Krisley, Samuel,
  Rodrigo e Tatiana) seguiram o mesmo critério.
- **Modelos ainda em proposta:** mito ou verdade, checklist e comparativo ainda aguardavam aprovação dela. Se ela não
  quiser esses modelos, as 6 peças feitas neles precisam ser refeitas.
- **Reels:** ficaram fora deste lote, que era de estáticos e carrosséis. Faltam farmácia 8, padaria 8 e domingo 4.
