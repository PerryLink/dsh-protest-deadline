# dsh-protest-deadline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura

## Visão geral

`dsh-protest-deadline` é um plugin offline para DeepSeek Harness (DSH) que verifica registros de impugnações e reclamações de compras públicas (JSON / YAML) segundo 7 regras (`PD-001`–`PD-007`) mapeadas do Decreto n.º 94 do Ministério das Finanças. Ele valida presença de datas, cronologia impugnação–resposta–reclamação, prazo autodeclarado (`replyDueAt`), cabeçalho `project` e unicidade de códigos.

> **Aviso de escopo**: Como feriados e dias úteis mudam anualmente, o plugin não fixa contagem de dias; `PD-003` compara apenas contra o `replyDueAt` do registro e `PD-005` vem vazio por padrão (`skipped`). O resultado é apenas uma verificação de consistência, não parecer jurídico.

![Cartão de ferramenta dsh-protest-deadline](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

## Início rápido

1. Instale o plugin no DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

2. Execute a amostra incluída (`samples/quickstart/input/PD-001-unsafe.json`):

```bash
node samples/quickstart/run.mjs --json
```

Saída esperada: `1 issue(s) — error 0, warn 1, info 0` e `skipped: 1`.

![Saída do início rápido](docs/assets/quickstart.png)

## Recursos principais

- **Cronologia de datas (`PD-001`, `PD-002`, `PD-004`)**: Confirma presença de `raisedAt` ou `replyAt` e ordem cronológica entre impugnação, resposta e reclamação.
- **Comparação com prazo declarado (`PD-003`)**: Verifica se `replyAt` está dentro de `replyDueAt` sem calendários fixos.
- **Lista de status e unicidade (`PD-005`, `PD-006`, `PD-007`)**: Suporta `values` personalizados, exige `project` no cabeçalho e checa IDs únicos.
- **Severidade clara e transparência de `skipped`**: Distingue `warn` e `info` e lista regras ignoradas.

## Como funciona

Lê um registro local JSON/YAML (ou `material` inline) em modo offline somente leitura, avalia as 7 regras YAML e retorna achados e regras ignoradas no cartão do DSH.

![Diagrama de fluxo dsh-protest-deadline](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura:

| Ferramenta | Entrada obrigatória | Resumo de saída |
|---|---|---|
| `protest_deadline` | `file` (caminho JSON/YAML local) ou `material` (objeto) | `issueCount`, contagem (`error` / `warn` / `info`), achados e lista `skipped` |

Veja todos os parâmetros em [docs/configuration.md](docs/configuration.md).

## Configuração

Pronto para uso imediato. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (padrão `120000` ms) conforme necessário:

```yaml
dsh-protest-deadline:
  rulesFile: ./custom-protest-deadline-rules.yaml
```

Veja exemplos completos em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`; sem acesso à rede nem alteração de arquivos.
- **Sem calendário de feriados**: Não calcula prazos em dias úteis automaticamente; informe `replyDueAt` no registro.
- **Escopo não jurídico**: Valida apenas estrutura e ordem de datas. Segurança em [SECURITY.md](SECURITY.md).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS, Linux (ESM puro, zero dependências de runtime)

## Extensões e uso avançado

- **Status da organização**: Copie `rules/protest-deadline.yaml`, preencha `values` em `PD-005` e carregue via `rulesFile`.
- **Solução de problemas**: Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## Perguntas frequentes

**Por que não calcula automaticamente o prazo de 7 dias úteis?**
Os feriados variam anualmente; `PD-003` compara diretamente contra `replyDueAt` fornecido no registro.

**Por que `PD-005` é ignorada por padrão?**
Cada órgão utiliza nomes de status próprios; `values` inicia vazio até ser definido em `rulesFile`.

## Ecossistema e interoperabilidade

Integra-se com `dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract` e `dsh-tender-matrix`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

Histórico em [CHANGELOG.md](CHANGELOG.md). Licença [Apache-2.0](LICENSE).
