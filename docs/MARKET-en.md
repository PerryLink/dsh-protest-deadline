# Protest Deadline Check (dsh-protest-deadline)

Offline, read-only DeepSeek Harness plugin for checking government procurement protest and complaint ledgers (JSON / YAML) against 7 structural and chronology rules (`PD-001`–`PD-007`) mapped from Ministry of Finance Decree No. 94.

## When to Use

- Pre-audit review of structured inquiry, reply, and complaint registers
- Verifying chronological order across `raisedAt`, `replyAt`, complaint dates, and self-declared `replyDueAt`
- Catching missing `project` headers and duplicate protest letter IDs

## Core Capabilities

- **Chronology & Date Presence (`PD-001`, `PD-002`, `PD-004`)**: Ensures each record includes `raisedAt` or `replyAt`, replies never precede inquiries, and complaints never precede replies.
- **Self-Declared Deadline Check (`PD-003`)**: Compares `replyAt` against the ledger's own `replyDueAt` without hardcoding holiday-dependent workday counts.
- **Status Whitelist & Uniqueness (`PD-005`, `PD-006`, `PD-007`)**: Supports custom organization status enums via `rulesFile`, checks header `project`, and flags duplicate protest IDs.
- **Offline & Read-Only**: Declares `network: false`, `writes: []`, and `external: []`; never modifies source files or transmits data externally.

## Try This First

> Run the bundled sample check and tell me how many issues were found and their severity levels.

Bundled sample: `samples/quickstart/input/PD-001-unsafe.json` (expected: `1 issue(s) — error 0, warn 1, info 0`, `skipped: 1`).

## Scope Notice

Under Article 42 of MOF Decree No. 94, statutory periods are counted in working days excluding the starting day with holiday extensions. This plugin intentionally avoids hardcoding annual holiday calendars and provides ledger consistency flags only—not statutory deadline calculations or legal advice.
