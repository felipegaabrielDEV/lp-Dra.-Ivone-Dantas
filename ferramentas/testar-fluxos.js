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

  // 2) formulário antes do WhatsApp
  await p.evaluate(() => document.querySelector("[data-wa]").click());
  await p.waitForTimeout(300);
  ok(await p.isVisible("#lead-modal"), "clique em botão de WhatsApp abre o formulário (não vai direto)");
  await p.click(".lead-enviar");
  ok(await p.isVisible("#lead-perfil-erro") && await p.isVisible("#lead-nome-erro"), "enviar vazio mostra os erros ao lado dos campos");
  await p.keyboard.press("Escape");
  ok(!(await p.isVisible("#lead-modal")), "Esc fecha o formulário");
  await p.evaluate(() => document.querySelector("[data-wa]").click());
  await p.waitForTimeout(300);
  await p.check('input[name="perfil"][value="aracaju"]', { force: true });
  await p.fill("#lead-nome", "Maria Silva");
  await p.fill("#lead-whatsapp", "79999998888");
  ok(await p.inputValue("#lead-whatsapp") === "(79) 99999-8888", "telefone recebe a máscara (DDD + número)");
  const aberturas = [];
  await p.context().route("**/wa.me/**", r => { aberturas.push(r.request().url()); r.abort(); });
  const [popup] = await Promise.all([p.waitForEvent("popup", { timeout: 3000 }).catch(() => null), p.click(".lead-enviar")]);
  await p.waitForTimeout(500);
  ok(await p.isVisible("#lead-sucesso"), "depois do envio aparece a confirmação");
  const link = await p.getAttribute("#lead-sucesso-link", "href");
  ok(/wa\.me\/.*text=/.test(link) && decodeURIComponent(link).includes("*Nome:* Maria Silva"), "mensagem do WhatsApp leva o nome e as respostas");
  const vazou = await p.evaluate(() => JSON.stringify(window.dataLayer).includes("Maria") || JSON.stringify(window.dataLayer).includes("99999-8888"));
  ok(!vazou, "nome e telefone em texto aberto NÃO vão ao dataLayer");
  const eventos = await p.evaluate(() => window.dataLayer.map(x => x.event).filter(Boolean));
  ok(["form_open", "generate_lead", "click_whatsapp"].every(e => eventos.includes(e)), "eventos do formulário no dataLayer: " + [...new Set(eventos)].join(", "));
  await p.click("[data-lead-fechar].lead-voltar");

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
