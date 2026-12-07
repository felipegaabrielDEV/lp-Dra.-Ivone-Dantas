---
name: previa
description: Prepara e entrega uma prévia do site para a cliente aprovar (revisão independente, conferência de publicação, link com noindex, mensagem para a cliente) e, quando ela responder, organiza e aplica a rodada de ajustes. Use quando uma etapa de construção terminar ou quando chegarem os ajustes da cliente.
---

# Prévia e rodada de ajustes

Combinado com a cliente: **prévia 1 (~50%) → ajustes → prévia 2 (~90%) → no máximo uma rodada final → lançamento.** Modelos: `templates/mensagem-previa-cliente.md` e `checklists/previa.md`.

## Entregar uma prévia

1. **Escopo da rodada.** O que não ficou pronto entra na mensagem como "na próxima prévia", nunca escondido.
2. **Revisão independente.** Chame o subagente **`revisor`** com o número da prévia. Corrija tudo que ele marcar como "bloqueia a prévia" e rode de novo até não sobrar.
3. **Conferência de publicação:** `noindex, nofollow` em todas as páginas; nada interno no código, nos comentários, nos textos alternativos nem nos commits; todo `[PENDENTE: …]` visível e no README; `revisar.js` e `testar-fluxos.js` verdes.
4. **Publicar.** Mostre à agência o que vai ao ar e só publique depois do "ok". Crie a tag `previa-N`.
5. **Mensagem para a cliente**, pronta para o WhatsApp, curta e sem jargão: o link e como abrir no celular; o que esta prévia tem e o que não tem (e por quê); o que precisamos dela, em lista numerada; como mandar os ajustes (**uma lista única, por seção, em até dois dias úteis; pode ser por áudio**); o lembrete do combinado.

## Quando os ajustes chegarem

1. Transcreva e organize por seção, numerando cada pedido.
2. Classifique cada um: **ajuste da rodada** (entra agora) · **pendência de conteúdo** (entra quando chegar) · **escopo novo** (vai à agência decidir **antes** de qualquer código) · **não recomendado** (contraria regra de publicidade, privacidade ou conversão: explique em uma frase e proponha alternativa).
3. Mostre a lista classificada à agência e aplique o que for aprovado.
4. Commit "Aplica os ajustes da prévia N" e atualize as pendências do README.
5. Depois da rodada final, pedido novo é uma **nova etapa**: aponte com gentileza.

## Prévia privada (mudança grande)

Para mudança significativa (novo bloco, nova direção visual), **não altere o projeto**: copie-o para uma pasta temporária, aplique lá, gere o arquivo único (`ferramentas/gerar-previa-privada.py`) e mostre à agência com o **antes e depois**. Só aplique ao projeto depois da aprovação. Se ela preferir o anterior, nada foi alterado.
