(function () {
    "use strict";
    const EVENTO_CLIQUE = "click_whatsapp"; // nome do evento configurado no contêiner do GTM
    const CANAIS = {
        instagram_organico: { mensagem: "Olá! Vim pelo perfil do Instagram e gostaria de mais informações.", link: "" },
        meta_ads: { mensagem: "Olá! Vim pelo anúncio do Instagram/Facebook e gostaria de mais informações.", link: "" },
        google_perfil: { mensagem: "Olá! Vim pelo perfil do Google e gostaria de mais informações.", link: "" },
        google_ads: { mensagem: "Olá! Vim pelo anúncio do Google e gostaria de mais informações.", link: "" },
        direto: { mensagem: "Olá! Gostaria de mais informações.", link: "" }
    };
    const PARAMS_ORIGEM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "gbraid", "wbraid", "fbclid"];
    const FONTES_META = ["instagram", "ig", "facebook", "fb", "meta"];
    const MEIOS_PAGOS = ["paid_social", "paidsocial", "paid", "cpc", "ppc", "ads", "paid_search"];
    const MEIOS_ORGANICOS = ["organic", "organic_social", "social", "bio", "perfil", "gbp", "maps", "local", "business_profile"];
    const canalDe = p => {
        const fonte = (p.utm_source || "").toLowerCase().trim();
        const meio = (p.utm_medium || "").toLowerCase().trim();
        if (p.gclid || p.gbraid || p.wbraid) return "google_ads"; // só anúncios do Google geram esses identificadores
        if (FONTES_META.includes(fonte)) {
            if (MEIOS_PAGOS.includes(meio)) return "meta_ads";
            if (MEIOS_ORGANICOS.includes(meio)) return "instagram_organico";
        }
        if (fonte === "google") {
            if (MEIOS_PAGOS.includes(meio)) return "google_ads";
            if (MEIOS_ORGANICOS.includes(meio)) return "google_perfil";
        }
        return ""; // fbclid sozinho não decide: o Instagram também o põe nos links da bio
    };

    const CHAVE_ORIGEM = "ivone_atribuicao";
    const comMarketing = () => !!(window.ivoneConsent && (window.ivoneConsent.ler() || {}).m);
    const lerJSON = (armazem, chave) => { try { return JSON.parse(armazem.getItem(chave) || "null"); } catch (erro) { return null; } };
    const gravar = dados => {
        try { sessionStorage.setItem(CHAVE_ORIGEM, JSON.stringify(dados)); } catch (erro) { }
        try { comMarketing() ? localStorage.setItem(CHAVE_ORIGEM, JSON.stringify(dados)) : localStorage.removeItem(CHAVE_ORIGEM); } catch (erro) { }
    };
    const atribuicao = (() => {
        let dados = lerJSON(sessionStorage, CHAVE_ORIGEM) || (comMarketing() && lerJSON(localStorage, CHAVE_ORIGEM)) || { params: {} };
        const q = new URLSearchParams(location.search);
        const chegada = {};
        PARAMS_ORIGEM.forEach(k => { const v = q.get(k); if (v) chegada[k] = v.trim().slice(0, 150); });
        if (Object.keys(chegada).length) {
            const canal = canalDe(chegada);
            dados.params = (chegada.utm_source || canal) ? chegada : Object.assign({}, dados.params, chegada);
            if (canal) {
                const toque = { canal, fonte: chegada.utm_source || "", meio: chegada.utm_medium || "", campanha: chegada.utm_campaign || "", data: new Date().toISOString().slice(0, 10) };
                if (!dados.primeira) dados.primeira = toque;
                dados.ultima = toque;
            }
        }
        gravar(dados);
        return dados;
    })();
    document.addEventListener("ivone:consent", () => gravar(atribuicao));
    const canalAtual = () => (atribuicao.ultima && atribuicao.ultima.canal) || "direto";

    const botoesWhats = [...document.querySelectorAll("[data-wa]")];
    botoesWhats.forEach(el => { el.dataset.waBase = el.getAttribute("href"); });
    const montarLink = el => {
        try {
            const url = new URL(CANAIS[canalAtual()].link || el.dataset.waBase, location.href);
            PARAMS_ORIGEM.forEach(k => { if (atribuicao.params[k]) url.searchParams.set(k, atribuicao.params[k]); });
            el.href = url.toString();
        } catch (erro) { }
    };
    botoesWhats.forEach(el => {
        montarLink(el);
        el.dataset.waCanal = canalAtual();
        el.addEventListener("click", () => {
            montarLink(el); // antes de sair para o WhatsApp, com a origem mais atual
            if (!window.ivoneTrack) return;
            const p = atribuicao.params, u = atribuicao.ultima || {}, f = atribuicao.primeira || {};
            window.ivoneTrack(EVENTO_CLIQUE, {
                button_position: el.dataset.waOrigin || "outro",
                lead_channel: canalAtual(),
                traffic_source: u.fonte || p.utm_source || "(direct)",
                traffic_medium: u.meio || p.utm_medium || "(none)",
                traffic_campaign: u.campanha || p.utm_campaign || "",
                first_touch_channel: f.canal || "direto",
                last_touch_channel: canalAtual(),
                gclid: p.gclid || "",
                fbclid: p.fbclid || ""
            });
        });
    });
})();
