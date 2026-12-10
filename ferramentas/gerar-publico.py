#!/usr/bin/env python3
"""
Gera a VERSÃO PÚBLICA PROVISÓRIA do site a partir da versão completa (esta pasta).

Por que um script de build, e não CSS ou JavaScript escondendo coisas:
tudo o que ainda depende de confirmação da Dra. Ivone é REMOVIDO do HTML, dos
scripts e dos arquivos que vão para a saída. Não fica no código-fonte da página
pública, nem em arquivo copiado, nem em requisição de rede.

Onde fica cada versão (mesmo repositório, mesmo endereço):
    _completo/   VERSÃO COMPLETA, a de trabalho, com os [PENDENTE]. É aqui que se edita.
                 O GitHub Pages não publica pastas que começam com "_" (Jekyll), então
                 nada daqui vai para o site.
    raiz         VERSÃO PÚBLICA, gerada por este script. Não edite à mão: é sobrescrita.

Uso (na raiz do repositório):
    python3 ferramentas/gerar-publico.py             # gera, verifica e atualiza a raiz
    python3 ferramentas/gerar-publico.py --so-gerar  # só gera em saida-publica/, sem tocar na raiz
    python3 ferramentas/gerar-publico.py --indexar   # SÓ no lançamento: tira o noindex

O que sai também vai para interno/ (que o .gitignore nunca publica):
    interno/relacao-itens-retirados.md   lista do que foi retirado e por quê

A versão completa (index.html e demais arquivos desta pasta) NUNCA é alterada.
Quando a Dra. Ivone confirmar uma informação, preenchemos a versão completa,
tiramos o marcador [PENDENTE] e rodamos este script de novo: o item entra
sozinho na versão pública.

Requer: pip install beautifulsoup4
"""
import argparse
import re
import shutil
import sys
from datetime import date
from pathlib import Path

from bs4 import BeautifulSoup, Comment

RAIZ = Path(__file__).resolve().parent.parent
FONTE = RAIZ / "_completo"
ARQUIVOS_JS = ["script.js", "consent.js", "eventos.js", "lead-form.js"]
PAGINAS = ["index.html", "politica-de-privacidade.html", "404.html"]

relatorio = []  # (onde, o que saiu, por quê)


def anotar(onde, o_que, por_que):
    relatorio.append((onde, o_que, por_que))


def texto(el):
    return " ".join(el.get_text(" ", strip=True).split())


# ---------------------------------------------------------------- utilidades HTML
def tirar_comentarios(soup):
    for c in soup.find_all(string=lambda s: isinstance(s, Comment)):
        c.extract()
    for n in soup.find_all("noscript"):
        if not n.get_text(strip=True) and not n.find():
            n.decompose()


def tirar_pendentes(soup):
    """Remove todo elemento .pendente e os pais que ficarem vazios por causa disso."""
    for el in list(soup.select(".pendente")):
        if el.decomposed:
            continue
        pai = el.parent
        el.decompose()
        while (pai is not None and pai.name in ("p", "li", "div", "address", "span")
               and not pai.get_text(strip=True)
               and not pai.find(["img", "svg", "use", "a", "button", "input"])):
            acima = pai.parent
            pai.decompose()
            pai = acima
    # espaço que sobrou no fim de um texto, onde o marcador estava
    for s in soup.find_all(string=True):
        if (not isinstance(s, Comment) and s.next_sibling is None and s.endswith((" ", "\n"))
                and s.parent.name in ("p", "li", "address", "span", "div")):
            s.replace_with(s.rstrip())


def limpar_sprite(soup):
    """Tira do sprite de ícones os símbolos que nenhuma parte da página usa mais."""
    usados = {u.get("href", "") for u in soup.find_all("use")}
    for sym in soup.find_all("symbol"):
        if "#" + sym.get("id", "") not in usados:
            sym.decompose()


def html_final(soup):
    return soup.decode(formatter="minimal")


# ---------------------------------------------------------------- index.html
def montar_index(html, indexar):
    soup = BeautifulSoup(html, "html.parser")
    tirar_comentarios(soup)

    # Faixa "Prévia 1"
    for el in soup.select(".previa-faixa"):
        el.decompose()
    anotar("Topo", "Faixa “Prévia 1 · itens marcados como [PENDENTE]”", "É da versão de trabalho")

    # Cards de "Para quem é" que dependem de informação pendente
    for c in soup.select("#situacoes .cartao"):
        if c.select(".pendente"):
            titulo = texto(c.find("h3")) if c.find("h3") else "card"
            anotar("Para quem é", f"Card “{titulo}” (com a foto)", "Depende de confirmar se a Dra. atende DTM")
            c.decompose()

    # Perguntas frequentes com resposta pendente ou texto a validar
    for it in soup.select(".faq-item"):
        if it.select(".pendente"):
            anotar("Dúvidas", f"Pergunta “{texto(it.find('h3'))}”", "Resposta ainda pendente ou a validar pela Dra.")
            it.decompose()

    # Galeria de congressos: fotos sem autorização confirmada
    for el in soup.select(".galeria"):
        el.decompose()
    anotar("Sobre", "Galeria “Em congressos e palestras” (4 fotos)",
           "Autorização dos fotógrafos, dos eventos e das pessoas na plateia ainda não confirmada")

    # Avaliações do Google (widget de terceiros): aguardam a conferência da norma
    for el in soup.select("#avaliacoes"):
        el.decompose()
    for a in soup.select('a[href="#avaliacoes"]'):
        a.decompose()
    anotar("Avaliações", "Seção “O que dizem no Google” e o link no menu",
           "Aguarda o Felipe confirmar a norma do COFFITO/CREFITO e o plano do serviço")

    # Linha “conteúdo revisado em [data]”
    for el in soup.select(".revisao"):
        el.decompose()
    anotar("Dúvidas", "Linha “Conteúdo revisado pela Dra. Ivone… em [data]”", "A data da revisão ainda não existe")

    # História pessoal: precisa da autorização da Dra.
    for el in soup.select(".sobre-bio"):
        if el.select(".pendente"):
            el.decompose()
            anotar("Sobre", "Parágrafo da história pessoal (família e trajetória)", "Autorização da Dra. para contar a história")

    # Registro profissional não conferido
    for el in soup.select(".sobre-registro span"):
        if "CREFITO" in el.get_text() and not el.select(".pendente") and "pendente" not in (el.get("class") or []):
            el.decompose()
    for el in soup.select(".identificacao > span"):
        el.clear()
        el.append("Fisioterapeuta")
    for el in soup.select("p.rodape-dados"):
        el.clear()
        el.append("Maria Ivone Oliveira Dantas · Fisioterapeuta")
    anotar("Topo, Sobre, rodapé e política", "Número do CREFITO", "Número ainda não conferido no conselho. Volta assim que confirmado")
    anotar("Rodapé", "Razão social e CNPJ; e-mail de contato", "Ainda não informados")

    # Itabaiana: nome do local e endereço ainda não confirmados
    for loc in soup.select(".local"):
        cidade = loc.select_one(".local-cidade")
        if cidade and texto(cidade).startswith("Itabaiana"):
            loc.find("h3").string = "Atendimento presencial"
            for el in loc.select("address, a.link-seta"):
                el.decompose()
    for h in soup.select("h2.rodape-titulo"):
        if texto(h) == "Itabaiana":
            ender = h.find_next_sibling("address")
            if ender:
                ender.clear()
                ender.append("Itabaiana · SE")
    anotar("Onde atende e rodapé", "Nome do local e endereço de Itabaiana; link “Ver no mapa” de Itabaiana",
           "Local e endereço ainda não confirmados. O atendimento em Itabaiana continua informado, sem endereço")
    anotar("Onde atende", "Sala/andar, dias e horários de Aracaju; plataforma, dias e horários do online; convênio, recibo e crianças",
           "Ainda não informados")
    anotar("Como funciona", "Marcações sobre duração da avaliação, o que é examinado e como a evolução é medida", "Ainda não informados")
    anotar("Sobre", "Observação sobre diplomas, certificados, anos exatos e tempo de atuação", "Ainda não informados")

    # Tudo o que restar marcado como pendente
    tirar_pendentes(soup)

    # Se o noindex deve sair (só no lançamento)
    if indexar:
        for m in soup.select('meta[name="robots"]'):
            m.decompose()

    limpar_sprite(soup)
    return html_final(soup)


# ---------------------------------------------------------------- política de privacidade
def montar_politica(html, indexar):
    soup = BeautifulSoup(html, "html.parser")
    tirar_comentarios(soup)

    soup.title.string = "Política de privacidade | Dra. Ivone Dantas"

    data = soup.select_one(".legal-data")
    if data:
        data.clear()
        data.append(f"Atualizada em {date.today().strftime('%d/%m/%Y')} · versão provisória, em revisão")

    # Seção 1: sem o número do CREFITO nem razão social/e-mail
    for p in soup.select("main p"):
        if p.find("strong") and "controladora" in p.get_text():
            for nó in list(p.contents)[1:]:
                nó.extract()
            p.append(" (Dra. Ivone Dantas), fisioterapeuta, é a controladora dos dados.")

    # Seção 4: a tabela de ferramentas depende do que for ativado no GTM
    for el in soup.select(".legal-tabela"):
        el.decompose()

    # Seção 5: o serviço de avaliações do Google não está nesta versão do site
    for li in soup.select("li"):
        if "Elfsight" in li.get_text():
            li.decompose()

    tirar_pendentes(soup)

    # Rodapé: só o nome
    for p in soup.select(".rodape-base p"):
        if p.get_text(strip=True).startswith("Dra. Ivone Dantas"):
            p.string = "Dra. Ivone Dantas"

    if indexar:
        for m in soup.select('meta[name="robots"]'):
            m.decompose()
    return html_final(soup)


def montar_404(html, indexar):
    soup = BeautifulSoup(html, "html.parser")
    tirar_comentarios(soup)
    if indexar:
        for m in soup.select('meta[name="robots"]'):
            m.decompose()
    return html_final(soup)


# ---------------------------------------------------------------- CSS e JS
AJUSTES_CSS = """
/* Versão pública: com um card a menos em "Para quem é", o convite ocupa o espaço que sobrou. */
@media (min-width: 600px) { .situacoes .grade > .cartao-convite { grid-column: 1 / -1; } }
@media (min-width: 1024px) { .situacoes .grade > .cartao-convite { grid-column: span 2; } }
@media (min-width: 1024px) { .situacoes .cartao-convite { align-items: center; text-align: center; } .situacoes .cartao-convite p { max-width: 46ch; } }
"""


def montar_css(css):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = re.sub(r"\n{3,}", "\n\n", css).strip() + "\n"
    return css + AJUSTES_CSS


def montar_js(nome, js):
    if nome == "script.js":
        # bloco do widget de avaliações (vai até o fim do arquivo)
        i = js.index("/* Avaliações do Google (Elfsight)")
        resto = js[i:]
        assert resto.rstrip().endswith("})();"), "script.js: o bloco de avaliações não é o último"
        js = js[:i].rstrip() + "\n"
        # alternador de marcadores da prévia
        a = js.index("/* ---------- Prévia: mostrar/ocultar marcadores")
        b = js.index('    const ano = document.querySelector("[data-ano]");')
        js = js[:a] + js[b:]
    js = re.sub(r"\A\s*/\*.*?\*/\s*", "", js, count=1, flags=re.S)  # cabeçalho interno
    js = re.sub(r"^[ \t]*//.*\n", "", js, flags=re.M)               # comentários de linha inteira
    return js.rstrip() + "\n"


# ---------------------------------------------------------------- assets
def referencias_assets(texto_):
    return set(re.findall(r"assets/[A-Za-z0-9_./\-]+", texto_))


# ---------------------------------------------------------------- verificação
PROIBIDOS = [
    r"\[PENDENTE", r"\bpendente\b", r"RASCUNHO", r"Prévia 1", r"Felipe", r"drive\.google",
    r"Chiara", r"261713", r"[Ee]lfsight", r"gestor de tr[aá]fego", r"docs/", r"DOMINIO-FINAL",
    r"DTM", r"mand[ií]bula", r"congressos?\b", r"palestras\b", r"CNPJ", r"previa-",
]
PROIBIDOS_ARQUIVOS = ["congresso-cefaleia", "palestra-cranium", "mesa-debate", "plateia-congresso", "situacao-04"]


def verificar(saida):
    erros = []
    arquivos = [p for p in saida.rglob("*") if p.is_file()]
    nomes = {str(p.relative_to(saida)) for p in arquivos}

    for nome in nomes:
        for ruim in PROIBIDOS_ARQUIVOS:
            if ruim in nome:
                erros.append(f"arquivo que deveria ter ficado de fora: {nome}")

    for p in arquivos:
        if p.suffix not in (".html", ".js", ".css", ".txt"):
            continue
        conteudo = p.read_text(encoding="utf-8")
        for padrao in PROIBIDOS:
            if p.suffix == ".css" and padrao in (r"\bpendente\b", r"previa-", r"congressos?\b", r"palestras\b", r"DTM", r"mand[ií]bula"):
                continue  # seletores de CSS não carregam informação
            if p.suffix == ".js" and padrao in (r"congressos?\b", r"palestras\b", r"previa-"):
                continue
            if re.search(padrao, conteudo):
                erros.append(f"{p.relative_to(saida)}: contém /{padrao}/")

    todos_assets = set()
    for p in arquivos:
        if p.suffix in (".html", ".js", ".css"):
            todos_assets |= referencias_assets(p.read_text(encoding="utf-8"))
    for ref in sorted(todos_assets):
        if ref not in nomes:
            erros.append(f"referência sem arquivo: {ref}")
    for nome in sorted(nomes):
        if nome.startswith("assets/") and nome not in todos_assets:
            erros.append(f"arquivo copiado sem uso: {nome}")

    for pag in PAGINAS:
        arq = saida / pag
        if not arq.exists():
            erros.append(f"página ausente: {pag}")
            continue
        soup = BeautifulSoup(arq.read_text(encoding="utf-8"), "html.parser")
        ids = {t.get("id") for t in soup.find_all(id=True)}
        for a in soup.find_all("a", href=True):
            h = a["href"]
            if h.startswith("#") and len(h) > 1 and h[1:] not in ids:
                erros.append(f"{pag}: âncora quebrada {h}")
    return erros


# ---------------------------------------------------------------- principal
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--so-gerar", action="store_true", help="gera em saida-publica/ e não atualiza a raiz")
    ap.add_argument("--indexar", action="store_true", help="remove o noindex (só no lançamento)")
    args = ap.parse_args()
    saida = RAIZ / "saida-publica"
    if saida.exists():
        shutil.rmtree(saida)
    saida.mkdir(parents=True)

    def ler(nome):
        return (FONTE / nome).read_text(encoding="utf-8")

    (saida / "index.html").write_text(montar_index(ler("index.html"), args.indexar), encoding="utf-8")
    (saida / "politica-de-privacidade.html").write_text(montar_politica(ler("politica-de-privacidade.html"), args.indexar), encoding="utf-8")
    (saida / "404.html").write_text(montar_404(ler("404.html"), args.indexar), encoding="utf-8")
    (saida / "styles.css").write_text(montar_css(ler("styles.css")), encoding="utf-8")
    for nome in ARQUIVOS_JS:
        (saida / nome).write_text(montar_js(nome, ler(nome)), encoding="utf-8")
    (saida / "robots.txt").write_text("User-agent: *\nAllow: /\n" if args.indexar else "User-agent: *\nDisallow: /\n", encoding="utf-8")

    # só os arquivos de mídia que a versão pública realmente usa
    usados = set()
    for p in saida.rglob("*"):
        if p.is_file() and p.suffix in (".html", ".js", ".css"):
            usados |= referencias_assets(p.read_text(encoding="utf-8"))
    for ref in sorted(usados):
        origem = FONTE / ref
        if not origem.exists():
            sys.exit(f"referência sem arquivo na fonte: {ref}")
        destino = saida / ref
        destino.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(origem, destino)

    erros = verificar(saida)

    todas = {p.relative_to(FONTE / "assets").as_posix() for p in (FONTE / "assets").rglob("*") if p.is_file()}
    copiadas = {r[len("assets/"):] for r in usados}
    deixadas = sorted(todas - copiadas)

    interno = RAIZ / "interno"
    interno.mkdir(exist_ok=True)
    linhas = ["# Itens retirados da versão pública", "",
              f"Gerado em {date.today().strftime('%d/%m/%Y')} por ferramentas/gerar-publico.py. Este arquivo é interno (pasta interno/ não é publicada).", "",
              "| Onde | O que saiu | Por quê |", "|---|---|---|"]
    vistos = set()
    for onde, o_que, por_que in relatorio:
        if (onde, o_que) in vistos:
            continue
        vistos.add((onde, o_que))
        linhas.append(f"| {onde} | {o_que} | {por_que} |")
    linhas += ["", "## Arquivos de mídia que ficaram de fora", ""] + [f"- assets/{d}" for d in deixadas]
    linhas += ["", "## Política de privacidade", "",
               "Entra uma versão resumida e provisória: sem tabela de ferramentas, sem a ferramenta de avaliações, sem número do CREFITO, "
               "razão social ou e-mail. A versão completa em rascunho continua só na pasta de trabalho, até a revisão jurídica."]
    (interno / "relacao-itens-retirados.md").write_text("\n".join(linhas) + "\n", encoding="utf-8")

    print(f"Saída: {saida}")
    print(f"Arquivos de mídia copiados: {len(copiadas)} | deixados de fora: {len(deixadas)}")
    if erros:
        print("\nVERIFICAÇÃO FALHOU:")
        for e in erros:
            print("  ✗", e)
        sys.exit(1)
    print("Verificação: nenhum marcador, texto retirado ou arquivo proibido na saída. ✓")

    if args.so_gerar:
        return
    # Atualiza a raiz (o que o GitHub Pages publica) só depois da verificação passar
    for nome in PAGINAS + ["styles.css", "robots.txt"] + ARQUIVOS_JS:
        shutil.copy2(saida / nome, RAIZ / nome)
    if (RAIZ / "assets").exists():
        shutil.rmtree(RAIZ / "assets")
    shutil.copytree(saida / "assets", RAIZ / "assets")
    shutil.rmtree(saida)
    print("Raiz atualizada com a versão pública. Confira, faça o commit e o push.")


if __name__ == "__main__":
    main()
