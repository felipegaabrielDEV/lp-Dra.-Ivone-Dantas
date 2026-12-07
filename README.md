# Site da Dra. Ivone Dantas (fisioterapia para dor de cabeça e enxaqueca, Aracaju/SE)

Página estática (HTML, CSS e JS puro), prefixo `ivone`. **Prévia 1, não publicada** (`noindex, nofollow`). Nada vai ao ar sem aprovação do Felipe.

## Pendências de conteúdo (aparecem como `[PENDENTE]` no site)
1. **Número do WhatsApp** (meta `whatsapp-number` no `index.html` e duas menções na `politica-de-privacidade.html`): sem ele, os botões abrem o WhatsApp sem destinatário.
2. Registro: conferir CREFITO-17 261713-F (há 261313-F em uma publicação) e se existe RQE. Sem RQE, não usar "especialista" (a marca tem "Especializada": rever com a designer).
3. Razão social, CNPJ e responsável técnico, se houver empresa.
4. Condições e recursos realmente atendidos (DTM, zumbido, TENS, terapia manual etc.).
5. Descrição real da avaliação: duração, o que examina, reavaliação e alta.
6. Endereços completos, salas, dias e horários (Aracaju e Itabaiana); e-mail.
7. On-line, convênio/recibo, crianças, encaminhamento médico.
8. Anos e diplomas; tempo de atuação ("+8 anos" ou "quase 10").
9. Autorização para contar a história de origem e para as fotos de congresso (fotógrafos, eventos e pessoas da plateia que aparecem).
10. Revisão da lista de sinais de alerta pela Dra.
11. Domínio, ID do GTM e licença web das fontes da marca.

## Seções
Topo (retrato e identificação) · régua de credenciais · para quem é · como a fisioterapia entra (com o que ela não substitui) · como funciona · quem é a Dra. Ivone (formação, publicações, eventos) · onde atende · dúvidas · quando procurar um médico · chamada final · rodapé.

## Identidade
Marinho `#15374F`, vinho `#6B242F` (botões), sálvia `#8B9C8A`, azul acinzentado `#8798A9` (só ornamento), neve `#F2F0EA` (fundo). Marcellus + Figtree (equivalentes; fontes da marca aguardam licença web). Motivo: moldura em "folha" e o símbolo da marca em marca-d'água. Ver `docs/matriz-de-diferenciacao.md`.

## Onde mexer
- Número do WhatsApp: meta `whatsapp-number` no `<head>` do `index.html`.
- Mensagens do WhatsApp por botão: `mensagens` em `script.js`.
- Cores e fontes: `:root` no início de `styles.css`; seções do projeto no bloco "Seções do projeto".

## Para retomar o trabalho
Ler `CLAUDE.md` do manual, depois este README. Testes: `NODE_PATH=$(npm root -g) node ferramentas/revisar.js index.html /tmp/capturas` e `node ferramentas/testar-fluxos.js index.html`.
