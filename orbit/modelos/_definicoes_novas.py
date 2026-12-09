# Gera os .json dos modelos novos de 09/12/2026 e confere se cada .html monta com o exemplo (Jinja).
# Uso: python orbit/modelos/_definicoes_novas.py
import json, re, sys
from pathlib import Path

AQUI = Path(__file__).parent
SEG = {"nome": "segmento", "rotulo": "Segmento", "limite": 8, "obrigatorio": True,
       "dica": "Escreva só farmacia ou padaria. Padaria fica laranja (sem azul); farmácia fica azul. Nunca os dois na mesma peça."}
FUNDO = lambda d: {"nome": "fundo", "rotulo": "Fundo", "limite": 6, "obrigatorio": False, "dica": d}
FOTO_REAL = ("Foto real, sem cara de IA, sem texto em inglês, sem celular nem tablet, sem marca de remédio. "
             "Pessoas com aparência brasileira, em ação.")
DEPO_REGRA = ("Trecho REAL de avaliação do Google, até 20 palavras, sem mudar o sentido (só correção de português). "
              "Cliente com uso autorizado. *trecho* em extrabold.")


def c(nome, rotulo, limite, dica, obrig=True):
    return {"nome": nome, "rotulo": rotulo, "limite": limite, "dica": dica, "obrigatorio": obrig}


MODELOS = {
    "ps-depoimento-google": {
        "nome": "Depoimento do Google",
        "descricao": "Prova social: trecho real de avaliação do Google em cartão, nome do cliente e selo com 5 estrelas brancas 'Avaliação no Google' (caderno de marca, depoimentos v2 de 30/10/2026). Alterne fundo forte e branco para a grade não repetir.",
        "tema": "escuro", "formato": "feed45", "paginas": 1, "tipo_peca": "estatico", "usa_foto": False, "foto_dica": "",
        "campos": [SEG, FUNDO("forte (degradê com cartão branco) ou branco (fundo branco com cartão na cor). Alterne entre as peças."),
                   c("fala", "Trecho da avaliação", 130, DEPO_REGRA + " Ex.: Trabalho com eles há *13 anos* e não pretendo mudar."),
                   c("nome", "Nome", 40, "Nome como está na avaliação."),
                   c("sobre", "Quem é", 40, "Ex.: Dona de duas farmácias. Vazio = Cliente ProSystem.", False)],
        "exemplo": {"segmento": "farmacia", "fundo": "forte", "fala": "Trabalho com eles há *13 anos* e não pretendo mudar.",
                    "nome": "Rodrigo Amancio", "sobre": "Cliente ProSystem"},
    },
    "ps-prova-social": {
        "nome": "Prova social",
        "descricao": "Frase grande com faixa de apoio e pílula 'Fale com um especialista' (caderno de marca, prova social de 30/10/2026). Com nome preenchido, a faixa vira trecho de avaliação do Google com estrelas brancas.",
        "tema": "escuro", "formato": "feed45", "paginas": 1, "tipo_peca": "estatico", "usa_foto": False, "foto_dica": "",
        "campos": [SEG, FUNDO("forte (degradê) ou branco."),
                   c("titulo", "Título", 70, "Fino com *trecho* em extrabold. Só prova confirmada (+600 clientes, +16 anos, suporte das 7h às 22h). Ex.: Tem cliente com a gente há *quase 15 anos.*"),
                   c("apoio", "Faixa", 110, "Ex.: *+600 clientes* e *+16 anos* de experiência. Com nome: trecho real da avaliação, sem aspas."),
                   c("nome", "Nome (avaliação)", 40, "Só se a faixa for trecho de avaliação do Google.", False),
                   c("pilula", "Pílula", 28, "Vazio = Fale com um especialista.", False)],
        "exemplo": {"segmento": "farmacia", "fundo": "forte", "titulo": "Tem cliente com a gente há *quase 15 anos.*",
                    "apoio": "*+600 clientes* e *+16 anos* de experiência"},
    },
    "ps-carrossel-depoimento": {
        "nome": "Carrossel de depoimento do Google",
        "descricao": "Antes e depois de um cliente real, contado pela avaliação dele no Google, no desenho do V3 (caderno de marca, carrossel da Tatiana v3). Capa provocativa; Antes; Hoje; Suporte; citação com nome e estrelas; chamada com provas. Não misture com V2 nem V4 na mesma produção.",
        "tema": "escuro", "formato": "feed45", "paginas": 6, "tipo_peca": "carrossel", "usa_foto": True,
        "foto_dica": "Uma foto por página (capa = 1, miolo = 2 a 6). " + FOTO_REAL + " Farmácia: balcão, prateleira, conferência. Padaria: massa, forno, fornada. Nunca repetir tela de sistema.",
        "campos": [SEG,
                   c("capa_titulo", "Capa: título", 55, "Provoca. Ex.: Seu sistema dá mais *problema* do que solução?"),
                   c("antes_titulo", "Página 2 (Antes): citação", 70, "Trecho real da avaliação, sem aspas (o modelo põe). Ex.: Um sistema que nos gerava *muitos problemas.*"),
                   c("antes_apoio", "Página 2: apoio", 100, "Ex.: Dificuldades no controle das mercadorias, problemas com lançamentos de notas."),
                   c("hoje_titulo", "Página 3 (Hoje): citação", 80, "Trecho real. Ex.: Mais *organização, praticidade e segurança* para nossa rotina."),
                   c("hoje_apoio", "Página 3: faixa", 90, "Ex.: A Prosystem vem nos auxiliando de forma *extremamente eficiente.*"),
                   c("suporte_titulo", "Página 4 (Suporte): citação", 70, "Trecho real. Ex.: Dispostos a ajudar com *atenção, paciência e agilidade.*"),
                   c("suporte_apoio", "Página 4: apoio", 100, "Ex.: Humanizado, com especialistas técnicos, das 7h às 22h, inclusive sábado e domingo."),
                   c("citacao", "Página 5: citação final", 100, "Trecho real. Ex.: Só tenho a *agradecer* por todo o suporte e comprometimento oferecidos pela equipe."),
                   c("nome", "Página 5: nome", 40, "Nome como está na avaliação, uso autorizado."),
                   c("empresa", "Página 5: empresa", 40, "Ex.: Farmácia Pharmavida", False),
                   c("chamada_titulo", "Página 6: pergunta", 45, "Ex.: Quer esse suporte na *sua farmácia?*"),
                   c("antes_rotulo", "Rótulo da página 2", 10, "Vazio = Antes", False),
                   c("hoje_rotulo", "Rótulo da página 3", 10, "Vazio = Hoje", False),
                   c("suporte_rotulo", "Rótulo da página 4", 10, "Vazio = Suporte", False)],
        "exemplo": {"segmento": "farmacia", "capa_titulo": "Seu sistema dá mais *problema* do que solução?",
                    "antes_titulo": "Um sistema que nos gerava *muitos problemas.*",
                    "antes_apoio": "Dificuldades no controle das mercadorias, problemas com lançamentos de notas.",
                    "hoje_titulo": "Mais *organização, praticidade e segurança* para nossa rotina.",
                    "hoje_apoio": "A Prosystem vem nos auxiliando de forma *extremamente eficiente.*",
                    "suporte_titulo": "Dispostos a ajudar com *atenção, paciência e agilidade.*",
                    "suporte_apoio": "Humanizado, com especialistas técnicos, das 7h às 22h, inclusive sábado e domingo.",
                    "citacao": "Só tenho a *agradecer* por todo o suporte e comprometimento oferecidos pela equipe.",
                    "nome": "Tatiana Souza", "empresa": "Farmácia Pharmavida",
                    "chamada_titulo": "Quer esse suporte na *sua farmácia?*"},
    },
    "ps-carrossel-v4": {
        "nome": "Carrossel V4: instrução",
        "descricao": "Especialista ensinando o dono a corrigir um erro comum (caderno de marca, proposta de 04/11/2026, ainda aguardando aprovação). Capa com tarja do público; cena com 3 desculpas e 'Eu pararia aqui.'; 3 passos práticos; solução com provas. Foto cheia escurecida em todas. Não misture com V2 nem V3.",
        "tema": "escuro", "formato": "feed45", "paginas": 6, "tipo_peca": "carrossel", "usa_foto": True,
        "foto_dica": "Uma foto por página (capa = 1, miolo = 2 a 6); o texto fica na metade de baixo, escurecida. " + FOTO_REAL,
        "campos": [SEG,
                   c("capa_publico", "Capa: tarja do público", 22, "Ex.: Dono de farmácia..."),
                   c("capa_titulo", "Capa: título", 70, "Fino com o *final* destacado. Ex.: Antes do próximo pedido, *olhe para essa prateleira.*"),
                   c("cena_texto", "Página 2: cena", 90, "Ex.: Você tem estoque para semanas, mas continua comprando toda semana porque:"),
                   c("desculpa1", "Página 2: desculpa 1", 26, "Sem aspas. Ex.: o representante deu prazo"),
                   c("desculpa2", "Página 2: desculpa 2", 26, "Ex.: estava em oferta"),
                   c("desculpa3", "Página 2: desculpa 3", 26, "Ex.: vai que falta"),
                   c("passo1_titulo", "Passo 1: título", 60, "Ex.: Liste o que está *parado há 60 dias.*"),
                   c("passo1_apoio", "Passo 1: faixa", 80, "Ex.: Produto sem giro é dinheiro preso na prateleira."),
                   c("passo2_titulo", "Passo 2: título", 60, "Ex.: Compre pela *média de venda,* não pela oferta."),
                   c("passo2_apoio", "Passo 2: faixa", 80, "Ex.: Estoque mínimo e máximo de cada item antes de fechar o pedido."),
                   c("passo3_titulo", "Passo 3: título", 60, "Ex.: Proteja primeiro a *curva A.*"),
                   c("passo3_apoio", "Passo 3: faixa", 80, "Ex.: O que mais vende não pode faltar. O resto pode esperar."),
                   c("fim_titulo", "Página 6: solução", 55, "Só função confirmada. Ex.: O Prosystem *faz essa conta* para você."),
                   c("fim_apoio", "Página 6: faixa", 90, "Ex.: Sugestão de compras com média de venda, curva ABC e dias sem giro na mesma tela.")],
        "exemplo": {"segmento": "farmacia", "capa_publico": "Dono de farmácia...",
                    "capa_titulo": "Antes do próximo pedido, *olhe para essa prateleira.*",
                    "cena_texto": "Você tem estoque para semanas, mas continua comprando toda semana porque:",
                    "desculpa1": "o representante deu prazo", "desculpa2": "estava em oferta", "desculpa3": "vai que falta",
                    "passo1_titulo": "Liste o que está *parado há 60 dias.*", "passo1_apoio": "Produto sem giro é dinheiro preso na prateleira.",
                    "passo2_titulo": "Compre pela *média de venda,* não pela oferta.", "passo2_apoio": "Estoque mínimo e máximo de cada item antes de fechar o pedido.",
                    "passo3_titulo": "Proteja primeiro a *curva A.*", "passo3_apoio": "O que mais vende não pode faltar. O resto pode esperar.",
                    "fim_titulo": "O Prosystem *faz essa conta* para você.",
                    "fim_apoio": "Sugestão de compras com média de venda, curva ABC e dias sem giro na mesma tela."},
    },
    "ps-homenagem": {
        "nome": "Homenagem",
        "descricao": "Data comemorativa de quem é cliente (ex.: Dia do Farmacêutico, Dia do Padeiro): degradê escuro, pessoa em ação dentro de um losango grande, pílula com a data, título, agradecimento e assinatura 'ProSystem Sistemas'. Sem chamada de venda (caderno de marca, aprovado em 03/11/2026).",
        "tema": "escuro", "formato": "feed45", "paginas": 1, "tipo_peca": "estatico", "usa_foto": True,
        "foto_dica": "Uma pessoa do setor em ação, de perto (o losango corta as bordas). " + FOTO_REAL + " Use foto que ainda não apareceu em outras peças.",
        "campos": [SEG,
                   c("data", "Pílula com a data", 40, "Ex.: 20 de janeiro · Dia do Farmacêutico"),
                   c("titulo", "Título", 80, "Fino com *trecho* em extrabold. Ex.: Por trás de cada receita, *tem alguém cuidando de gente.*"),
                   c("agradecimento", "Agradecimento", 70, "Ex.: A todos os farmacêuticos, o nosso obrigado.")],
        "exemplo": {"segmento": "farmacia", "data": "20 de janeiro · Dia do Farmacêutico",
                    "titulo": "Por trás de cada receita, *tem alguém cuidando de gente.*",
                    "agradecimento": "A todos os farmacêuticos, o nosso obrigado."},
    },
    "ps-estatico-produto": {
        "nome": "Estático com produto",
        "descricao": "Notícia e tendência: título à esquerda, faixa com a pergunta para o dono, pílula e o produto em destaque num cartão alto e inclinado à direita (caderno de marca).",
        "tema": "escuro", "formato": "feed45", "paginas": 1, "tipo_peca": "estatico", "usa_foto": True,
        "foto_dica": "Foto vertical do produto ou da gôndola do assunto, sem marca de terceiros aparente. " + FOTO_REAL,
        "campos": [SEG,
                   c("titulo", "Título", 60, "A notícia, fina com *palavras* em extrabold. Ex.: Canetas *emagrecedoras* viraram *alvo.*"),
                   c("complemento", "Faixa", 70, "Pergunta para o dono. Ex.: Você sabe onde está *cada unidade* do seu estoque?"),
                   c("pilula", "Pílula", 26, "Vazio = Leia a legenda", False)],
        "exemplo": {"segmento": "farmacia", "titulo": "Canetas *emagrecedoras* viraram *alvo.*",
                    "complemento": "Você sabe onde está *cada unidade* do seu estoque?", "pilula": "Leia a legenda"},
    },
    "ps-meme": {
        "nome": "Meme",
        "descricao": "Humor do setor: situação em texto, imagem em cartão e desfecho ligando a cena ao sistema (caderno de marca). A origem das imagens ainda está em aberto no caderno: só imagem própria ou com direito de uso.",
        "tema": "claro", "formato": "feed45", "paginas": 1, "tipo_peca": "estatico", "usa_foto": True,
        "foto_dica": "Imagem própria ou com direito de uso, nunca cena de série, filme ou marca de terceiros. " + FOTO_REAL,
        "campos": [SEG,
                   c("situacao", "Situação", 110, "Começa com 'Quando...'. Ex.: Quando o fiscal pede *o XML de março* e você abre a pasta \"Novo (3)\""),
                   c("desfecho", "Desfecho", 70, "Liga a cena ao sistema. Ex.: Com o fiscal em dia, essa cena não acontece.")],
        "exemplo": {"segmento": "farmacia", "situacao": "Quando o fiscal pede *o XML de março* e você abre a pasta \"Novo (3)\"",
                    "desfecho": "Com o fiscal em dia, essa cena não acontece."},
    },
    "ps-story-artigo": {
        "nome": "Story de artigo do blog",
        "descricao": "Divulga artigo novo do blog com a figurinha de link (1080×1920): selo 'Novo artigo no blog', título, apoio e pílula 'Toque no link e leia ↓'. A faixa de 1300 a 1580px fica livre para a figurinha (caderno de marca, 03/11/2026).",
        "tema": "claro", "formato": "vertical", "paginas": 1, "tipo_peca": "stories", "usa_foto": True,
        "foto_dica": "Opcional. Com fundo forte, a foto vai num cartão inclinado no alto; com fundo foto, cobre o story inteiro sob a cor do segmento. " + FOTO_REAL,
        "campos": [SEG, FUNDO("branco (só texto), forte (degradê com foto em cartão) ou foto (foto cheia tingida)."),
                   c("titulo", "Título", 60, "Fino com *trecho* em extrabold. Ex.: Pão que sobra também é *prejuízo.*"),
                   c("apoio", "Apoio", 80, "Ex.: Veja como registrar as sobras e acertar cada fornada.", False),
                   c("selo", "Selo", 24, "Vazio = Novo artigo no blog", False),
                   c("pilula", "Pílula", 28, "Vazio = Toque no link e leia ↓", False)],
        "exemplo": {"segmento": "padaria", "fundo": "branco", "titulo": "Pão que sobra também é *prejuízo.*",
                    "apoio": "Veja como registrar as sobras e acertar cada fornada."},
    },
    "ps-story-destaque": {
        "nome": "Story de destaque",
        "descricao": "Stories dos destaques fixos do perfil (Quem somos, Segmentos, Ferramentas, Integrações, Suporte, Depoimentos, Contato), 1080×1920: logo no alto, selo com o nome do destaque, título, foto em cartão e faixa (caderno de marca, v1 de 04/11/2026).",
        "tema": "escuro", "formato": "vertical", "paginas": 1, "tipo_peca": "stories", "usa_foto": True,
        "foto_dica": "Foto ligada ao destaque, vai num cartão inclinado no meio. Tela de sistema só em notebook ou desktop, nunca celular. " + FOTO_REAL,
        "campos": [SEG, FUNDO("forte (degradê) ou branco."),
                   c("destaque", "Nome do destaque", 20, "Ex.: Ferramentas, Suporte, Quem somos"),
                   c("titulo", "Título", 60, "Fino com *trecho* em extrabold. Ex.: Sugestão de compras pela *média de venda.*"),
                   c("faixa", "Faixa", 80, "Uma frase de apoio. Ex.: O pedido sai pronto, sem planilha.", False)],
        "exemplo": {"segmento": "farmacia", "fundo": "forte", "destaque": "Suporte",
                    "titulo": "Gente de verdade do outro lado, *das 7h às 22h.*",
                    "faixa": "Inclusive sábado e domingo."},
    },
    "ps-story-depoimento": {
        "nome": "Story de depoimento do Google",
        "descricao": "Story do destaque Depoimentos (1080×1920): aspas, trecho real da avaliação do Google, nome, 5 estrelas e 'Avaliação no Google' (caderno de marca). Estrelas nunca amarelas.",
        "tema": "escuro", "formato": "vertical", "paginas": 1, "tipo_peca": "stories", "usa_foto": False, "foto_dica": "",
        "campos": [SEG, FUNDO("forte (degradê) ou branco."),
                   c("fala", "Trecho da avaliação", 130, DEPO_REGRA + " Ex.: Sistema *muito fácil* de trabalhar e eles dão *ótima assistência.*"),
                   c("nome", "Nome", 40, "Nome como está na avaliação."),
                   c("sobre", "Quem é", 40, "Vazio = Cliente ProSystem.", False),
                   c("destaque", "Selo", 20, "Vazio = Depoimentos", False)],
        "exemplo": {"segmento": "farmacia", "fundo": "forte",
                    "fala": "Sistema *muito fácil* de trabalhar e eles dão *ótima assistência.*", "nome": "Sirleia Moreira"},
    },
}

TAM = {"feed45": (1080, 1350), "feed": (1080, 1440), "vertical": (1080, 1920)}


def conferir(eid, d):
    """Monta o .html com o exemplo e confere limites dos campos."""
    from jinja2 import Environment
    from markupsafe import Markup, escape
    env = Environment(autoescape=True)
    env.filters["enfase"] = lambda s: Markup(re.sub(r"\*(.+?)\*", r"<i>\1</i>", str(escape(s or ""))))
    W, H = TAM[d["formato"]]
    out = env.from_string((AQUI / f"{eid}.html").read_text(encoding="utf-8")).render(
        W=W, H=H, N=d["paginas"], t=d["exemplo"], marca={}, foto="https://x/f.jpg", extras=[], foco="50% 50%")
    for campo in d["campos"]:
        v = d["exemplo"].get(campo["nome"], "")
        assert len(v) <= campo["limite"], f"{eid}.{campo['nome']}: exemplo passa do limite"
        assert not campo["obrigatorio"] or v, f"{eid}.{campo['nome']}: obrigatório sem exemplo"
    assert "{{" not in out and "{%" not in out, eid
    return len(out)


if __name__ == "__main__":
    for eid, d in MODELOS.items():
        d = {"familia": "ProSystem", **d}
        (AQUI / f"{eid}.json").write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(eid, conferir(eid, d))
