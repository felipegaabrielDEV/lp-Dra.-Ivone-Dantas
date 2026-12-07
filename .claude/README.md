# Skills e agentes do Claude Code

Cópia **genérica** das skills e dos agentes que funcionaram nos projetos (Nayane e Correia), sem nada de cliente ou de segmento. São o "braço de execução" do método.

## Como usar num projeto novo

```bash
mkdir -p .claude
cp -r /caminho/manual-landing-pages/claude/skills .claude/
cp -r /caminho/manual-landing-pages/claude/agents .claude/
```

Depois **ajuste, em cada arquivo copiado**, os trechos entre `[COLCHETES]`: nome do cliente, segmento, cidade, caminho dos documentos no Drive, módulo de regras de publicidade, prefixo do projeto. O `CLAUDE.md` do projeto (modelo em `templates/claude-md-do-projeto.md`) é o que dá o contexto; as skills seguem o método.

| Arquivo | Papel |
|---|---|
| `skills/briefing/SKILL.md` | Lê os 4 documentos da cliente e produz o briefing (no Drive) |
| `skills/referencias/SKILL.md` | Pesquisa concorrentes e sites-espelho |
| `skills/construir-site/SKILL.md` | Constrói o site em camadas, sobre o `starter/` |
| `skills/previa/SKILL.md` | Revisão independente, publicação com `noindex`, mensagem e rodada de ajustes |
| `agents/pesquisador.md` | Pesquisa na web com fonte e data, separando o que leu do que deduziu |
| `agents/revisor.md` | Revisão independente antes de cada prévia; só aponta, não edita |

O método completo está em `manual/`. As skills **não repetem** o manual: apontam para o capítulo certo.
