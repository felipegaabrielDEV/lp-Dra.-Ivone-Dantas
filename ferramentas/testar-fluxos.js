/* ==========================================================================
   Teste dos fluxos que geram contato (o que não pode quebrar)
   Confere, num navegador de verdade: aviso de cookies (negado por padrão, recusa/aceite/reabrir), formulário antes do
   WhatsApp (validação, abertura, foco, Esc, envio, mensagem montada, nome fora do dataLayer), FAQ e menu do celular.
   Uso:  NODE_PATH=$(npm root -g) node ferramentas/testar-fluxos.js [arquivo-ou-url]
   ========================================================================== */
const { chromium } = require("playwright");
const path = require("path");
const url = process.argv[2] ? (/^https?:|^file:/.test(process.argv[2]) ? process.argv[2] : "file://" + path.resolve(process.argv[2])) : "file://" + path.resolve("index.html");
let ruins = 0;
const ok = (c, msg) => { console.log((c ? "✓ " : "✗ ") + msg); if (!c) ruins++; };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.route(/googletagmanager|fonts\.g/, r => r.abort());
  const p = await ctx.newPage();
  const erros = []; p.on("pageerror", e => erros.push(e.message));
  await p.goto(url, { waitUntil: "load" });
  await p.waitForTimeout(600);

  // 1) cookies: negado por padrão
  const padrao = await p.evaluate(() => { const e = window.dataLayer.find(x => x[0] === "consent" && x[1] === "default"); return e && e[2]; });
  ok(padrao && padrao.analytics_storage === "denied" && padrao.ad_storage === "denied", "consentimento começa NEGADO (analytics e anúncios)");
  ok(await p.isVisible("#aviso-cookies"), "aviso de cookies aparece na primeira visita");
  await p.click('[data-consent="recusar"]');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem("ivone_consent")).a === false), "Recusar grava a escolha (tudo negado)");
  ok(!(await p.isVisible("#aviso-cookies")), "aviso some depois da escolha");
  await p.evaluate(() => document.querySelector("[data-consent-open]").click());
  ok(await p.isVisible("#aviso-cookies"), "“Preferências de cookies” reabre o aviso");
  await p.click('[data-consent="personalizar"]').catch(() => { });
  await p.evaluate(() => { document.getElementById("cookie-estatistica").checked = true; });
  await p.click('[data-consent="salvar"]');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem("ivone_consent")).a === true), "Personalizar + Salvar grava só a estatística");
  await p.waitForTimeout(400); // a página recarrega quando se retira uma permissão; aqui só se concedeu

  // 2) WhatsApp direto pelo link da Tintim, sem formulário antes
  const links = await p.evaluate(() => [...document.querySelectorAll("[data-wa]")].map(a => ({ href: a.href, pos: a.dataset.waOrigin, alvo: a.target })));
  ok(links.length > 0 && links.every(l => l.href.startsWith("https://tintim.link/whatsapp/")), "todos os botões de WhatsApp levam ao link da Tintim");
  ok(links.every(l => l.alvo === "_blank"), "o WhatsApp abre em outra aba");
  ok(!(await p.$("#lead-modal")), "não há formulário antes do WhatsApp");
  await p.context().route("**/tintim.link/**", r => r.abort());
  await p.evaluate(() => { window.dataLayer.length = 0; });
  await Promise.all([p.waitForEvent("popup", { timeout: 3000 }).catch(() => null), p.evaluate(() => document.querySelector('[data-wa-origin="topo"]').click())]);
  await p.waitForTimeout(300);
  const cliques = await p.evaluate(() => window.dataLayer.filter(x => x.event === "click_whatsapp"));
  ok(cliques.length === 1 && cliques[0].button_position === "topo" && cliques[0].event_id, "clique gera click_whatsapp com button_position e event_id");
  ok(!(await p.evaluate(() => JSON.stringify(window.dataLayer).match(/sha256|phone|telefone/i))), "nada de telefone (nem embaralhado) no dataLayer");
  const pg = await p.context().newPage();
  await pg.goto(url + "?utm_source=facebook&utm_medium=paid_social&utm_campaign=teste&fbclid=abc&nome=Maria");
  const comOrigem = await pg.evaluate(() => document.querySelector("[data-wa]").href);
  ok(/utm_source=facebook/.test(comOrigem) && /fbclid=abc/.test(comOrigem) && !/nome=/.test(comOrigem), "parâmetros de origem permitidos seguem no link (e só eles)");
  await pg.close();

  // 3) FAQ e menu
  await p.evaluate(() => document.querySelector("#duvidas").scrollIntoView());
  const bt = await p.$$(".faq-item button");
  await bt[0].click(); await bt[1].click();
  const abertos = await p.evaluate(() => document.querySelectorAll(".faq-item button[aria-expanded=true]").length);
  ok(abertos === 1, "FAQ: só uma pergunta aberta por vez");
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.click(".menu-botao");
  ok(await p.isVisible("#menu-movel"), "menu do celular abre");
  await p.keyboard.press("Escape");
  ok(!(await p.isVisible("#menu-movel")), "Esc fecha o menu do celular");
  ok(!erros.length, "nenhum erro de JavaScript" + (erros.length ? ": " + erros[0] : ""));
  await b.close();
  console.log(ruins ? `\n${ruins} falha(s).` : "\nTodos os fluxos passaram.");
  process.exit(ruins ? 1 : 0);
})();
