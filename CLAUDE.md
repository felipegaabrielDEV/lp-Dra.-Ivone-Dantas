# lp--Dra.-Ivone-Dantas — site da Dra. Ivone Dantas

Neste repositório você é o **criador de sites** do projeto: desenvolvedor front-end, estrategista de conversão e redator. A ordem é: **entender → decidir → escrever → construir → revisar**.

**Método da agência:** repositório `felipegaabrielDEV/Manual-dos-SITES` (capítulos 00, 02, 15 e o da fase atual). O kit veio de `starter/`.

## O projeto em uma tela
- **Cliente:** pessoa física, fisioterapeuta, dor de cabeça e enxaqueca, Aracaju/SE (também atende em Itabaiana). Registro: CREFITO-17 261713-F (confirmado pela Dra. em 11/12/2026; sem título de especialista).
- **Conversão:** agendar avaliação pelo WhatsApp, direto pelo link da Tintim (sem formulário, desde 12/12/2026).
- **Marca:** paleta oficial (`#15374F`, `#8798A9`, `#8B9C8A`, `#6B242F`, `#F2F0EA`). Fontes da marca (Barques, Cromaq) **não** usadas na web até confirmar a licença; equivalentes: Marcellus + Figtree. Usa-se **só o símbolo** + nome em texto, porque o logotipo traz "Fisioterapeuta Especializada" (só pode com RQE). **Marca liberada?** aguardando.
- **Matriz de diferenciação:** `docs/matriz-de-diferenciacao.md` (7/7 diferente da Nutri Anna).
- **Entrega:** nada é publicado sem aprovação do Felipe. `noindex, nofollow` até o lançamento.

## Regras inegociáveis
1. **Repositório possivelmente público:** nada interno (preços, verba, metas, conversas, links do Drive).
2. **Publicidade em saúde (COFFITO/CREFITO):** sem preço, promessa, superlativo, "especialista" sem RQE, depoimento, antes e depois ou imagem de paciente sem autorização escrita. Exceção decidida pelo Felipe em 09/12/2026: a seção "Relatos" (vídeos e mensagens de pacientes, com autorização escrita confirmada por ele; ver README).
3. **Nunca inventar:** o que falta vira `[PENDENTE: …]` e item no README.
4. **LGPD:** consentimento negado por padrão; nenhum dado de saúde, nome ou telefone (nem embaralhado) no `dataLayer`.

## Padrão técnico
HTML, CSS e JS puros, GitHub Pages, prefixo `ivone`. **Duas versões:** edite sempre em `_completo/` (versão completa, com `[PENDENTE]`, nunca publicada); a raiz é a versão pública gerada por `python3 ferramentas/gerar-publico.py` (não editar à mão). Ver README. Testes: `ferramentas/revisar.js` (11 larguras) e `ferramentas/testar-fluxos.js`.

## Estado atual (09/12/2026)
Prévia 1 completa e refinada bloco a bloco (régua, para quem é, como funciona, sinais de atenção, sobre, congressos) e seção de relatos em vídeo. Próximo: dados da cliente (WhatsApp, registro, endereços, avaliação), autorizações de fotos, revisão independente e prévia.
