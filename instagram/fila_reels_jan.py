# Monta instagram/para-aprovar-reels-jan.json (20 Reels de 29 a 48, editorial de janeiro de 2027) e copia vídeo e capa para instagram/midia.
import json, pathlib, shutil, subprocess
AQUI = pathlib.Path(__file__).parent; BASE = AQUI.parent / "outputs/criativos/reels/12-estilos"
TAG = {"Farmácia": "#farmacia #gestaodefarmacia #sistemaparafarmacia #prosystem #farmacia2027",
       "Padaria": "#padaria #gestaodepadaria #sistemaparapadaria #prosystem #padaria2027",
       "": "#varejo #gestaodeloja #sistemadegestao #prosystem #varejo2027"}
AREA = {"farmacia": "Farmácia", "padaria": "Padaria", "geral": ""}
ESTILO = {"cascata": "Cascata 3D", "conta": "Conta na Tela", "linha": "Linha do Tempo Viva", "cidade": "Cidade em Miniatura"}
# pasta, ramo, slug, data, título, legenda (sem CTA e tags), primeiro comentário, alt
R = [
("29-cascata-26-funcoes", "geral", "26-funcoes", "2027-01-03", "Reels: 26 funções num sistema só",
 "Caixa num programa, estoque em outro, contas numa planilha. Cada janela aberta é tempo perdido no balcão.\n\nNo ProSystem fica tudo no mesmo lugar: caixa, estoque, compras, financeiro, entregas e notas fiscais. São 26 funções num sistema só, para farmácia e padaria.\n\nE o suporte atende das 7h às 22h. Para começar 2027 com menos janelas abertas, conheça o sistema completo.",
 "Quantos programas a sua loja abre por dia até fechar o caixa?",
 "Vídeo animado em 3D: janelas de programas caem em cascata, cartões de vidro com as funções do ProSystem giram até o logo, um cartão com o número 26 e a tela real do painel de vendas inclinada."),
("30-conta-desconto-farmacia", "farmacia", "conta-desconto", "2027-01-18", "Reels: a conta do desconto na farmácia",
 "Desconto na farmácia: 10% parece pouco. Na conta, não é. Um produto que custa R$ 35 e sai por R$ 50 deixa R$ 15. Com 10% de desconto, sobram R$ 10. Com 20%, R$ 5. Com 30%, nada.\n\nNo ProSystem, a análise de descontos mostra o desconto médio de cada subgrupo e projeta a rentabilidade antes de você decidir a próxima promoção.\n\nEm 2027, desconto bom é desconto que cabe na margem.",
 "Quanto de desconto a sua farmácia deu este mês? Você sabe quanto sobrou?",
 "Vídeo animado: uma tabela de desconto ganha linhas de 0% a 30%, o valor que sobra recalcula contando até zerar em laranja, uma etiqueta de porcentagem balança no canto e, no fim, a tela real da análise de descontos do ProSystem."),
("31-conta-markup-padaria", "padaria", "conta-markup", "2027-01-12", "Reels: markup não é margem",
 "Markup e margem na padaria: somar 30% no custo não dá 30% de lucro. O bolo que custa R$ 10 e sai por R$ 13 deixa R$ 3, que são 23% do preço. Para sobrar 30% de verdade, ele precisa sair por R$ 14,29.\n\nMarkup é o que você soma no custo. Margem é o que sobra do preço. No ProSystem, a precificação mostra a fórmula do preço e já inclui o custo de operar a loja.\n\nRevise os preços para 2027 pela margem.",
 "O preço da sua padaria foi feito pelo markup ou pela margem?",
 "Vídeo animado: a conta de um bolo se monta na tela, custo de R$ 10, mais 30% dá R$ 13, a margem real de 23% aparece em laranja, o preço certo de R$ 14,29 e, no fim, as telas reais de precificação do ProSystem."),
("32-linha-reforma-nota", "geral", "linha-reforma-nota", "2027-01-17", "Reels: a nota fiscal até 2033",
 "Reforma tributária: a nota fiscal da sua loja muda quatro vezes até 2033. Em 2026, IBS e CBS aparecem em teste. Em 2027, a CBS entra de vez e PIS e Cofins acabam. De 2029 a 2032, ICMS e ISS diminuem e o IBS cresce. Em 2033, sobram só IBS e CBS.\n\nO ProSystem já está preparado para o IBS e a CBS. Confira o cadastro dos produtos com o seu contador.",
 "O cadastro da sua loja já está pronto para a CBS em 2027?",
 "Vídeo animado: foto de prateleiras com degradê escuro e título palavra a palavra; a câmera atravessa para uma cena clara, onde uma nota fiscal ganha linhas de IBS e CBS enquanto uma régua de anos avança de 2026 a 2033."),
("33-linha-farmacia-mercado", "farmacia", "linha-farmacia-mercado", "2027-01-19", "Reels: farmácia dentro do mercado",
 "Farmácia no supermercado: a Lei 15.357, de março de 2026, liberou farmácia dentro do mercado, com espaço próprio, farmacêutico o tempo todo e controlado entregue só depois de pago. Em julho, uma grande rede abriu a primeira.\n\nEm 2027, a farmácia do bairro ganha conhecendo o cliente. No ProSystem, o balcão vê quando o remédio de uso contínuo do cliente está para acabar.",
 "A sua farmácia lembra do cliente antes do mercado?",
 "Vídeo animado: foto de corredor com degradê escuro, a câmera entra numa cena clara e uma ficha de cliente ganha linhas enquanto a régua de datas avança de março de 2026 a 2027; no fim, as telas reais de uso contínuo do ProSystem."),
("34-cascata-dia-farmacia", "farmacia", "cascata-dia-farmacia", "2027-01-20", "Reels: sete tarefas num sistema só",
 "O dia da farmácia tem Farmácia Popular, entrega, conferência de nota, lote e validade, uso contínuo, sangria e fechamento de caixa. Quando cada tarefa mora num lugar, o balcão para.\n\nNo ProSystem, são sete tarefas num sistema só. E o suporte atende das 7h às 22h, pelo WhatsApp. Para 2027, troque o papel pela tela.",
 "Quantas dessas sete tarefas a sua farmácia ainda faz no papel?",
 "Vídeo animado em 3D: cartões de vidro com miniaturas das telas reais do ProSystem caem em cascata, giram até o logo, um cartão com o número 7 e a tela de fechamento de caixa inclinada."),
("35-cidade-entregas-farmacia", "farmacia", "cidade-entregas", "2027-01-22", "Reels: o troco das entregas",
 "Entrega na farmácia: sexta à noite, o motoboy volta e ninguém sabe de quem é o troco. Nove entregas e um caderno não fecham a conta.\n\nNo ProSystem, a venda sai com o entregador e o troco para levar. Na volta, você baixa cartão e dinheiro de cada entrega. E o caixa só fecha quando não sobra entrega pendente.\n\nPara 2027, entrega com conta fechada.",
 "Quem acerta o troco das entregas na sua farmácia?",
 "Vídeo animado em 3D numa cidade de brinquedo à noite: a moto chega com a câmera atrás, o motoboy entra na farmácia e as moedas do troco caem no balcão; aparecem 9 sacolas e um caderno rabiscado; no notebook, a tela real de entregas do ProSystem; as sacolas voam para a mochila do motoboy com o troco na mão; na volta, os comprovantes na mesa ficam azuis com cartão e dinheiro, um cadeado trava o caixa e o último comprovante fica vermelho: entrega pendente."),
("36-cidade-curva-abc-padaria", "padaria", "cidade-curva-abc", "2027-01-14", "Reels: a curva ABC da padaria",
 "Curva ABC na padaria: sobrava bolo e faltava pão francês. O problema não era vender pouco, era não saber o que paga as contas.\n\nNo ProSystem, a curva ABC separa o que mais vende em valor. A curva A traz 80% do faturamento. E o estoque mínimo e máximo é recalculado pela curva de cada produto.\n\nComece 2027 sabendo qual produto não pode faltar.",
 "Qual é o produto curva A da sua padaria?",
 "Vídeo animado em 3D: uma cidade de brinquedo com a padaria do bairro cheia de clientes, a loja abre por dentro e o notebook mostra a tela real da curva ABC do ProSystem, com abas no topo e contador de itens."),
("37-cidade-contas-padaria", "padaria", "cidade-contas", "2027-01-16", "Reels: as contas no WhatsApp",
 "Contas a pagar na padaria: conta de luz vencida de novo, e com juros, porque o boleto estava na gaveta.\n\nNo ProSystem, as contas a pagar chegam no seu WhatsApp: hoje, amanhã, os próximos cinco dias e o que está em atraso. E você escolhe o que recebe: vendas, caixa e contas, todo dia.\n\nEm 2027, nenhum boleto esquecido.",
 "Quando foi a última conta que a sua padaria pagou com juros?",
 "Vídeo animado em 3D: a padaria do bairro numa cidade de brinquedo, a loja abre por dentro e o notebook mostra a mensagem real de contas a pagar do ProSystem e a tela de escolha dos avisos."),
("38-cidade-venda-perdida-farmacia", "farmacia", "cidade-venda-perdida", "2027-01-25", "Reels: a venda perdida no balcão",
 "Venda perdida na farmácia: o cliente pediu, não tinha, e foi embora. Ninguém anotou, então ninguém comprou.\n\nNo ProSystem, o balconista registra a venda perdida e o motivo: falta do produto, consulta de preço, oferta da concorrência. E o painel mostra quantas vendas você perdeu e por quê.\n\nEm 2027, cada pedido sem estoque vira informação de compra.",
 "Quantas vendas a sua farmácia perdeu esta semana?",
 "Vídeo animado em 3D: a farmácia do bairro numa cidade de brinquedo, a loja abre por dentro e o notebook mostra as telas reais de perda de vendas do ProSystem: a lista, o motivo e o painel com o total de perdas."),
("39-cidade-desconto-padaria", "padaria", "cidade-desconto", "2027-01-21", "Reels: o desconto que ninguém viu",
 "Desconto na padaria: 40% de desconto, e você nem estava lá. Sem login por operador, ninguém sabe quem deu.\n\nNo ProSystem, cada operador entra no caixa com o seu login. Quando alguém dá desconto, o aviso chega no seu WhatsApp, com o usuário, o horário e o produto.\n\nEm 2027, desconto com nome e hora.",
 "Quem deu o último desconto na sua padaria?",
 "Vídeo animado em 3D: a padaria do bairro numa cidade de brinquedo, contador de desconto subindo até 40%, e o notebook com a mensagem real de aviso de desconto do ProSystem."),
("40-cidade-folga-dono", "geral", "cidade-folga-dono", "2027-01-24", "Reels: o domingo de folga do dono",
 "Tem dono de loja que só fecha o caixa se estiver lá. E o domingo de folga nunca chega.\n\nNo ProSystem, o fechamento de caixa chega no seu WhatsApp: venda bruta, descontos, sangrias e cada forma de pagamento. E no painel você vê as vendas do dia, de onde estiver.\n\nQue 2027 tenha mais domingos.",
 "Qual vai ser o seu próximo domingo de folga?",
 "Vídeo animado em 3D: uma loja numa cidade de brinquedo, a loja abre por dentro e o notebook mostra a mensagem real de fechamento de caixa do ProSystem e o painel de vendas."),
("41-cidade-sangria-farmacia", "farmacia", "cidade-sangria", "2027-01-27", "Reels: a sangria programada",
 "Sangria na farmácia: sexta, dez da noite, dois mil reais na gaveta do caixa. Quanto mais dinheiro parado no caixa, maior o risco.\n\nNo ProSystem, você define dois valores para a gaveta. No primeiro, o caixa avisa que é hora da sangria. No segundo, bloqueia a baixa de vendas até a sangria sair.\n\nEm 2027, gaveta leve no fim do dia.",
 "Quanto dinheiro dorme na gaveta da sua farmácia?",
 "Vídeo animado em 3D: a farmácia do bairro numa cidade de brinquedo, contador de dinheiro na gaveta subindo, e o notebook com as telas reais de sangria do ProSystem: registro, aviso e caixa bloqueado."),
("42-cidade-fechamento-padaria", "padaria", "cidade-fechamento", "2027-01-23", "Reels: o caixa que não bate",
 "Fechamento de caixa na padaria: fechou com R$ 50 a menos e ninguém sabia se foi troco, sangria ou erro de digitação.\n\nNo ProSystem, o fechamento mostra o fundo, as vendas e as sangrias, com dinheiro, cartão, convênio e PIX cada um separado. E você compara o que foi informado com o que o sistema vendeu.\n\nEm 2027, caixa que bate todo dia.",
 "O caixa da sua padaria bate todo dia?",
 "Vídeo animado em 3D: a padaria do bairro numa cidade de brinquedo, contador com a diferença no caixa, e o notebook com a tela real de conferência do fechamento de caixa do ProSystem."),
("43-cidade-sem-giro-farmacia", "farmacia", "cidade-sem-giro", "2027-01-29", "Reels: o remédio parado na prateleira",
 "Produto sem giro na farmácia: tem item que não vende há seis meses. É dinheiro parado, perto de vencer.\n\nNo ProSystem, você lista os produtos pelos dias sem venda, por grupo, e a lista sai pronta. E o painel mostra o estoque excedente e a ruptura.\n\nEm 2027, compre o que gira.",
 "Quanto dinheiro está parado na prateleira da sua farmácia?",
 "Vídeo animado em 3D: a farmácia do bairro numa cidade de brinquedo, contador de dias sem venda, e o notebook com a tela real de produtos sem giro e o painel de estoque do ProSystem."),
("44-cidade-delivery-padaria", "padaria", "cidade-delivery", "2027-01-26", "Reels: a entrega do pão da tarde",
 "Entrega na padaria: quanto tempo o seu cliente espera pelo pão da tarde? Se ninguém mede, ninguém melhora.\n\nNo ProSystem, cada pedido sai com o entregador e o troco. Na volta, você baixa o pagamento de cada entrega. E o painel mostra o tempo médio de entrega e o ticket médio.\n\nEm 2027, entrega no tempo certo.",
 "Quanto tempo leva a entrega da sua padaria?",
 "Vídeo animado em 3D: a padaria do bairro numa cidade de brinquedo com a moto de entrega na porta, e o notebook com as telas reais de entregas e o painel de delivery do ProSystem."),
("45-cidade-ticket-medio", "geral", "cidade-ticket-medio", "2027-01-31", "Reels: o ticket médio",
 "Mais gente entrou na loja, e o faturamento não subiu. O motivo estava num número: o ticket médio.\n\nNo ProSystem, o painel mostra o total de atendimentos, o ticket médio da venda e o ticket médio do lucro, com a evolução das vendas mês a mês.\n\nEm 2027, acompanhe o ticket médio toda semana.",
 "Você sabe o ticket médio da sua loja?",
 "Vídeo animado em 3D: uma loja numa cidade de brinquedo cheia de clientes, contador de clientes por dia, e o notebook com o painel real de indicadores do ProSystem: atendimentos, ticket médio e evolução de vendas."),
("46-cidade-vencimento-farmacia", "farmacia", "cidade-vencimento", "2027-02-01", "Reels: o remédio que venceu na prateleira",
 "Validade na farmácia: o remédio venceu na prateleira e ninguém viu. Conferir no olho, quando dá tempo, deixa passar.\n\nNo ProSystem, o aviso de produtos a vencer chega no seu WhatsApp, com a antecedência que você escolhe, 30 dias antes, por exemplo. E você recebe também compras, inventário e alterações de produtos. Avisos no WhatsApp: planos Plus.\n\nEm 2027, nenhum produto vence sem aviso.",
 "Quantos produtos vencem na sua farmácia este mês?",
 "Vídeo animado em 3D: a farmácia do bairro numa cidade de brinquedo, e o notebook com a tela real de escolha dos avisos no WhatsApp do ProSystem, com produtos a vencer e 30 dias de antecedência."),
("47-cidade-ruptura-padaria", "padaria", "cidade-ruptura", "2027-01-28", "Reels: acabou o leite",
 "Ruptura na padaria: sete da manhã e acabou o leite. O cliente que veio pelo pão foi comprar o leite em outro lugar.\n\nNo ProSystem, o painel de estoque mostra a ruptura e também o estoque excedente, o que foi comprado demais. Com isso, a próxima compra sai na medida.\n\nEm 2027, nada falta no café da manhã.",
 "O que faltou na sua padaria esta semana?",
 "Vídeo animado em 3D: a padaria do bairro numa cidade de brinquedo cheia de clientes, e o notebook com o painel real de estoque do ProSystem, com ruptura e estoque excedente."),
("48-cidade-relatorios-padaria", "padaria", "cidade-relatorios", "2027-01-30", "Reels: os relatórios no WhatsApp",
 "Você ainda liga para a padaria para saber quanto vendeu? Muito dono passa o dia ao telefone.\n\nNo ProSystem, você escolhe os relatórios que chegam no WhatsApp: resumo de vendas, vendas por grupo e fechamento de caixa, todo dia ou a cada fechamento.\n\nEm 2027, menos ligação e mais tempo.",
 "Qual relatório você quer receber da sua padaria amanhã?",
 "Vídeo animado em 3D: a padaria do bairro numa cidade de brinquedo, contador de ligações por dia, e o notebook com a tela real de escolha dos relatórios no WhatsApp do ProSystem."),
]
PLUS = {'37-': 'Avisos no WhatsApp: planos Plus.', '39-': 'Avisos no WhatsApp: planos Plus.', '40-': 'WhatsApp e painel: planos Plus.', '43-': 'Painel de indicadores: planos Plus.', '44-': 'Painel de indicadores: planos Plus.', '45-': 'Painel de indicadores: planos Plus.', '47-': 'Painel de indicadores: planos Plus.', '48-': 'Avisos no WhatsApp: planos Plus.'}
fila = []
# descrição (alt) dos Cidade em Miniatura refeitos com ação presa à fala (regra 4.1, 16/12/2026)
ALT = {
 "38": "Vídeo animado em 3D numa farmácia de brinquedo: o cliente pede um remédio, a atendente vira para a prateleira e o lugar vazio fica vermelho; ele vai embora e uma nota sai pela porta; mais clientes, mais notas indo embora e o contador de vendas perdidas sobe; no notebook, a tela real do ProSystem registra a venda perdida; cada registro voa para a pilha do seu motivo (falta, preço, concorrência) e as pilhas viram barras do painel.",
 "41": "Vídeo animado em 3D numa farmácia de brinquedo à noite: os clientes pagam e a gaveta do caixa enche de notas; uma régua ao lado do caixa sobe com duas marcas, a de aviso e a de bloqueio; na primeira toca o aviso e aparece a tela real do ProSystem; na segunda a régua fica vermelha e um cadeado trava o caixa; na sangria as pilhas de notas voam para o cofre e o cadeado some.",
 "43": "Vídeo animado em 3D numa farmácia de brinquedo: as caixas vizinhas saem da prateleira e uma fica parada juntando poeira, com o contador em 180 dias sem venda; notas de dinheiro empilham em cima dela e a faixa fica vermelha, perto de vencer; no notebook, a tela real do ProSystem de dias sem giro; as caixas paradas ganham etiqueta, viram linhas que voam para o notebook e a lista sai pronta; no painel, uma pilha de excedente cresce e um buraco vermelho marca a ruptura.",
 "44": "Vídeo animado em 3D numa cidade de brinquedo: o cliente espera na porta de casa com o relógio girando e os minutos subindo; na padaria as sacolas esperam e a atendente encolhe os ombros; no notebook, a tela real de entregas do ProSystem; as sacolas voam para a mochila do entregador e o troco vai para a mão dele; a moto volta, os comprovantes caem na mesa e ficam laranja no pagamento; no painel, um cronômetro marca o tempo médio e um cupom com moedas o ticket médio.",
 "46": "Vídeo animado em 3D numa farmácia de brinquedo: uma caixa vence na prateleira, ganha a etiqueta VENCIDO e o cliente passa sem ver; a atendente confere a validade com uma lupa até a fila chegar; no ProSystem, avisos saem das caixas e voam para o notebook, com a tela real do aviso no WhatsApp; um calendário marca 30 dias e as caixas a vencer ficam ciano a tempo; depois chegam os avisos de compras, inventário e alterações.",
 "47": "Vídeo animado em 3D numa cidade de brinquedo ao amanhecer: a última caixa de leite sai da geladeira da padaria e o vazio fica vermelho; o próximo cliente leva só o pão e atravessa a rua até o mercado, com a câmera atrás dele; no notebook, a tela real do painel de estoque do ProSystem; no canto, a pilha do que foi comprado demais cresce; a próxima compra enche a geladeira na medida e o excedente baixa.",
 "48": "Vídeo animado em 3D numa cidade de brinquedo: o dono, na calçada com o fone no ouvido, liga para a padaria e o telefone do balcão pula a cada toque; a tarde vira noite e o contador de ligações sobe; no notebook, a tela real do ProSystem onde ele marca os relatórios do WhatsApp; os relatórios voam da padaria até a mão dele, um a cada palavra (resumo, vendas por grupo, fechamento); no fim a gaveta fecha e o relatório do fechamento sai sozinho.",
}
for pasta, ramo, slug, data, tit, leg, com, alt in R:
    alt = ALT.get(pasta[:2], alt)
    p = BASE / pasta; v = p / "video.mp4"
    nome = f"reels-{ramo}-{slug}"; mid = AQUI / "midia"
    area = AREA[ramo]; estilo = ESTILO[pasta.split("-")[1]]
    if v.exists():
        shutil.copy2(v, mid / f"{nome}.mp4")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "3.2", "-i", str(v), "-frames:v", "1", "-q:v", "3", str(mid / f"{nome}.jpg")], check=True)
    else:
        print("FALTA vídeo:", pasta)
    fila.append({"origem_id": nome, "tipo": "reels", "titulo": tit, "data": data, "hora": "19:30",
                 "legenda": f"{leg}{(chr(10) * 2 + PLUS[pasta[:3]]) if pasta[:3] in PLUS else ''}\n\nFale com um especialista pelo link da bio.\n\n{TAG[area]}",
                 "primeiro_comentario": com, "alt": alt, "video": f"instagram/midia/{nome}.mp4", "capa": f"instagram/midia/{nome}.jpg",
                 "area": area, "de": f"blogmkt: outputs/criativos/reels/12-estilos/{pasta} (estilo {estilo})"})
assert len(fila) == 20 and len({x["origem_id"] for x in fila}) == 20
assert not any("24 horas" in x["legenda"] or "24h" in x["legenda"] for x in fila)
(AQUI / "para-aprovar-reels-jan.json").write_text(json.dumps(fila, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(len(fila), "na fila")
