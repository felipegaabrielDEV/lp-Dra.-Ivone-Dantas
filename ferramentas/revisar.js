/* ==========================================================================
   Revisão automática do site (o método, manual/18-ferramentas.md)
   Abre a página em várias larguras e confere, sem olho humano, o que dá para medir:
     • rolagem horizontal (em QUALQUER largura é erro);
     • erros no console e de JavaScript;
     • blocos e botões dentro de um pai centralizado que não estão no centro (desvio > 2 px);
     • h1 único, ids duplicados, imagem sem alt/width/height, botão de WhatsApp sem data-wa-origin;
     • botões e links clicáveis menores que 44 px no celular;
     • captura de cada seção, para olhar de verdade (nenhum script substitui o olho).
   Uso:  NODE_PATH=$(npm root -g) node ferramentas/revisar.js [arquivo-ou-url] [pasta-de-saida]
   Exemplo: node ferramentas/revisar.js index.html /tmp/capturas
   Pré-requisito: Playwright (npm i -g playwright && npx playwright install chromium).
   Salve as capturas FORA do repositório (ou na pasta capturas/, que está no .gitignore).
   ========================================================================== */
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const alvo = process.argv[2] || "index.html";
const saida = process.argv[3] || "capturas";
const url = /^https?:|^file:/.test(alvo) ? alvo : "file://" + path.resolve(alvo);
const LARGURAS = [320, 360, 375, 390, 430, 600, 768, 1024, 1280, 1440, 1920];
const FORCAR = `
  /* só para a captura: sem animações de entrada, sem cookie, sem faixa de prévia, imagens carregadas */
  body [class*=cookie], .previa-faixa { display: none !important }
  .revelar, .js .revelar { opacity: 1 !important; transform: none !important }
  *, *::before, *::after { animation: none !important; transition: none !important }
  html { scroll-behavior: auto !important }
  .topo { position: static !important }
  .whats-flutuante { display: none !important }`;

(async () => {
  fs.mkdirSync(saida, { recursive: true });
  const b = await chromium.launch();
  let falhas = 0;
  const falha = (msg) => { falhas++; console.log("  ✗ " + msg); };

  for (const w of LARGURAS) {
    const celular = w < 600;
    const p = await b.newPage({ viewport: { width: w, height: 900 }, isMobile: celular, hasTouch: celular });
    const erros = [];
    p.on("pageerror", e => erros.push(e.message));
    p.on("console", m => m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text()) && erros.push(m.text()));
    await p.goto(url, { waitUntil: "load" });
    await p.addStyleTag({ content: FORCAR });
    // força as imagens com loading="lazy" a carregar, para a captura inteira não sair com buracos
    await p.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = "eager"; }));
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await p.waitForTimeout(500);

    const r = await p.evaluate((celular) => {
      const o = { sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth, desalinhados: [], pequenos: [], estrutura: [] };
      // só confere centralização onde o pai é centralizado (text-align:center ou classe .centro); coluna alinhada à esquerda é outro caso
      // e, se um bloco centralizado for intencionalmente deslocado, marque o elemento com data-alinhamento="livre"
      const centrar = [...document.querySelectorAll(".botao, .cabeca.centro > *, .nota-centro, .centro > *")]
        .filter(el => !el.closest('[data-alinhamento="livre"]'))
        .filter(el => el.matches(".cabeca.centro > *, .nota-centro, .centro > *") || getComputedStyle(el.parentElement).textAlign === "center");
      centrar.forEach(el => {
        const r = el.getBoundingClientRect(); if (!r.width) return;
        const pai = el.parentElement, pr = pai.getBoundingClientRect(), ps = getComputedStyle(pai);
        const area = pr.width - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
        const cx = pr.left + parseFloat(ps.paddingLeft) + area / 2;
        const d = Math.round((r.left + r.width / 2) - cx);
        if (Math.abs(d) > 2) o.desalinhados.push(`${el.closest("section,footer")?.id || "?"} .${[...el.classList].join(".")} desvio ${d}px`);
      });
      if (celular) document.querySelectorAll("a.botao, button, .menu-botao, .faq-item button").forEach(el => {
        const r = el.getBoundingClientRect(); if (r.width && r.height && (r.height < 44 || r.width < 44) && getComputedStyle(el).visibility !== "hidden") o.pequenos.push(`${el.className || el.tagName} ${Math.round(r.width)}×${Math.round(r.height)}`);
      });
      const ids = [...document.querySelectorAll("[id]")].map(e => e.id);
      const dup = ids.filter((v, i, a) => a.indexOf(v) !== i);
      if (document.querySelectorAll("h1").length !== 1) o.estrutura.push(`h1: ${document.querySelectorAll("h1").length} (deve ser 1)`);
      if (dup.length) o.estrutura.push("ids duplicados: " + [...new Set(dup)].join(", "));
      document.querySelectorAll("img").forEach(i => { if (!i.hasAttribute("alt")) o.estrutura.push("img sem alt: " + i.src.slice(-40)); if (!i.getAttribute("width") || !i.getAttribute("height")) o.estrutura.push("img sem width/height: " + i.src.slice(-40)); });
      document.querySelectorAll("[data-wa]").forEach(a => { if (!a.dataset.waOrigin) o.estrutura.push("data-wa sem data-wa-origin: " + (a.textContent || "").trim().slice(0, 30)); });
      return o;
    }, celular);

    const ok = !r.sobra && !erros.length && !r.desalinhados.length;
    console.log(`${ok ? "✓" : "✗"} ${String(w).padStart(4)} px  sobra ${r.sobra}px  erros ${erros.length}  desalinhados ${r.desalinhados.length}${celular ? "  alvos<44px " + r.pequenos.length : ""}`);
    if (r.sobra) falha(`rolagem horizontal de ${r.sobra}px em ${w}px`);
    erros.forEach(e => falha("erro: " + e));
    r.desalinhados.forEach(d => falha("desalinhado: " + d));
    if (w === LARGURAS[0] || w === 1440) r.estrutura.forEach(e => console.log("  ! " + e));
    if (celular && w === 390) r.pequenos.slice(0, 6).forEach(e => console.log("  ! alvo pequeno: " + e));

    if ([390, 768, 1440].includes(w)) {
      const secoes = await p.$$("main > section, footer");
      let n = 0;
      for (const s of secoes) { const id = await s.evaluate(el => el.id || el.className.split(" ")[0] || el.tagName.toLowerCase()); await s.screenshot({ path: path.join(saida, `${w}-${String(++n).padStart(2, "0")}-${id}.png`) }); }
    }
    await p.close();
  }
  await b.close();
  console.log(falhas ? `\n${falhas} problema(s). Corrija e rode de novo.` : "\nSem problemas medidos. Agora olhe as capturas de cada seção (celular e computador).");
  process.exit(falhas ? 1 : 0);
})();
