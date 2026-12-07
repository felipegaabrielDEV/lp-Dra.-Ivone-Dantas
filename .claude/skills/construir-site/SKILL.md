---
name: construir-site
description: Constrói o site do cliente em camadas (identidade, textos, estrutura, interações, formulário, rastreamento e publicação), sobre o kit inicial do método. Use quando o briefing estiver pronto, ou para continuar a construção entre uma prévia e outra.
---

# Construir o site

Leia antes: o `CLAUDE.md` do projeto, o briefing no Drive, `docs/referencias.md` e, no repositório do método, os capítulos `04` a `07`, `10` e o `checklists/entrega.md`. O kit inicial é `starter/` (já traz consentimento, formulário, eventos, política, 404 e ferramentas, **testados**).

## 0. Antes de escrever código

Confira e liste o que falta, sem travar o que já dá para fazer: briefing decidido; marca (logotipo, cores, fontes e se foram **liberados**); equipe (fichas, se houver); fotos reais e autorizações; dados (WhatsApp, endereço ou região, horários, convênios, Instagram, domínio); o que pode ser publicado. O que faltar vira `[PENDENTE: …]` no lugar certo e entra na lista do README.

## 1. Preparar o projeto a partir do kit

1. Copie `starter/` para a raiz do projeto; copie `claude/` para `.claude/`.
2. **Troque o prefixo do projeto** (`site` → `[prefixo]`) em todos os pontos listados em `manual/04`; rode `ferramentas/testar-fluxos.js` (ajustando as chaves).
3. Preencha o `CLAUDE.md` e o README a partir dos modelos.

## 2. Identidade

Preencha a **matriz de diferenciação** (≥ 3 eixos diferentes do projeto anterior). Defina os tokens em `:root` (cores a partir da marca, contraste medido), o par de fontes e o motivo da marca (`manual/08`). Se a fonte da marca ainda não chegou, use equivalentes do Google Fonts e **avise**. Nunca reaproveite paleta, fontes, fotos ou textos de outro cliente.

## 3. Textos primeiro

Escreva o texto de cada seção a partir do briefing **antes** de desenhar. Para o topo, proponha três títulos com abordagens diferentes (sinal, causa, resultado de rotina) e recomende um. Regras: frases curtas, palavras do público; cada seção responde a uma pergunta do visitante; toda afirmação é verificável; **nada de superlativo ou promessa**; CTA com verbo e benefício.

## 4. Prévia 1 (~50%)

Página inicial completa e navegável no celular: menu → topo → [seções do briefing] → FAQ → chamada final → rodapé; identidade aplicada, textos da primeira versão, botões do WhatsApp com `data-wa`/`data-wa-origin`, marcadores `[PENDENTE]`. `noindex` obrigatório.

## 5. Prévia 2 (~90%)

Ajustes da prévia 1 e o restante do padrão: formulário, eventos, GTM com consentimento, política, 404, dados para o Google, imagem de compartilhamento, `sitemap.xml`, README completo, guia do GTM.

## 6. Lançamento

Depois da aprovação final: `checklists/lancamento.md`.

## A cada bloco pronto

1. Rode `ferramentas/revisar.js` (11 larguras) e **olhe as capturas de cada seção**, no celular e no computador. O celular é projetado junto, não adaptado depois.
2. Rode `ferramentas/testar-fluxos.js`.
3. Rode a busca de termos proibidos (`manual/15`).
4. Se a mudança for **grande**, faça uma **prévia privada numa cópia** antes de aplicar.
5. Commit em português, uma mudança por commit.
6. **Ao fechar o bloco**, atualize `CLAUDE.md`, README e Drive, todos de uma vez, e anote lições em `manual/17`.
