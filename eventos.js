(function () {
    "use strict";
    const dataLayer = window.dataLayer = window.dataLayer || [];

    const uuid = () => (window.crypto && crypto.randomUUID && crypto.randomUUID()) ||
        "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
            const r = Math.random() * 16 | 0;
            return (c === "x" ? r : (r & 3 | 8)).toString(16);
        });

    window.ivoneTrack = (evento, params = {}) => {
        const eventId = uuid();
        dataLayer.push({ event: evento, event_id: eventId, ...params });
        return eventId;
    };

    /* Seção vista: metade da seção (ou da tela, se a seção for maior) visível por 1 segundo, uma vez por visita.
       Para medir outra seção, acrescente aqui o seletor e o nome. */
    const secoes = [
        { seletor: "#situacoes", nome: "situacoes" },
        { seletor: "#como-funciona", nome: "como_funciona" },
        { seletor: "#relatos", nome: "relatos" },
        { seletor: "#sobre", nome: "sobre" },
        { seletor: "#avaliacoes", nome: "avaliacoes" },
        { seletor: "#locais", nome: "locais" },
        { seletor: "#duvidas", nome: "duvidas" }
    ];
    if (!("IntersectionObserver" in window)) return;

    secoes.forEach(({ seletor, nome }) => {
        const el = document.querySelector(seletor);
        if (!el) return;
        let timer = null;
        const obs = new IntersectionObserver(entradas => entradas.forEach(en => {
            const base = Math.min(en.boundingClientRect.height, window.innerHeight) || 1;
            const visivel = en.isIntersecting && en.intersectionRect.height / base >= .5;
            if (visivel && !timer) {
                timer = setTimeout(() => { obs.disconnect(); window.ivoneTrack("section_view", { section_name: nome }); }, 1000);
            } else if (!visivel && timer) {
                clearTimeout(timer);
                timer = null;
            }
        }), { threshold: [0, .25, .5, .75, 1] });
        obs.observe(el);
    });
})();
