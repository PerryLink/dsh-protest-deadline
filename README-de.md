# dsh-protest-deadline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Offline-Plugin nur zum Lesen

## Überblick

`dsh-protest-deadline` ist ein Offline-Prüfplugin für DeepSeek Harness (DSH), das strukturierte Einspruchs- und Beschwerderegister der öffentlichen Beschaffung (JSON / YAML) anhand von 7 Regeln (`PD-001`–`PD-007`) nach Finanzministeriums-Verordnung Nr. 94 prüft: Datumsangaben, zeitliche Reihenfolge von Einspruch, Antwort und Beschwerde, Abgleich mit `replyDueAt`, Kopfzeilenfeld `project` und Eindeutigkeit der Einspruchs-IDs.

> **Hinweis zu Grenzen**: Da gesetzliche Feiertage jährlich variieren, berechnet das Plugin keine Werktagsfristen fest; `PD-003` vergleicht ausschließlich gegen das im Register angegebene `replyDueAt`, und `PD-005` bleibt mangels `values` standardmäßig `skipped`. Ergebnisse dienen nur der Registerkonsistenz und stellen keine Rechtsberatung dar.

![dsh-protest-deadline Tool-Karte](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DeepSeek Harness installieren:

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

2. Mitgeliefertes Beispiel (`samples/quickstart/input/PD-001-unsafe.json`) ausführen:

```bash
node samples/quickstart/run.mjs --json
```

Erwartete Ausgabe: `1 issue(s) — error 0, warn 1, info 0` sowie `skipped: 1`.

![Schnellstart-Ausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **Zeitliche Reihenfolge (`PD-001`, `PD-002`, `PD-004`)**: Prüft Vorhandensein von `raisedAt` oder `replyAt` sowie korrekte Chronologie.
- **Abgleich mit deklarierter Frist (`PD-003`)**: Prüft, ob `replyAt` nicht nach `replyDueAt` liegt, ohne fest codierten Feiertagskalender.
- **Status-Allowlist & Eindeutigkeit (`PD-005`, `PD-006`, `PD-007`)**: Unterstützt eigene Statuswerte (`values`), prüft `project` im Header und erkennt doppelte IDs.
- **Transparente Schweregrade & `skipped`-Protokoll**: Trennt `warn` und `info` und listet übersprungene Regeln explizit auf.

## Funktionsweise

Das Plugin liest lokale JSON/YAML-Register (oder ein Inline-`material`-Objekt) offline und schreibgeschützt ein, wertet die 7 YAML-Regeln aus und liefert Befunde samt `skipped`-Übersicht an die DSH-Tool-Karte.

![dsh-protest-deadline Ablaufdiagramm](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

## Befehle, Tools und Oberfläche

Registriert 1 schreibgeschütztes Tool:

| Tool | Pflichteingabe | Ausgabeübersicht |
|---|---|---|
| `protest_deadline` | `file` (lokaler JSON/YAML-Pfad) oder `material` (Objekt) | `issueCount`, Zählung (`error` / `warn` / `info`), Befunde und `skipped`-Liste |

Vollständige Referenz in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Sofort einsatzbereit. Über `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` oder `timeoutMs` (Standard `120000` ms) lassen sich eigene Statuswerte (`PD-005`) oder Regelfilter festlegen:

```yaml
dsh-protest-deadline:
  rulesFile: ./custom-protest-deadline-rules.yaml
```

Alle Optionen siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Offline & schreibgeschützt**: `network: false`, `writes: []`, `external: []` — keine Netzwerkzugriffe und keine Dateiänderungen.
- **Kein Feiertagskalender**: Keine automatische Berechnung von 7- oder 15-Werktagsfristen; `replyDueAt` muss im Register stehen.
- **Keine Rechtsberatung**: Prüft nur Struktur und Datumsreihenfolge. Sicherheitshinweise in [SECURITY.md](SECURITY.md).

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Plattformen**: Windows, macOS, Linux (reines ESM, null Laufzeitabhängigkeiten)

## Erweiterungen und fortgeschrittene Nutzung

- **Eigene Statuswerte**: `rules/protest-deadline.yaml` kopieren, `values` unter `PD-005` ergänzen und über `rulesFile` laden.
- **Fehlerbehebung**: Siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Warum wird die 7-Werktagsfrist nicht automatisch berechnet?**
Da gesetzliche Feiertage jährlich wechseln, vergleicht `PD-003` gezielt mit dem im Register geführten Feld `replyDueAt`.

**Warum wird `PD-005` standardmäßig übersprungen?**
Statusbezeichnungen unterscheiden sich je Organisation; `values` bleibt leer, bis eine eigene `rulesFile` konfiguriert wird.

## Ökosystem und Interoperabilität

Kombiniert sich mit `dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract` und `dsh-tender-matrix`. Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

Änderungshistorie in [CHANGELOG.md](CHANGELOG.md). Lizenz: [Apache-2.0](LICENSE).
