# Módulo de equipe

Para empresas e clínicas com mais de uma pessoa atendendo: mostra **quem atende o quê**, sem inventar nada.

| Arquivo | Para quê |
|---|---|
| `equipe.html` | Bloco da seção, com um comentário explicando onde mexer, e o trecho para o cartão de serviço |
| `equipe.css` | Estilo das fichas, ligadas por um fio, e do cabeçalho do bloco. Cole no `styles.css` |
| `equipe.js` | Escreve "Quem atende" em cada serviço a partir de `data-areas`. Cole no `script.js` |

## Regras (vieram do projeto de fisioterapia e valem para outros segmentos de saúde)

1. Cada ficha só entra com **nome, função e registro profissional** confirmados; sem os três, não entra.
2. **"Especialista" só com título e registro em nome da pessoa.** Use "área de atuação", nunca "especialidade".
3. A foto só entra com **autorização escrita da própria pessoa**. Sem ela, o círculo neutro (`.membro-sem-foto`).
4. É vedado deixar o nome de alguém no quadro de um serviço em que não trabalha: só entra quem atende de verdade.
5. A equipe fica **num bloco único** do HTML, fácil de editar. Quem atende cada serviço vem de `data-areas`, não de texto à mão.
6. Dado que falta fica visível como `[PENDENTE: …]` e entra no README.
7. Confirme com o conselho profissional como exibir o registro da pessoa e da empresa antes do lançamento ([manual/15](../../../manual/15-conteudo-e-conformidade.md)).
