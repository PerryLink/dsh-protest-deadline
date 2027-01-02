# dsh-protest-deadline

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,516** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-protest-deadline); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-protest-deadline` is an offline verification plugin for DeepSeek Harness (DSH) that checks government procurement protest and complaint ledgers against Ministry of Finance Decree No. 94 (*Measures for Handling Inquiries and Complaints in Government Procurement*). Working on structured JSON/YAML ledgers, it validates date presence, inquiry-reply-complaint chronology, self-declared reply deadlines, project header metadata, and unique protest letter IDs across 7 rules.

> **Standards & Boundary Notice**: Built-in rules are verbatim-mapped from Ministry of Finance Decree No. 94 (effective 2018-03-01, repealing Decree No. 20) and cross-checked against the *Government Procurement Law*. Because Article 42 calculates deadlines in working days excluding the starting day with statutory holiday extensions and Article 17 measures complaint periods from expiry of the reply window, the plugin intentionally avoids hardcoding calendar or working day counts; `PD-003` compares against the ledger's own `replyDueAt`, and `PD-005` ships with empty `values` (skipped by default). Findings flag ledger inconsistencies only and do not constitute statutory deadline calculations or legal opinions.

![dsh-protest-deadline tool card screenshot](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/PD-001-unsafe.json`)*


2. Run the bundled sample (`samples/quickstart/input/PD-001-unsafe.json`) via chat, or execute the local verification script:

```bash
node samples/quickstart/run.mjs --json
```

Expected output on the sample: `1 issue(s) — error 0, warn 1, info 0` and `skipped: 1`.

**First-run chat prompt:** *"Audit `samples/quickstart/input/PD-001-unsafe.json` with `dsh-protest-deadline` for inquiry/reply chronology and overdue reply dates."*

![Quickstart verification output](docs/assets/quickstart.png)

## Core Capabilities

- **Protest, Reply & Complaint Chronology (`PD-001`, `PD-002`, `PD-004`)**: Verifies that every entry records at least `raisedAt` or `replyAt`, that replies never precede inquiries, and that complaints never precede replies.
- **Self-Declared Deadline Comparison (`PD-003`)**: Checks whether `replyAt` falls on or before the ledger's own `replyDueAt` without hardcoding holiday-dependent working-day offsets.
- **Status Whitelist, Header & Uniqueness (`PD-005`, `PD-006`, `PD-007`)**: Supports organization-specific status `values`, requires `project` in the header, and enforces unique protest letter IDs.
- **Graded Findings & Skip Transparency**: Distinguishes `warn` and `info` findings and logs unconfigured or inapplicable rules under `skipped`.

## How It Works

The plugin reads a local JSON/YAML protest ledger (or inline `material` object) in offline read-only mode, loads the built-in or custom YAML rule pack, evaluates all 7 date-order and ledger consistency rules deterministically, and returns graded issues and skip summaries to the DSH tool card.

![dsh-protest-deadline workflow diagram](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

## Commands, Tools & UI

The plugin registers 1 read-only tool in DeepSeek Harness and renders findings in a structured tool card:

| Tool | Required Input | Output Summary |
|---|---|---|
| `protest_deadline` | Either `file` (local JSON/YAML path) or `material` (structured object) | `issueCount`, severity breakdown (`error` / `warn` / `info`), findings, and `skipped` list |

Full parameter documentation and the 7-rule reference are in [docs/configuration.md](docs/configuration.md).

## Configuration

Chronology, self-declared deadline, header, and uniqueness checks run out of the box. Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, or `timeoutMs` (default `120000` ms) to enable organization status validation (`PD-005`) or filter active rules:

```yaml
dsh-protest-deadline:
  rulesFile: ./custom-protest-deadline-rules.yaml
```

See [docs/configuration.md](docs/configuration.md) for all options and custom YAML examples.

## Security Boundaries, Permissions & Known Limitations

- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`—no government portal connections, no ledger uploads, and no file modifications.
- **No Built-In Holiday Calendar**: Because statutory public holidays and adjusted workdays change annually, the plugin does not compute 7- or 15-working-day due dates automatically; supply `replyDueAt` in the ledger.
- **Non-Legal Scope**: Validates ledger structure and date order only; does not assess the substantive merits or admissibility of protests or complaints.
- **Security Policy**: Report security concerns via [SECURITY.md](SECURITY.md).

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Platforms**: Windows, macOS, Linux (pure ESM, zero runtime dependencies)

## Extensions & Advanced Usage

- **Organization Status Enum**: Copy `rules/protest-deadline.yaml`, populate `values` under `PD-005` with your agency's status labels, and load it via `rulesFile`.
- **End-to-End Procurement Compliance**: Combine with `dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract`, and `dsh-tender-matrix` to cover pre-bid through post-award ledger audits.
- **Troubleshooting**: See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for date parsing and field mapping tips.

## FAQ

**Why doesn't the plugin calculate the 7-working-day reply deadline automatically?**
Under Article 42 of MOF Decree No. 94, deadlines exclude the starting day and extend across statutory holidays. Because annual holiday schedules vary, the offline plugin avoids hardcoded day counts and checks against the ledger's own `replyDueAt` in `PD-003`.

**Why is `PD-005` skipped by default?**
Status labels differ across procuring entities and agencies; leaving `values` empty by default prevents false positives until configured in a custom `rulesFile`.

**Can I check a ledger containing multiple protest entries?**
Yes. Provide an array of entries in your JSON/YAML ledger; `PD-007` automatically verifies that protest letter IDs are unique across the entire file.

## Ecosystem & Interoperability

`dsh-protest-deadline` belongs to the PerryLink DeepSeek Harness plugin family and pairs with `dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract`, and `dsh-tender-matrix`. View all 99 family plugins in [docs/family.md](docs/family.md).

## Development & License

Install dependencies, build, and run the full check pipeline from the repository root:

```bash
pnpm install
pnpm run build
pnpm run check
```

Release history is maintained in [CHANGELOG.md](CHANGELOG.md). Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
