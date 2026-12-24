# dsh-protest-deadline

![dsh-protest-deadline tool card](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

**Português** | [中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

Plugin de verificação de prazos de impugnação e reclamação em licitações públicas para DeepSeek Harness (DSH), baseado no Decreto n.º 94 do Ministério das Finanças (vigente desde 2018-03-01, revogando o Decreto n.º 20) e na Lei de Compras Governamentais (artigos 42 e 17).

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,516** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-protest-deadline); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## O que resolve

Equipes de licitação e compras precisam controlar com precisão as datas de apresentação (`raisedAt`), resposta (`replyAt`) e vencimento (`replyDueAt`) das impugnações. O `dsh-protest-deadline` verifica registros JSON/YAML com as regras `PD-001`–`PD-007` e retorna achados estruturados.

## Instalação

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

## Início rápido

![dsh-protest-deadline quickstart](docs/assets/quickstart.png)

Execute a amostra incluída:

```bash
node samples/quickstart/run.mjs --json
```

Com `samples/quickstart/input/PD-001-unsafe.json`, retorna `1 issue(s) — error 0, warn 1, info 0` e `skipped: 1`.

## Como funciona

![dsh-protest-deadline flow](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

A ferramenta `protest_deadline` recebe `file` ou `material`, avalia o conjunto de regras `PD-001`–`PD-007` e retorna achados detalhados, regras ignoradas e sugestões.

## Regras integradas

| Regra | Descrição | Campos-chave |
| --- | --- | --- |
| `PD-001`–`PD-007` | Verificação de prazos, cabeçalho `project`, IDs únicos de impugnação e consistência de datas | `raisedAt`, `replyAt`, `replyDueAt`, `project` (`PD-005` com `values` vazio é ignorado por padrão) |

## Referência de ferramentas

| Ferramenta | Parâmetros | Função |
| --- | --- | --- |
| `protest_deadline` | `file` / `material` | Verifica prazos e metadados de impugnações em licitações públicas |

## Configuração

| Chave | Padrão | Descrição |
| --- | --- | --- |
| `rulesFile` | — | Caminho para um arquivo de regras personalizado |
| `disabledRules` | `[]` | IDs de regras desativadas |
| `onlyRules` | `[]` | Executa apenas os IDs indicados |
| `skipNotes` | `false` | Omite notas informativas |
| `timeoutMs` | `120000` | Tempo limite de execução em milissegundos |

## Limitações conhecidas

- Verifica datas e metadados no registro; não calcula automaticamente feriados locais nem substitui parecer jurídico.
- `PD-005` possui `values` vazio por padrão e é ignorado até que seja configurado via `rulesFile`.
- Na amostra rápida, `skipped: 1` aparece devido a campos opcionais ausentes.

## Compatibilidade

- DeepSeek Harness (DSH): `>=0.4.0-alpha.1 <0.5.0-0`
- Node.js: `>=24.9.0 <25`
- Gerenciador de pacotes: `pnpm@11.7.0`

## Perguntas frequentes

**Por que `PD-005` aparece em `skipped`?**  
Porque sua lista `values` é vazia por padrão; defina-a em um `rulesFile` personalizado para ativá-la.

**Qual referência normativa é utilizada?**  
O Decreto n.º 94 do Ministério das Finanças (vigente desde 2018-03-01, revogando o Decreto n.º 20) e a Lei de Compras Governamentais, artigos 42 e 17.

## Ecossistema

Relacionado a `dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract` e `dsh-tender-matrix`. Veja o catálogo de 99 plugins em `docs/family.md`.

## Licença

Apache-2.0
