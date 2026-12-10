/* ==========================================================================
   Interações da página (kit inicial do método)
   Menu, links do WhatsApp, perguntas frequentes, animações ao rolar, pausa dos botões fora da tela e o botão da
   prévia que esconde os marcadores. O formulário antes do WhatsApp fica em lead-form.js, os eventos em eventos.js e
   o aviso de cookies em consent.js.
   ========================================================================== */
(function () {
    "use strict";
    document.documentElement.classList.add("js");
    const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- WhatsApp ----------
       O número vem da meta tag "whatsapp-number" no <head>.
       Para mudar o texto de um botão, mexa em "mensagens" pela origem (data-wa-origin). */
    // Só vale número completo (55 + DDD + número = 12 ou 13 dígitos); senão os botões abrem o WhatsApp sem destinatário.
    const digitosMeta = (document.querySelector('meta[name="whatsapp-number"]')?.content || "").replace(/\D/g, "");
    const numero = digitosMeta.length >= 12 ? digitosMeta : "";
    const base = "Olá! Vim pelo site e quero saber sobre a avaliação.";
    const mensagens = {
        // uma por data-wa-origin; as que não existirem usam a mensagem base
        situacoes: "Olá! Vim pelo site e quero conversar sobre o que sinto.",
        como_funciona: "Olá! Vim pelo site e quero saber como funciona a avaliação.",
        rodape: "Olá! Vim pelo site e gostaria de conversar.",
        local_aracaju: "Olá! Vim pelo site e quero agendar uma avaliação em Aracaju.",
        local_itabaiana: "Olá! Vim pelo site e quero agendar uma avaliação em Itabaiana."
    };
    const linkWhats = origem => {
        const texto = encodeURIComponent(mensagens[origem] || base);
        return numero ? `https://wa.me/${numero}?text=${texto}` : `https://wa.me/?text=${texto}`;
    };
    // O formulário (lead-form.js) usa o mesmo número e as mesmas mensagens por origem.
    window.ivoneWhats = { numero, mensagem: origem => mensagens[origem] || base };
    document.querySelectorAll("[data-wa]").forEach(el => {
        el.href = linkWhats(el.dataset.waOrigin);
        el.target = "_blank";
        el.rel = "noopener";
    });

    /* ---------- Menu ---------- */
    const topo = document.getElementById("topo");
    const botaoMenu = document.querySelector(".menu-botao");
    const menuMovel = document.getElementById("menu-movel");
    const abrirMenu = abrir => {
        botaoMenu.setAttribute("aria-expanded", String(abrir));
        botaoMenu.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
        // O painel começa logo abaixo do cabeçalho, onde quer que ele esteja (a faixa da prévia empurra o cabeçalho para baixo).
        if (abrir) document.documentElement.style.setProperty("--menu-topo", `${Math.max(0, topo.getBoundingClientRect().bottom)}px`);
        menuMovel.hidden = !abrir;
        document.body.classList.toggle("menu-aberto", abrir);
    };
    botaoMenu.addEventListener("click", () => abrirMenu(menuMovel.hidden));
    menuMovel.addEventListener("click", e => { if (e.target.closest("a")) abrirMenu(false); });
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && !menuMovel.hidden) { abrirMenu(false); botaoMenu.focus(); }
    });
    const aoRolar = () => topo.classList.toggle("rolou", window.scrollY > 10);
    window.addEventListener("scroll", aoRolar, { passive: true });
    aoRolar();

    // Destaca no menu a seção que está na tela.
    const linksMenu = [...document.querySelectorAll(".menu a")];
    if ("IntersectionObserver" in window) {
        const obs = new IntersectionObserver(entradas => {
            entradas.forEach(en => {
                if (!en.isIntersecting) return;
                linksMenu.forEach(a => a.classList.toggle("ativo", a.getAttribute("href") === "#" + en.target.id));
            });
        }, { rootMargin: "-45% 0px -50% 0px" });
        linksMenu.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) obs.observe(s); });
    }

    /* ---------- Perguntas frequentes: só uma aberta por vez ---------- */
    const botoesFaq = document.querySelectorAll(".faq-item button");
    botoesFaq.forEach(botao => {
        botao.addEventListener("click", () => {
            const abrir = botao.getAttribute("aria-expanded") !== "true";
            botoesFaq.forEach(outro => {
                outro.setAttribute("aria-expanded", "false");
                outro.closest(".faq-item").classList.remove("aberto");
            });
            botao.setAttribute("aria-expanded", String(abrir));
            botao.closest(".faq-item").classList.toggle("aberto", abrir);
        });
    });


    /* ---------- Barra de progresso da leitura ---------- */
    const barra = document.querySelector(".progresso");
    if (barra) {
        const atualizarBarra = () => {
            const alto = document.documentElement.scrollHeight - window.innerHeight;
            barra.style.setProperty("--p", alto > 0 ? Math.min(1, window.scrollY / alto).toFixed(4) : 0);
        };
        window.addEventListener("scroll", atualizarBarra, { passive: true });
        window.addEventListener("resize", atualizarBarra);
        atualizarBarra();
    }


    /* ---------- Revelar ao rolar ---------- */
    const revelar = document.querySelectorAll(".revelar");
    if (reduzMovimento || !("IntersectionObserver" in window)) {
        revelar.forEach(el => el.classList.add("visivel"));
    } else {
        const obs = new IntersectionObserver(entradas => {
            entradas.forEach(en => { if (en.isIntersecting) { en.target.classList.add("visivel"); obs.unobserve(en.target); } });
        }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
        revelar.forEach(el => obs.observe(el));
    }


    /* ---------- Botões de chamada: a animação só roda enquanto o botão está na tela ----------
       O CSS pausa tudo o que tem a classe .parada (ver .botao-destaque no styles.css). */
    const botoesDestaque = document.querySelectorAll(".botao-destaque");
    if ("IntersectionObserver" in window && botoesDestaque.length) {
        const obsBotoes = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle("parada", !en.isIntersecting)), { rootMargin: "80px" });
        botoesDestaque.forEach(b => obsBotoes.observe(b));
    }


    /* ---------- Relatos em vídeo ----------
       A capa é só uma imagem leve; o vídeo só é baixado quando a pessoa toca em "assistir" (nada carrega no início
       e nada toca sozinho com som). Um vídeo por vez: ao iniciar outro, o anterior pausa; ao sair da tela, pausa.
       No dataLayer vai só o número do vídeo (video_start), nunca o tema do relato. */
    const trilho = document.querySelector(".relatos-trilho");
    if (trilho) {
        const videos = new Set();
        const pausarOutros = atual => videos.forEach(v => { if (v !== atual && !v.paused) v.pause(); });
        const obsVideo = "IntersectionObserver" in window
            ? new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting && !en.target.paused) en.target.pause(); }), { threshold: .25 })
            : null;

        trilho.querySelectorAll(".relato-play").forEach(botao => {
            botao.addEventListener("click", () => {
                const video = document.createElement("video");
                video.src = botao.dataset.video;
                video.poster = botao.querySelector("img").currentSrc || botao.querySelector("img").src;
                video.controls = true;
                video.playsInline = true;
                video.setAttribute("playsinline", "");
                video.preload = "auto";
                video.setAttribute("aria-label", botao.getAttribute("aria-label").replace(/^Assistir ao /, ""));
                video.addEventListener("play", () => pausarOutros(video));
                videos.add(video);
                if (obsVideo) obsVideo.observe(video);
                botao.replaceWith(video);
                video.closest(".relato").classList.add("tocando");
                const tentativa = video.play();
                if (tentativa && tentativa.catch) tentativa.catch(() => {});
                video.focus({ preventScroll: true });
                if (window.ivoneTrack) window.ivoneTrack("video_start", { video_id: "relato_" + botao.dataset.relato });
            });
        });

        /* Celular e tablet: o trilho rola na horizontal; setas e contador acompanham */
        const nav = document.querySelector(".relatos-nav");
        const contador = nav && nav.querySelector("b");
        const itens = [...trilho.children];
        const atualIndice = () => {
            const centro = trilho.scrollLeft + trilho.clientWidth / 2;
            let melhor = 0, dist = Infinity;
            itens.forEach((it, i) => { const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - centro); if (d < dist) { dist = d; melhor = i; } });
            return melhor;
        };
        if (nav) {
            let quadro = 0;
            trilho.addEventListener("scroll", () => {
                cancelAnimationFrame(quadro);
                quadro = requestAnimationFrame(() => { contador.textContent = atualIndice() + 1; });
            }, { passive: true });
            nav.querySelectorAll(".relatos-seta").forEach(seta => seta.addEventListener("click", () => {
                const alvo = itens[Math.max(0, Math.min(itens.length - 1, atualIndice() + Number(seta.dataset.dir)))];
                trilho.scrollTo({ left: alvo.offsetLeft - (trilho.clientWidth - alvo.offsetWidth) / 2, behavior: reduzMovimento ? "auto" : "smooth" });
            }));
        }
    }

    /* ---------- Prévia: mostrar/ocultar marcadores de rascunho e pendência ---------- */
    const alternar = document.querySelector(".previa-alternar");
    if (alternar) {
        alternar.addEventListener("click", () => {
            const ocultar = document.body.classList.toggle("sem-marcadores");
            alternar.setAttribute("aria-pressed", String(!ocultar));
            alternar.querySelector("span").textContent = ocultar ? "mostrar marcadores" : "ocultar marcadores";
        });
    }

    const ano = document.querySelector("[data-ano]");
    if (ano) ano.textContent = new Date().getFullYear();
})();
/* Avaliações do Google (Elfsight): o serviço externo só carrega quando a pessoa
   clica em "Ver avaliações aqui" ou já aceitou cookies de marketing. Sem isso,
   nada de terceiros é baixado e a página mostra só o botão e o link do Google. */
(function () {
    "use strict";
    const painel = document.querySelector("[data-avaliacoes]");
    if (!painel) return;
    const alvo = painel.querySelector("[data-avaliacoes-alvo]");
    const aviso = painel.querySelector("[data-avaliacoes-aviso]");
    const botao = painel.querySelector("[data-avaliacoes-ver]");
    const ID_WIDGET = "981624e4-56cd-483f-ab3b-7f18d979d6aa";
    let carregado = false;

    function carregar() {
        if (carregado) return;
        carregado = true;
        const app = document.createElement("div");
        app.className = `elfsight-app-${ID_WIDGET}`;
        app.setAttribute("data-elfsight-app-lazy", "");
        alvo.appendChild(app);
        alvo.hidden = false;
        aviso.hidden = true;
        painel.classList.add("avaliacoes-ativo");
        const script = document.createElement("script");
        script.src = "https://elfsightcdn.com/platform.js";
        script.async = true;
        document.head.appendChild(script);
        if (window.dataLayer) window.dataLayer.push({ event: "avaliacoes_google_carregadas" });
    }

    botao.addEventListener("click", carregar);
    const escolha = window.ivoneConsent && window.ivoneConsent.ler();
    if (escolha && escolha.m) carregar();
    document.addEventListener("ivone:consent", evento => { if (evento.detail && evento.detail.m) carregar(); });
})();
