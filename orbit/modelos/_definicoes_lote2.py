# Modelos novos de 09/12/2026 (lote 2): gera os .json e confere cada .html com o exemplo.
# Uso: python orbit/modelos/_definicoes_lote2.py
import json

from _definicoes_novas import AQUI, FOTO_REAL, FUNDO, SEG, c, conferir

PROPOSTA = " Proposta de 09/12/2026, aguardando aprovação da Jessica."
MODELOS = {
    "ps-mito-verdade": {
        "nome": "Mito ou verdade",
        "descricao": "Desmente uma crença comum do dono: tarja MITO com a frase entre aspas e faixa na cor do segmento com a VERDADE (fundo branco, losangos nos cantos, logo no alto)." + PROPOSTA,
        "tema": "claro", "formato": "feed45", "paginas": 1, "tipo_peca": "estatico", "usa_foto": False, "foto_dica": "",
        "campos": [SEG,
                   c("mito", "Mito", 70, "A crença do dono, sem aspas (o modelo põe). Ex.: Se o caixa fecha, o estoque está certo."),
                   c("verdade", "Verdade", 120, "O que acontece de fato, só com dado da pesquisa; *trecho* em extrabold. Ex.: O caixa mostra o que entrou. Só o *inventário por lote* mostra o que sumiu."),
                   c("rotulo", "Rótulo da faixa", 12, "Vazio = VERDADE. Ex.: NA PRÁTICA", False),
                   c("pilula", "Pílula", 28, "Opcional. Ex.: Leia a legenda", False)],
        "exemplo": {"segmento": "farmacia", "mito": "Se o caixa fecha, o estoque está certo.",
                    "verdade": "O caixa mostra o que entrou. Só o *inventário por lote* mostra o que sumiu."},
    },
    "ps-numero": {
        "nome": "Número em destaque",
        "descricao": "Um dado do setor em número gigante, frase curta que explica e faixa opcional com a pergunta para o dono; fonte sempre no pé. Fundo forte (degradê) ou branco: alterne na grade." + PROPOSTA,
        "tema": "escuro", "formato": "feed45", "paginas": 1, "tipo_peca": "estatico", "usa_foto": False, "foto_dica": "",
        "campos": [SEG, FUNDO("forte (degradê) ou branco. Alterne entre as peças."),
                   c("numero", "Número", 8, "Só número com fonte. Ex.: 30%, R$ 2 mi, 1 em 4"),
                   c("texto", "O que o número diz", 80, "Peso fino com *trecho* em extrabold. Ex.: das perdas da farmácia vêm de produto *vencido na prateleira.*"),
                   c("complemento", "Faixa", 60, "Pergunta para o dono. Ex.: Você sabe quanto venceu *no último mês?*", False),
                   c("fonte", "Fonte", 60, "Quem publicou o dado, com o ano. Ex.: Pesquisa Abrafarma, 2026. Sem fonte, não use este modelo.")],
        "exemplo": {"segmento": "farmacia", "fundo": "forte", "numero": "+600",
                    "texto": "clientes confiam a *gestão do negócio* ao Prosystem.",
                    "complemento": "Há *mais de 16 anos* no mercado.", "fonte": "ProSystem Sistemas"}
    },
    "ps-checklist": {
        "nome": "Checklist",
        "descricao": "Lista curta para o dono conferir e salvar: título, 3 ou 4 itens com número em losango no degradê do segmento e pílula 'Salve para conferir depois' (fundo branco)." + PROPOSTA,
        "tema": "claro", "formato": "feed45", "paginas": 1, "tipo_peca": "estatico", "usa_foto": False, "foto_dica": "",
        "campos": [SEG,
                   c("titulo", "Título", 60, "Fino com *trecho* em extrabold. Ex.: Antes de fechar o mês, *confira:*"),
                   c("item1", "Item 1", 45, "Ação curta, com termo do setor. Ex.: Produtos com validade em *60 dias*"),
                   c("item2", "Item 2", 45, "Ex.: Itens da *curva A* sem estoque"),
                   c("item3", "Item 3", 45, "Ex.: Notas de entrada *sem lançar*"),
                   c("item4", "Item 4", 45, "Opcional. Ex.: Diferença entre *sistema e prateleira*", False),
                   c("pilula", "Pílula", 28, "Vazio = Salve para conferir depois", False)],
        "exemplo": {"segmento": "farmacia", "titulo": "Antes de fechar o mês, *confira:*",
                    "item1": "Produtos com validade em *60 dias*", "item2": "Itens da *curva A* sem estoque",
                    "item3": "Notas de entrada *sem lançar*", "item4": "Diferença entre *sistema e prateleira*"},
    },
    "ps-comparativo": {
        "nome": "Comparativo: sem e com controle",
        "descricao": "Duas metades: no alto a foto em preto e branco escurecida com a tarja SEM CONTROLE e a dor; embaixo o degradê do segmento com a tarja COM O PROSYSTEM e o ganho; pílula 'Fale com um especialista'." + PROPOSTA,
        "tema": "escuro", "formato": "feed45", "paginas": 1, "tipo_peca": "estatico", "usa_foto": True,
        "foto_dica": "A cena da dor (balcão cheio, prateleira bagunçada, conferência no papel); vai em preto e branco na metade de cima. " + FOTO_REAL,
        "campos": [SEG,
                   c("sem", "Sem controle", 70, "A dor, fina com *trecho* em extrabold. Ex.: Você descobre o vencido *quando o cliente reclama.*"),
                   c("com", "Com o Prosystem", 70, "Só função confirmada. Ex.: O sistema avisa o lote que vence *antes de virar perda.*"),
                   c("sem_rotulo", "Tarja de cima", 16, "Vazio = SEM CONTROLE", False),
                   c("com_rotulo", "Tarja de baixo", 16, "Vazio = COM O PROSYSTEM", False),
                   c("pilula", "Pílula", 28, "Vazio = Fale com um especialista", False)],
        "exemplo": {"segmento": "farmacia", "sem": "Você descobre o vencido *quando o cliente reclama.*",
                    "com": "O sistema avisa o lote que vence *antes de virar perda.*"},
    },
    "ps-capa-reels": {
        "nome": "Capa de reels",
        "descricao": "Capa do reels em 1080×1920: foto cheia, degradê do segmento subindo do pé, logo e título dentro do recorte central que aparece no perfil (4:5), selo opcional." + PROPOSTA,
        "tema": "escuro", "formato": "vertical", "paginas": 1, "tipo_peca": "capa_reels", "usa_foto": True,
        "foto_dica": "Quadro do próprio vídeo ou foto da cena principal, com a pessoa ou o objeto na metade de cima. " + FOTO_REAL,
        "campos": [SEG,
                   c("titulo", "Título", 50, "Provoca, fino com *trecho* em extrabold. Ex.: O pão que sobra *também custa.*"),
                   c("selo", "Selo", 22, "Opcional. Ex.: Em 30 segundos", False)],
        "exemplo": {"segmento": "padaria", "titulo": "O pão que sobra *também custa.*", "selo": "Em 30 segundos"},
    },
    "ps-story-dica": {
        "nome": "Story de dica",
        "descricao": "Story 1080×1920 com dica rápida e espaço livre para enquete ou caixinha de perguntas (1300 a 1580px): logo, selo, título, faixa e pílula opcional. Nada nos 250px do alto nem abaixo de 1580px." + PROPOSTA,
        "tema": "escuro", "formato": "vertical", "paginas": 1, "tipo_peca": "stories", "usa_foto": False, "foto_dica": "",
        "campos": [SEG, FUNDO("forte (degradê) ou branco."),
                   c("titulo", "Título", 60, "Fino com *trecho* em extrabold. Ex.: Pedido de compra *pela média de venda,* não pela oferta."),
                   c("apoio", "Faixa", 80, "Ex.: Oferta boa é a que gira. O resto vira dinheiro parado.", False),
                   c("selo", "Selo", 22, "Vazio = Dica rápida", False),
                   c("pilula", "Pílula", 28, "Opcional, acima da figurinha. Ex.: Responda na enquete ↓", False)],
        "exemplo": {"segmento": "farmacia", "fundo": "forte",
                    "titulo": "Pedido de compra *pela média de venda,* não pela oferta.",
                    "apoio": "Oferta boa é a que gira. O resto vira dinheiro parado.", "pilula": "Responda na enquete ↓"},
    },
}

if __name__ == "__main__":
    for eid, d in MODELOS.items():
        d = {"familia": "ProSystem", **d}
        (AQUI / f"{eid}.json").write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(eid, conferir(eid, d))
