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
        local_itabaiana: "Olá! Vim pelo site e quero agendar uma avaliação em Itabaiana.",
        local_online: "Olá! Vim pelo site e quero agendar uma avaliação online."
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

        /* Prévia muda: o cartão visível toca os primeiros segundos em loop, sem som e sem controles.
           Só um por vez, só se o aparelho não estiver em economia de dados e sem "reduzir movimento".
           O mesmo elemento vira o vídeo com som quando a pessoa toca em assistir, sem baixar duas vezes. */
        const PREVIA_SEG = 6;
        const economia = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ""));
        const podePrevia = !reduzMovimento && !economia && "IntersectionObserver" in window;
        let previaAtual = null;

        const criarVideo = botao => {
            const video = document.createElement("video");
            video.className = "relato-previa";
            video.src = botao.dataset.video;
            video.poster = botao.querySelector("img").currentSrc || botao.querySelector("img").src;
            video.playsInline = true;
            video.setAttribute("playsinline", "");
            video.muted = true;
            video.loop = true;
            video.preload = "metadata";
            video.tabIndex = -1;
            video.setAttribute("aria-hidden", "true");
            video.addEventListener("timeupdate", () => {
                if (!video.dataset.completo && video.currentTime > PREVIA_SEG) video.currentTime = 0;
            });
            botao.closest(".relato-midia").insertBefore(video, botao);
            return video;
        };

        const pararPrevia = () => {
            if (previaAtual && !previaAtual.dataset.completo) { previaAtual.pause(); previaAtual.classList.remove("visivel"); }
            previaAtual = null;
        };

        const tocarPrevia = botao => {
            if (botao.dataset.semPrevia) return;
            const video = botao._previa || (botao._previa = criarVideo(botao));
            if (video.dataset.completo) return;
            pararPrevia();
            previaAtual = video;
            const t = video.play();
            if (t && t.catch) t.catch(() => { botao.dataset.semPrevia = "1"; video.remove(); botao._previa = null; });
            video.classList.add("visivel");
        };

        if (podePrevia) {
            const obsPrevia = new IntersectionObserver(entradas => {
                const visivel = entradas.filter(e => e.isIntersecting).sort((x, y) => y.intersectionRatio - x.intersectionRatio)[0];
                if (visivel) tocarPrevia(visivel.target.querySelector(".relato-play"));
                else if (entradas.some(e => e.target.contains(previaAtual))) pararPrevia();
            }, { threshold: .72 });
            trilho.querySelectorAll(".relato").forEach(item => obsPrevia.observe(item));
        }

        trilho.querySelectorAll(".relato-play").forEach(botao => {
            botao.addEventListener("click", () => {
                const video = botao._previa || criarVideo(botao);
                video.dataset.completo = "1";
                video.loop = false;
                video.muted = false;
                video.controls = true;
                video.preload = "auto";
                video.tabIndex = 0;
                video.removeAttribute("aria-hidden");
                video.classList.add("visivel");
                video.setAttribute("aria-label", botao.getAttribute("aria-label").replace(/^Assistir ao /, ""));
                video.addEventListener("play", () => pausarOutros(video));
                videos.add(video);
                if (obsVideo) obsVideo.observe(video);
                if (previaAtual === video) previaAtual = null;
                video.currentTime = 0;
                botao.remove();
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

    /* ---------- Mensagens de pacientes: carrossel com avanço automático ----------
       Avança sozinho a cada 8 s, tempo de ler. Pausa no mouse, no foco do teclado, ao tocar/arrastar
       e quando a seção sai da tela. Nada anima para quem pede "reduzir movimento". A estrutura é só
       uma lista: para acrescentar um relato, basta mais um <li class="mensagem-item"> no index.html. */
    const blocoMsg = document.querySelector("[data-mensagens]");
    if (blocoMsg) {
        const trilhoMsg = blocoMsg.querySelector(".mensagens-trilho");
        const itensMsg = [...trilhoMsg.children];
        const pontos = blocoMsg.querySelector("[data-msg-pontos]");
        const INTERVALO = 8000;
        let relogio = null, pausado = false, naTela = true;

        const indiceMsg = () => {
            const centro = trilhoMsg.scrollLeft + trilhoMsg.clientWidth / 2;
            let melhor = 0, dist = Infinity;
            itensMsg.forEach((it, i) => { const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - centro); if (d < dist) { dist = d; melhor = i; } });
            return melhor;
        };
        const irPara = (i, suave) => {
            const alvo = itensMsg[(i + itensMsg.length) % itensMsg.length];
            trilhoMsg.scrollTo({ left: alvo.offsetLeft - trilhoMsg.offsetLeft, behavior: suave && !reduzMovimento ? "smooth" : "auto" });
        };

        itensMsg.forEach((item, i) => {
            const ponto = document.createElement("button");
            ponto.type = "button";
            ponto.className = "mensagens-ponto";
            ponto.tabIndex = -1;
            ponto.addEventListener("click", () => { irPara(i, true); reiniciar(); });
            pontos.appendChild(ponto);
        });
        const marcar = () => {
            const i = indiceMsg();
            [...pontos.children].forEach((p, n) => p.classList.toggle("ativo", n === i));
        };

        const parar = () => { clearInterval(relogio); relogio = null; };
        const rodar = () => {
            if (relogio || reduzMovimento || pausado || !naTela || itensMsg.length < 2) return;
            relogio = setInterval(() => irPara(indiceMsg() + 1, true), INTERVALO);
        };
        const reiniciar = () => { parar(); rodar(); };

        let quadroMsg = 0;
        trilhoMsg.addEventListener("scroll", () => {
            cancelAnimationFrame(quadroMsg);
            quadroMsg = requestAnimationFrame(marcar);
        }, { passive: true });

        blocoMsg.addEventListener("pointerenter", () => { pausado = true; parar(); });
        blocoMsg.addEventListener("pointerleave", () => { pausado = false; rodar(); });
        blocoMsg.addEventListener("focusin", () => { pausado = true; parar(); });
        blocoMsg.addEventListener("focusout", () => { if (!blocoMsg.contains(document.activeElement)) { pausado = false; rodar(); } });
        trilhoMsg.addEventListener("touchstart", () => { pausado = true; parar(); }, { passive: true });
        trilhoMsg.addEventListener("touchend", () => { setTimeout(() => { pausado = false; rodar(); }, 6000); }, { passive: true });

        blocoMsg.querySelectorAll("[data-msg-dir]").forEach(seta => seta.addEventListener("click", () => {
            irPara(indiceMsg() + Number(seta.dataset.msgDir), true);
            reiniciar();
        }));

        if ("IntersectionObserver" in window) {
            new IntersectionObserver(es => { naTela = es[0].isIntersecting; naTela ? rodar() : parar(); }, { threshold: .3 }).observe(blocoMsg);
        }
        document.addEventListener("visibilitychange", () => { document.hidden ? parar() : rodar(); });

        marcar();
        rodar();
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

/* Galeria de congressos em faixa contínua: as fotos passam sozinhas, devagar e
   sem parar. Com o mouse em cima, a faixa desacelera (a foto não foge do cursor)
   e a foto sob o mouse se destaca. No toque dá para arrastar; as setas empurram
   uma foto. Pausa fora da tela e com a aba oculta. Para quem pede "reduzir
   movimento", nada disso roda e fica o carrossel com setas logo abaixo. */
(function () {
    "use strict";
    const lista = document.querySelector("[data-galeria-trilho]");
    if (!lista || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const originais = [...lista.children];
    if (originais.length < 3) return;
    const galeria = lista.closest(".galeria");
    const janela = document.createElement("div");
    janela.className = "galeria-janela";
    lista.parentNode.insertBefore(janela, lista);
    janela.appendChild(lista);
    for (let k = 0; k < 2; k++) {
        originais.forEach(li => {
            const c = li.cloneNode(true);
            c.setAttribute("aria-hidden", "true");
            c.querySelectorAll("img").forEach(img => { img.alt = ""; img.loading = "lazy"; });
            lista.appendChild(c);
        });
    }
    galeria.classList.add("em-faixa");

    const barra = galeria.querySelector(".galeria-progresso i");
    const NORMAL = 58, DEVAGAR = 14;
    let larg = 1, x = 0, vel = NORMAL, alvo = NORMAL, ultimo = 0, raf = 0, naTela = false;
    let arrasto = null, empurrao = null;

    const medir = () => { larg = Math.max(1, lista.children[originais.length].offsetLeft - lista.children[0].offsetLeft); };
    const aplicar = () => {
        x = ((x % larg) + larg) % larg;
        lista.style.transform = "translate3d(" + (-x).toFixed(2) + "px,0,0)";
        if (barra) barra.style.transform = "scaleX(" + (x / larg).toFixed(4) + ")";
    };
    const quadro = t => {
        const dt = Math.min(0.05, (t - ultimo) / 1000 || 0);
        ultimo = t;
        if (empurrao) {
            const p = Math.min(1, (t - empurrao.t0) / 700);
            x = empurrao.de + empurrao.dist * (1 - Math.pow(1 - p, 3));
            if (p >= 1) empurrao = null;
        } else if (!arrasto) {
            vel += (alvo - vel) * Math.min(1, dt * 3.5);
            x += vel * dt;
        }
        aplicar();
        raf = requestAnimationFrame(quadro);
    };
    const ligar = () => { if (raf || !naTela || document.hidden) return; ultimo = performance.now(); raf = requestAnimationFrame(quadro); };
    const desligar = () => { cancelAnimationFrame(raf); raf = 0; };

    janela.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") alvo = DEVAGAR; });
    janela.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") alvo = NORMAL; });
    janela.addEventListener("pointerdown", e => {
        if (e.pointerType === "mouse") return;
        arrasto = { id: e.pointerId, x0: e.clientX, de: x, movido: false };
        empurrao = null;
    });
    janela.addEventListener("pointermove", e => {
        if (!arrasto || e.pointerId !== arrasto.id) return;
        const dx = e.clientX - arrasto.x0;
        if (!arrasto.movido && Math.abs(dx) > 6) { arrasto.movido = true; try { janela.setPointerCapture(e.pointerId); } catch (_) {} }
        if (arrasto.movido) { x = arrasto.de - dx; aplicar(); }
    });
    const soltar = e => { if (arrasto && e.pointerId === arrasto.id) { arrasto = null; vel = 0; } };
    janela.addEventListener("pointerup", soltar);
    janela.addEventListener("pointercancel", soltar);

    galeria.querySelectorAll("[data-gal-dir]").forEach(seta => seta.addEventListener("click", () => {
        empurrao = { de: x, dist: Number(seta.dataset.galDir) * (larg / originais.length), t0: performance.now() };
        vel = 0;
        ligar();
    }));

    window.addEventListener("resize", () => { const f = x / larg; medir(); x = f * larg; aplicar(); });
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(es => { naTela = es[0].isIntersecting; naTela ? ligar() : desligar(); }, { threshold: 0.1 }).observe(janela);
    } else { naTela = true; }
    document.addEventListener("visibilitychange", () => { document.hidden ? desligar() : ligar(); });
    medir();
    aplicar();
    ligar();
})();

/* Em congressos e palestras: carrossel de fotos.
   Setas e contador; avança sozinho a cada 4,5 s quando a seção está na tela e volta ao início no fim.
   Pausa no mouse, no foco do teclado e ao tocar. Nada anima para quem pede "reduzir movimento".
   Para acrescentar uma foto, basta mais um <li> na lista (o contador se ajusta). */
(function () {
    "use strict";
    const trilho = document.querySelector("[data-galeria-trilho]");
    if (!trilho) return;
    const galeria = trilho.closest(".galeria");
    if (galeria.classList.contains("em-faixa")) return;
    const itens = [...trilho.children];
    const contador = galeria.querySelector(".galeria-contador");
    const setas = [...galeria.querySelectorAll("[data-gal-dir]")];
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const INTERVALO = 4500;
    let relogio = null, pausado = false, naTela = false;

    if (contador) contador.innerHTML = "<b>1</b> de " + itens.length;
    const inicio = () => trilho.getBoundingClientRect().left + parseFloat(getComputedStyle(trilho).paddingLeft);
    const noFim = () => trilho.scrollLeft >= trilho.scrollWidth - trilho.clientWidth - 4;
    const indice = () => {
        if (noFim()) return itens.length - 1;
        const x = inicio();
        let melhor = 0, dist = Infinity;
        itens.forEach((it, i) => { const d = Math.abs(it.getBoundingClientRect().left - x); if (d < dist) { dist = d; melhor = i; } });
        return melhor;
    };
    const irPara = i => {
        const alvo = itens[Math.max(0, Math.min(itens.length - 1, i))];
        trilho.scrollTo({ left: trilho.scrollLeft + alvo.getBoundingClientRect().left - inicio(), behavior: reduz ? "auto" : "smooth" });
    };
    const avancar = dir => {
        if (dir > 0 && noFim()) return irPara(0);
        irPara(indice() + dir);
    };
    const marcar = () => {
        const i = indice();
        if (contador) contador.firstChild.textContent = i + 1;
        const cabe = trilho.scrollWidth <= trilho.clientWidth + 4;
        galeria.querySelector(".galeria-nav").hidden = cabe;
    };

    const parar = () => { clearInterval(relogio); relogio = null; };
    const rodar = () => {
        if (relogio || reduz || pausado || !naTela) return;
        relogio = setInterval(() => avancar(1), INTERVALO);
    };
    const reiniciar = () => { parar(); rodar(); };

    let quadro = 0;
    trilho.addEventListener("scroll", () => { cancelAnimationFrame(quadro); quadro = requestAnimationFrame(marcar); }, { passive: true });
    window.addEventListener("resize", marcar);
    setas.forEach(seta => seta.addEventListener("click", () => { avancar(Number(seta.dataset.galDir)); reiniciar(); }));
    trilho.addEventListener("pointerenter", () => { pausado = true; parar(); });
    trilho.addEventListener("pointerleave", () => { pausado = false; rodar(); });
    trilho.addEventListener("focusin", () => { pausado = true; parar(); });
    trilho.addEventListener("focusout", () => { pausado = false; rodar(); });
    trilho.addEventListener("touchstart", () => { pausado = true; parar(); }, { passive: true });
    trilho.addEventListener("touchend", () => { setTimeout(() => { pausado = false; rodar(); }, 6000); }, { passive: true });
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(es => { naTela = es[0].isIntersecting; naTela ? rodar() : parar(); }, { threshold: .35 }).observe(trilho);
    }
    document.addEventListener("visibilitychange", () => { document.hidden ? parar() : rodar(); });
    marcar();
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
