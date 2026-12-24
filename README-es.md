# dsh-protest-deadline

![dsh-protest-deadline tool card](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

**Español** | [中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

Plugin de verificación de plazos de impugnación y queja en contratación pública para DeepSeek Harness (DSH), basado en el Decreto n.º 94 del Ministerio de Finanzas (vigente desde 2018-03-01, que derogó el Decreto n.º 20) y la Ley de Contratación Pública (artículos 42 y 17).

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,516** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-protest-deadline); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Qué resuelve

Los equipos de compras y licitación necesitan controlar con precisión las fechas de recepción (`raisedAt`), respuesta (`replyAt`) y vencimiento (`replyDueAt`) de las impugnaciones. `dsh-protest-deadline` verifica registros JSON/YAML con las reglas `PD-001`–`PD-007` y devuelve hallazgos estructurados.

## Instalación

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

## Inicio rápido

![dsh-protest-deadline quickstart](docs/assets/quickstart.png)

Ejecuta la muestra integrada:

```bash
node samples/quickstart/run.mjs --json
```

Con `samples/quickstart/input/PD-001-unsafe.json`, devuelve `1 issue(s) — error 0, warn 1, info 0` y `skipped: 1`.

## Cómo funciona

![dsh-protest-deadline flow](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

La herramienta `protest_deadline` recibe `file` o `material`, evalúa el conjunto de reglas `PD-001`–`PD-007` y entrega hallazgos detallados, reglas omitidas y sugerencias.

## Reglas integradas

| Regla | Descripción | Campos clave |
| --- | --- | --- |
| `PD-001`–`PD-007` | Verificación de plazos, cabecera `project`, IDs únicos de escrito y consistencia de fechas | `raisedAt`, `replyAt`, `replyDueAt`, `project` (`PD-005` con `values` vacío se omite por defecto) |

## Referencia de herramientas

| Herramienta | Parámetros | Función |
| --- | --- | --- |
| `protest_deadline` | `file` / `material` | Verifica plazos y metadatos de impugnaciones en licitaciones públicas |

## Configuración

| Clave | Predeterminado | Descripción |
| --- | --- | --- |
| `rulesFile` | — | Ruta a un archivo de reglas personalizado |
| `disabledRules` | `[]` | IDs de reglas deshabilitadas |
| `onlyRules` | `[]` | Ejecuta únicamente los IDs indicados |
| `skipNotes` | `false` | Omite notas informativas |
| `timeoutMs` | `120000` | Tiempo límite de ejecución en milisegundos |

## Limitaciones conocidas

- Verifica fechas y metadatos en el registro; no calcula automáticamente días hábiles locales ni sustituye asesoría legal.
- `PD-005` tiene `values` vacío por defecto y se omite hasta que se configure mediante `rulesFile`.
- En el ejemplo rápido se informa `skipped: 1` por los campos opcionales ausentes.

## Compatibilidad

- DeepSeek Harness (DSH): `>=0.4.0-alpha.1 <0.5.0-0`
- Node.js: `>=24.9.0 <25`
- Gestor de paquetes: `pnpm@11.7.0`

## Preguntas frecuentes

**¿Por qué `PD-005` aparece en `skipped`?**  
Porque su lista `values` está vacía de forma predeterminada; defínela en un archivo `rulesFile` personalizado para activarla.

**¿Qué marco normativo toma como referencia?**  
El Decreto n.º 94 del Ministerio de Finanzas (en vigor desde 2018-03-01, derogando el Decreto n.º 20) y la Ley de Contratación Pública, artículos 42 y 17.

## Ecosistema

Relacionado con `dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract` y `dsh-tender-matrix`. Consulta el catálogo de 99 plugins en `docs/family.md`.

## Licencia

Apache-2.0
