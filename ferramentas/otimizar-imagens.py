#!/usr/bin/env python3
"""
Otimiza imagens para o site: WebP, em uma ou mais larguras, com aviso de peso (manual/11-imagens-e-desempenho.md).

Por que existe: no primeiro projeto do método as imagens (PNG de 2 a 3 MB cada) somavam 40 MB e a média por imagem era
de 950 KB. Nos projetos seguintes, com WebP, a média caiu para 40 a 50 KB e nenhuma passou de 230 KB.

Uso (na raiz do projeto):
    python3 ferramentas/otimizar-imagens.py originais/ assets/equipe/ --larguras 560,900
    python3 ferramentas/otimizar-imagens.py originais/foto-topo.jpg assets/ --larguras 560,960 --qualidade 82

  origem     arquivo ou pasta (jpg, jpeg, png, webp). A pasta "originais/" está no .gitignore: os arquivos grandes
             NUNCA vão para o repositório público; só entram as versões otimizadas.
  destino    pasta de saída. Cada imagem sai como nome-LARGURA.webp (ou nome.webp se houver uma largura só).
  --larguras largura em pixels de cada versão, separadas por vírgula (padrão: 900). Nunca aumenta a imagem.
  --qualidade 1 a 100 (padrão 80; fotos de pessoas e de ambientes ficam bem entre 78 e 84).
  --limite   aviso se a versão passar de N KB (padrão 230).

Dica: o nome do arquivo descreve o conteúdo ("equipe-sala-atendimento"), não a câmera ("IMG_1234"), e vai sem acento nem espaço.
Requer Pillow:  pip install pillow
"""
import argparse, os, re, sys, unicodedata
from PIL import Image, ImageOps

def slug(nome):
    nome = unicodedata.normalize("NFKD", nome).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", nome.lower()).strip("-") or "imagem"

def main():
    ap = argparse.ArgumentParser(description="Converte imagens para WebP otimizado.")
    ap.add_argument("origem"); ap.add_argument("destino")
    ap.add_argument("--larguras", default="900"); ap.add_argument("--qualidade", type=int, default=80); ap.add_argument("--limite", type=int, default=230)
    a = ap.parse_args()
    larguras = sorted({int(x) for x in a.larguras.split(",") if x.strip()})
    if os.path.isdir(a.origem):
        arquivos = sorted(os.path.join(a.origem, f) for f in os.listdir(a.origem) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp")))
    else:
        arquivos = [a.origem]
    if not arquivos:
        sys.exit("Nenhuma imagem encontrada em " + a.origem)
    os.makedirs(a.destino, exist_ok=True)
    total_antes = total_depois = 0; avisos = 0
    for arq in arquivos:
        im = ImageOps.exif_transpose(Image.open(arq))
        tem_alfa = im.mode in ("RGBA", "LA", "P")
        im = im.convert("RGBA" if tem_alfa else "RGB")
        base = slug(os.path.splitext(os.path.basename(arq))[0])
        antes = os.path.getsize(arq); total_antes += antes
        for w in larguras:
            v = im.copy()
            if v.width > w: v = v.resize((w, round(v.height * w / v.width)), Image.LANCZOS)
            nome = f"{base}-{w}.webp" if len(larguras) > 1 else f"{base}.webp"
            saida = os.path.join(a.destino, nome)
            v.save(saida, "WEBP", quality=a.qualidade, method=6)
            kb = os.path.getsize(saida) / 1024; total_depois += os.path.getsize(saida)
            marca = ""
            if kb > a.limite: marca = f"   ⚠ acima de {a.limite} KB: reduza a largura ou a qualidade"; avisos += 1
            print(f"{nome:<44} {v.width:>5}×{v.height:<5} {kb:7.0f} KB{marca}")
    print(f"\n{len(arquivos)} imagem(ns): {total_antes/1e6:.1f} MB originais → {total_depois/1e6:.2f} MB otimizados" + (f" · {avisos} aviso(s)" if avisos else ""))
    print("Lembrete: declare width e height no <img>, use loading=\"lazy\" fora do topo e srcset/sizes nas imagens com mais de uma largura.")

if __name__ == "__main__":
    main()
