# Site da Dra. Ivone Dantas (fisioterapia para dor de cabeça e enxaqueca, Aracaju/SE)

Página estática (HTML, CSS e JS puro), prefixo `ivone`. **Prévia 1, não publicada** (`noindex, nofollow`). Nada vai ao ar sem aprovação do Felipe.

## Pendências de conteúdo (aparecem como `[PENDENTE]` no site)
1. ~~Número do WhatsApp~~: (79) 99684-7699, confirmado pelo Felipe em 07/12/2026. Falta só saber se o número de Itabaiana, (79) 99990-6290, deve aparecer.
2. ~~Registro~~: CREFITO-17 261713-F confirmado pela Dra. (respostas da Dra. Ivone, 11/12/2026). Não tem título de especialista: o site não usa "especialista".
3. ~~Razão social e CNPJ~~: atende como pessoa física, sem CNPJ (respostas da Dra. Ivone, 11/12/2026).
4. ~~DTM~~: atende (respostas da Dra. Ivone, 11/12/2026). Falta confirmar outros recursos (zumbido, TENS, terapia manual).
5. ~~Avaliação~~: cerca de 60 minutos; evolução com questionários validados e diário de cefaleia (respostas da Dra. Ivone, 11/12/2026).
6. Aracaju: Neo Office Jardins, 8º andar, sala 803 (confirmado). A Clínica Vallenci funciona nesse mesmo endereço (confirmado pelo Felipe em 12/12/2026). Horários: terça 13h–20h; quarta 9h–13h e 14h–18h; quinta 13h–19h, com agendamento (publicados).
7. Online (Google Meet), convênio (particular, com recibo e reembolso pelo plano) e crianças (a partir de 7 anos) confirmados (respostas da Dra. Ivone, 11/12/2026). **Falta:** encaminhamento médico e validar os textos "A fisioterapia ajuda em enxaqueca?" e "A enxaqueca tem cura?".
8. ~~Anos e tempo de atuação~~: graduação 2018, mestrado 2021, pós em Dor 2024, doutorado 2025; atua desde 2018 (respostas da Dra. Ivone, 11/12/2026).
9. História de origem autorizada (respostas da Dra. Ivone, 11/12/2026). Galeria de congressos publicada em 12/12/2026 (9 fotos em carrossel; eventos e anos informados pela Dra.), com palestras, mídia, reconhecimento e todas as publicações. **Falta:** nome e ano dos eventos das fotos "Mesa de debate" e "Congresso", a 2ª foto do CBDor 2025 (não chegou) e a data da revisão do conteúdo pela Dra.
10. Data da revisão do conteúdo (linha "Conteúdo revisado pela Dra. Ivone…" sob as dúvidas).
    Também validar: as respostas de "Dói? Vai estalar o pescoço?" e "A enxaqueca tem cura?" (padrões vindos da pesquisa de referências).
11. Domínio, ID do GTM e licença web das fontes da marca.
12. Relatos em vídeo (seção "Relatos"): arquivar, fora deste repositório, a autorização escrita de cada pessoa que aparece. Só o vídeo 01 traz na imagem a menção ao Termo de Consentimento (30/09/2025). Pontos a conferir com a Dra.:
    - 02: mostra o perfil de Instagram da paciente e um pedido de encomenda de panetones (propaganda de terceiro dentro do relato). Manter assim ou pedir uma versão cortada?
    - 03: a mãe diz o nome do filho (criança) e mostra o perfil dela. Confirmar que a autorização cobre o nome da criança.
    - 04: mostra o perfil do paciente e cita um protocolo do consultório. Confirmar que o paciente autorizou o uso no site e em anúncios.
    - Conferir a norma do COFFITO/CREFITO sobre depoimentos (o Felipe assumiu essa conferência em 09/12/2026).
13. Avaliações do Google (Elfsight): o Felipe confirmar a norma do COFFITO/CREFITO sobre exibir avaliações de pacientes (a exceção de 09/12 vale só para "Relatos") e a nota/"excelente" do widget; conferir o limite de visualizações do plano do Elfsight (o gratuito é baixo e mantém o selo) antes de rodar anúncios.

## Seções
Topo (retrato e identificação) · régua de credenciais · para quem é · como funciona (a seção "como a fisioterapia entra" foi unificada a ela, por redundância, e o quadro "o que não substitui" foi removido, a pedido do Felipe) · relatos (4 vídeos e 2 mensagens de pacientes) · quem é a Dra. Ivone (formação, publicações, eventos) · avaliações do Google (widget Elfsight, carregado só quando a pessoa clica em "Ver avaliações aqui" ou já aceitou cookies de marketing) · onde atende · dúvidas · quando procurar um médico · chamada final · rodapé.

## Identidade
Marinho `#15374F`, vinho `#6B242F` (botões), sálvia `#8B9C8A`, azul acinzentado `#8798A9` (só ornamento), neve `#F2F0EA` (fundo). Marcellus + Figtree (equivalentes; fontes da marca aguardam licença web). Motivo: moldura em "folha" e o símbolo da marca em marca-d'água. Ver `docs/matriz-de-diferenciacao.md`.

## Onde mexer
- WhatsApp e origem do visitante: tudo em `whatsapp.js` (usado por `index.html` e `links.html`). Os botões (`data-wa`) têm no HTML o link da Tintim (sem formulário). O script identifica o canal pela combinação `utm_source` + `utm_medium` (e `gclid`/`gbraid`/`wbraid` = Google Ads), guarda a primeira e a última origem (sessão sempre; entre visitas só com consentimento de marketing), leva UTM, gclid e fbclid no link e envia `click_whatsapp` com `button_position` (topo, fixo, para_quem_e, sobre, locais, faq, final, links), `lead_channel`, `traffic_source`, `traffic_medium`, `traffic_campaign`, `first_touch_channel`, `last_touch_channel`, `gclid` e `fbclid`. Teste: `node ferramentas/testar-origem.js index.html`.
- Mensagem do WhatsApp por canal: a Tintim põe um código invisível dentro da mensagem para rastrear a conversa, por isso o texto é configurado na Tintim e não no site. Para cada canal com mensagem própria, crie um link rastreável na Tintim com o texto e cole em `CANAIS[canal].link` no `whatsapp.js` (vazio = link atual).
- Agrupador de links: `links.html` + `links.css`, no endereço `/links` (o GitHub Pages abre sem o `.html`). Endereços e horários repetem os do `index.html`: mudou lá, mude aqui.
- Links para cada canal: Instagram bio `https://draivonedantas.com.br/links?utm_source=instagram&utm_medium=organic&utm_campaign=bio`; Meta Ads `https://draivonedantas.com.br/?utm_source=instagram&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}`; perfil do Google `https://draivonedantas.com.br/?utm_source=google&utm_medium=organic&utm_campaign=perfil_empresa`; Google Ads `https://draivonedantas.com.br/?utm_source=google&utm_medium=cpc&utm_campaign={campaignid}` (com auto-tagging, o gclid chega sozinho).
- Rastreamento: só o GTM fica no código; GA4, Meta Pixel e Google Ads são configurados no contêiner.
- Avaliações do Google: widget Elfsight, ID em `script.js` (`ID_WIDGET`); estilo do cartão feito no painel do Elfsight.
- Relatos: vídeos e capas em `assets/relatos/` (relato-NN.mp4 em 540×960, capas relato-NN-360/540.webp); textos dos cartões no `index.html`, seção `#relatos`. Para trocar um vídeo: mesmo nome, H.264 com `+faststart`.
- Cores e fontes: `:root` no início de `styles.css`; seções do projeto no bloco "Seções do projeto".

## Para retomar o trabalho
Ler `CLAUDE.md` do manual, depois este README. Testes: `NODE_PATH=$(npm root -g) node ferramentas/revisar.js index.html /tmp/capturas` e `node ferramentas/testar-fluxos.js index.html`.

## Decisões do Felipe (07/12/2026)
- WhatsApp do site: (79) 99684-7699.
- Marca: só o símbolo + nome em texto até haver RQE ou logotipo revisado.
- Registro: CREFITO-17 261713-F, com marcador de conferência.

## Decisões do Felipe (09/12/2026)
- Seção de relatos com os 4 vídeos da pasta PACIENTES/VÍDEOS do Drive da Dra. Ivone, na ordem 01 a 04, visível no site: o Felipe confirmou que há autorização escrita de todos que aparecem.
- Das imagens da mesma pasta: entram as duas mensagens de WhatsApp (só o texto, sem nome). As duas selfies no espelho ficaram de fora desta versão (uma é usável, a outra não é adequada: roupa de praia e ambiente bagunçado).

## Duas versões do site (mesmo repositório, mesmo endereço)

- **`_completo/` = versão completa, a de trabalho.** Tem tudo, inclusive os `[PENDENTE]`. **É aqui que se edita.** O GitHub Pages (Jekyll) não publica pastas que começam com `_`, nem os arquivos listados em `_config.yml` (README, CLAUDE.md, docs, ferramentas, modulos).
- **Raiz = versão pública.** É gerada por `python3 ferramentas/gerar-publico.py`, que **remove** (não esconde) tudo o que depende de confirmação, verifica a saída e só então atualiza a raiz. Não edite os arquivos da raiz à mão: eles são sobrescritos.
- **Quando a Dra. Ivone responder:** edite `_completo/`, tire o `[PENDENTE]` correspondente, rode o script, confira e publique. O item entra sozinho na versão pública.
- **O que saiu da pública:** lista em `interno/relacao-itens-retirados.md` (gerada pelo script, nunca publicada).
- **Prévia privada em arquivo único:** `python3 ferramentas/gerar-previa-privada.py` → `interno/previa-privada-felipe.html`.
- **Testes:** `ferramentas/revisar.js index.html …` e `ferramentas/testar-fluxos.js index.html` na pública; troque por `_completo/index.html` para a completa.
- **Lançamento:** `python3 ferramentas/gerar-publico.py --indexar` tira o `noindex` e libera o `robots.txt`.
- **Atenção:** o código do repositório continua visível para quem abrir o GitHub. Quem acessa o site não vê as pendências.
