# dsh-protest-deadline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Présentation

`dsh-protest-deadline` est un plugin hors ligne pour DeepSeek Harness (DSH) qui vérifie les registres de contestations et réclamations de marchés publics (JSON / YAML) selon 7 règles (`PD-001`–`PD-007`) issues du décret n° 94 du ministère des Finances. Il contrôle la présence des dates, la chronologie contestation–réponse–réclamation, la date limite déclarée (`replyDueAt`), l'en-tête `project` et l'unicité des identifiants.

> **Avis de périmètre** : Les jours ouvrés et jours fériés variant chaque année, le plugin ne code pas en dur de délais ; `PD-003` compare uniquement à `replyDueAt` du registre et `PD-005` est ignorée par défaut (`values` vide). Les résultats signalent uniquement des incohérences de registre et ne constituent pas un avis juridique.

![Carte outil dsh-protest-deadline](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez le plugin dans DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

2. Exécutez l'échantillon inclus (`samples/quickstart/input/PD-001-unsafe.json`) :

```bash
node samples/quickstart/run.mjs --json
```

Sortie attendue : `1 issue(s) — error 0, warn 1, info 0` et `skipped: 1`.

![Sortie démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Chronologie des dates (`PD-001`, `PD-002`, `PD-004`)** : Vérifie la présence de `raisedAt` ou `replyAt` ainsi que l'ordre chronologique des étapes.
- **Comparaison d'échéance déclarée (`PD-003`)** : Vérifie que `replyAt` ne dépasse pas `replyDueAt` sans calendrier de jours fériés codé en dur.
- **Statuts autorisés et unicité (`PD-005`, `PD-006`, `PD-007`)** : Prend en charge une liste `values` par organisation, exige `project` en en-tête et vérifie l'unicité des identifiants.
- **Gravité claire et transparence `skipped`** : Distingue `warn` et `info` et journalise explicitement les règles ignorées.

## Fonctionnement

Le plugin lit un registre local JSON/YAML (ou un objet `material`) hors ligne en lecture seule, applique les 7 règles YAML et renvoie le bilan détaillé à la carte outil DSH.

![Diagramme de flux dsh-protest-deadline](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

## Commandes, outils et interface

Enregistre 1 outil en lecture seule :

| Outil | Entrée requise | Résumé de sortie |
|---|---|---|
| `protest_deadline` | `file` (chemin JSON/YAML local) ou `material` (objet) | `issueCount`, répartition (`error` / `warn` / `info`), constats et liste `skipped` |

Référence complète dans [docs/configuration.md](docs/configuration.md).

## Configuration

Prêt à l'emploi. Configurez `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` ou `timeoutMs` (défaut `120000` ms) pour activer `PD-005` ou filtrer les règles :

```yaml
dsh-protest-deadline:
  rulesFile: ./custom-protest-deadline-rules.yaml
```

Voir [docs/configuration.md](docs/configuration.md) pour tous les exemples.

## Limites de sécurité, permissions et limitations connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []` ; aucune connexion externe ni écriture sur vos fichiers.
- **Sans calendrier des jours fériés** : Ne calcule pas les délais ouvrés automatiquement ; renseignez `replyDueAt` dans le registre.
- **Hors conseil juridique** : Contrôle uniquement la structure et l'ordre des dates. Sécurité : [SECURITY.md](SECURITY.md).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Plateformes** : Windows, macOS, Linux (ESM pur, zéro dépendance runtime)

## Extensions et usage avancé

- **Statuts personnalisés** : Copiez `rules/protest-deadline.yaml`, renseignez `values` sous `PD-005` et chargez-le via `rulesFile`.
- **Dépannage** : Consultez [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## FAQ

**Pourquoi le délai de 7 jours ouvrés n'est-il pas calculé automatiquement ?**
Les jours fériés changent chaque année ; `PD-003` compare donc directement à `replyDueAt` fourni dans le registre.

**Pourquoi `PD-005` est-elle ignorée par défaut ?**
Chaque organisme utilise ses propres libellés de statut ; `values` reste vide jusqu'à configuration dans `rulesFile`.

## Écosystème et interopérabilité

S'associe à `dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract` et `dsh-tender-matrix`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

Historique dans [CHANGELOG.md](CHANGELOG.md). Licence [Apache-2.0](LICENSE).
