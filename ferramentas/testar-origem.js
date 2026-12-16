const {chromium,devices}=require('playwright');
/* Testa a origem do visitante e os botões do WhatsApp (script.js). Uso: node ferramentas/testar-origem.js [index.html] */
const path=require('path');
const arq=path.resolve(process.argv[2]||'index.html');
const base='file://'+arq;
const pol='file://'+path.join(path.dirname(arq),'politica-de-privacidade.html');
let falhas=0; const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m); if(!c) falhas++;};
const ler=p=>p.evaluate(()=>({links:[...document.querySelectorAll('[data-wa]')].map(a=>a.href),canal:document.querySelector('[data-wa]').dataset.waCanal,s:JSON.parse(sessionStorage.getItem('ivone_atribuicao')||'null'),l:localStorage.getItem('ivone_atribuicao')}));
const clicar=async p=>{await p.context().route('**/tintim.link/**',r=>r.abort());await p.evaluate(()=>{window.dataLayer.length=0;});await Promise.all([p.waitForEvent('popup',{timeout:3000}).catch(()=>null),p.evaluate(()=>document.querySelector('[data-wa-origin="topo"]').click())]);await p.waitForTimeout(200);return p.evaluate(()=>window.dataLayer.filter(x=>x.event==='click_whatsapp'));};
(async()=>{const b=await chromium.launch();
 const casos=[['instagram','organic','instagram_organico'],['instagram','paid_social','meta_ads'],['google','organic','google_perfil'],['google','cpc','google_ads']];
 for (const [dev,ctxOpt] of [['desktop',{viewport:{width:1440,height:900}}],['mobile',devices['iPhone 13']]]) {
  for (const [s,m,esperado] of casos){
   const ctx=await b.newContext(ctxOpt); const p=await ctx.newPage(); const erros=[]; p.on('pageerror',e=>erros.push(e.message));
   await p.goto(`${base}?utm_source=${s}&utm_medium=${m}&utm_campaign=teste_${esperado}`);
   const r=await ler(p);
   ok(r.canal===esperado && r.links.length>0 && r.links.every(h=>h.startsWith('https://tintim.link/whatsapp/')&&h.includes(`utm_source=${s}`)&&h.includes(`utm_medium=${m}`)), `${dev} ${esperado}: canal certo e os ${r.links.length} botões com o link da Tintim + UTM`);
   const ev=await clicar(p);
   ok(ev.length===1&&ev[0].lead_channel===esperado&&ev[0].traffic_source===s&&ev[0].traffic_medium===m&&ev[0].traffic_campaign===`teste_${esperado}`&&ev[0].first_touch_channel===esperado&&ev[0].button_position==='topo'&&ev[0].event_id, `${dev} ${esperado}: evento click_whatsapp com origem, meio, campanha, primeira/última e posição`);
   ok(!erros.length, `${dev} ${esperado}: sem erro de JS`);
   await ctx.close();
  }
 }
 // sem parâmetros
 let ctx=await b.newContext(); let p=await ctx.newPage(); await p.goto(base); let r=await ler(p);
 ok(r.canal==='direto' && r.links.every(h=>!h.includes('utm_')), 'sem parâmetros: canal direto, link sem UTM');
 let ev=await clicar(p); ok(ev[0].lead_channel==='direto'&&ev[0].traffic_source==='(direct)'&&ev[0].gclid===''&&ev[0].fbclid==='', 'sem parâmetros: evento com (direct) e identificadores vazios');
 await ctx.close();
 // persistência na navegação (mesma aba, sem consentimento)
 ctx=await b.newContext(); p=await ctx.newPage(); await p.goto(base+'?utm_source=instagram&utm_medium=organic&fbclid=FB123');
 await p.goto(pol); await p.goto(base+'#sobre'); r=await ler(p);
 ok(r.canal==='instagram_organico' && r.links.every(h=>h.includes('fbclid=FB123')&&h.includes('utm_medium=organic')), 'persistência: depois de ir à política e voltar sem UTM, continua Instagram orgânico com o fbclid');
 ok(r.l===null, 'sem consentimento de marketing: nada fica no localStorage (só na sessão)');
 ev=await clicar(p); ok(ev[0].fbclid==='FB123', 'fbclid preservado e enviado no evento');
 // gclid sozinho
 await p.goto(base+'?gclid=GC999'); r=await ler(p);
 ok(r.canal==='google_ads' && r.links.every(h=>h.includes('gclid=GC999')), 'gclid sem UTM identifica Google Ads e segue no link');
 ev=await clicar(p); ok(ev[0].first_touch_channel==='instagram_organico'&&ev[0].last_touch_channel==='google_ads'&&ev[0].gclid==='GC999', 'primeira origem mantida (Instagram) e última atualizada (Google Ads)');
 // fbclid sozinho não apaga campanha
 await p.goto(base+'?fbclid=NOVO'); r=await ler(p);
 ok(r.canal==='google_ads' && r.links.every(h=>h.includes('gclid=GC999')&&h.includes('fbclid=NOVO')), 'só fbclid: não troca o canal e não apaga o gclid');
 await ctx.close();
 // entre visitas, com consentimento de marketing
 ctx=await b.newContext(); p=await ctx.newPage(); await p.goto(base+'?utm_source=instagram&utm_medium=paid_social');
 await p.evaluate(()=>document.getElementById('aviso-cookies')&&document.querySelector('[data-consent="aceitar"]')?.click()); await p.waitForTimeout(300);
 r=await ler(p); ok(r.l && JSON.parse(r.l).primeira.canal==='meta_ads', 'com consentimento de marketing: origem gravada no localStorage');
 const p2=await ctx.newPage(); await p2.goto(base); r=await ler(p2);
 ok(r.canal==='meta_ads', 'nova visita (outra aba, sem UTM) com consentimento: lembra Meta Ads');
 await p2.goto(base+'?utm_source=google&utm_medium=organic'); r=await ler(p2);
 ok(JSON.parse(r.l).primeira.canal==='meta_ads' && JSON.parse(r.l).ultima.canal==='google_perfil', 'primeira (Meta Ads) não é sobrescrita; última vira perfil do Google');
 await ctx.close();
 await b.close(); console.log(falhas? `\n${falhas} falha(s)`:'\nTodos os testes de origem passaram.'); process.exit(falhas?1:0);})()
