/* Módulo de equipe: escreve "Quem atende" em cada serviço a partir das fichas da equipe.
   A fonte é o bloco da EQUIPE no index.html: cada ficha tem data-nome e data-areas (ex.: "area-a area-b").
   Cada cartão de serviço (data-servico) recebe a lista de quem atende. Sem ninguém confirmado, mostra a pendência.
   Sem JavaScript, o cartão mantém o link para a seção da equipe (o HTML já é legível sem este script).
   Cole dentro do (function () { … })() do script.js. */
const membros = [...document.querySelectorAll("[data-membro]")]
    .map(m => ({ nome: (m.dataset.nome || "").trim(), areas: (m.dataset.areas || "").split(/\s+/).filter(Boolean) }))
    .filter(m => m.nome && m.areas.length);
document.querySelectorAll("[data-servico]").forEach(cartao => {
    const alvo = cartao.querySelector("[data-quem-atende]");
    if (!alvo) return;
    const nomes = membros.filter(m => m.areas.includes(cartao.dataset.servico)).map(m => m.nome);
    alvo.textContent = "";
    const rotulo = document.createElement("strong");
    rotulo.textContent = "Quem atende: ";
    alvo.appendChild(rotulo);
    if (nomes.length) {
        const link = document.createElement("a");
        link.href = "#equipe";
        link.textContent = nomes.join(", ");
        alvo.appendChild(link);
    } else {
        const pend = document.createElement("span");
        pend.className = "pendente";
        pend.textContent = "[PENDENTE: profissionais desta área]";
        alvo.appendChild(pend);
    }
});
