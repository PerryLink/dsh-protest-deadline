# dsh-protest-deadline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión de solo lectura

## Descripción general

`dsh-protest-deadline` es un complemento sin conexión para DeepSeek Harness (DSH) que verifica registros de impugnaciones y quejas de contratación pública (JSON / YAML) frente a 7 reglas (`PD-001`–`PD-007`) basadas en el Decreto n.º 94 del Ministerio de Finanzas. Comprueba presencia de fechas, cronología impugnación–respuesta–queja, comparación con la fecha límite declarada (`replyDueAt`), encabezado `project` y unicidad de identificadores.

> **Aviso de alcance**: Dado que los días hábiles y festivos varían cada año, el complemento no codifica días fijos; `PD-003` compara contra `replyDueAt` del propio registro y `PD-005` se omite por defecto al tener `values` vacío. Los hallazgos son comprobaciones de consistencia del registro y no constituyen asesoramiento legal.

![Tarjeta de herramienta dsh-protest-deadline](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala el complemento en DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

2. Ejecuta la muestra incluida (`samples/quickstart/input/PD-001-unsafe.json`):

```bash
node samples/quickstart/run.mjs --json
```

Salida esperada: `1 issue(s) — error 0, warn 1, info 0` y `skipped: 1`.

![Salida de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Cronología de fechas (`PD-001`, `PD-002`, `PD-004`)**: Verifica que cada entrada tenga `raisedAt` o `replyAt` y que respuestas y quejas respeten el orden temporal.
- **Comparación con límite declarado (`PD-003`)**: Comprueba si `replyAt` está dentro de `replyDueAt` sin calendarios de festivos fijos.
- **Lista blanca de estados y unicidad (`PD-005`, `PD-006`, `PD-007`)**: Admite estados personalizados (`values`), exige `project` en cabecera y detecta IDs duplicados.
- **Severidad clara y omisiones explícitas**: Separa `warn` e `info` y registra las reglas no aplicables en `skipped`.

## Cómo funciona

Lee un registro JSON/YAML local (o `material` en línea) en modo de solo lectura sin red, evalúa las 7 reglas YAML y devuelve el resumen y las omisiones a la tarjeta de DSH.

![Diagrama de flujo dsh-protest-deadline](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura:

| Herramienta | Entrada requerida | Resumen de salida |
|---|---|---|
| `protest_deadline` | `file` (ruta JSON/YAML local) o `material` (objeto) | `issueCount`, desglose (`error` / `warn` / `info`), hallazgos y lista `skipped` |

Consulta [docs/configuration.md](docs/configuration.md) para ver parámetros y las 7 reglas.

## Configuración

Funciona sin configuración adicional. Puedes ajustar `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` o `timeoutMs` (predeterminado `120000` ms):

```yaml
dsh-protest-deadline:
  rulesFile: ./custom-protest-deadline-rules.yaml
```

Consulta [docs/configuration.md](docs/configuration.md) para ejemplos YAML.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`; no modifica archivos ni envía datos al exterior.
- **Sin calendario de festivos**: No calcula plazos en días hábiles; requiere `replyDueAt` en el registro.
- **Alcance no legal**: Solo valida consistencia estructural y de fechas. Seguridad en [SECURITY.md](SECURITY.md).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado a `0.4.1-alpha.1` PTC)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Plataformas**: Windows, macOS, Linux (ESM puro, cero dependencias en tiempo de ejecución)

## Extensiones y uso avanzado

- **Estados de la organización**: Copia `rules/protest-deadline.yaml`, rellena `values` en `PD-005` y cárgalo con `rulesFile`.
- **Solución de problemas**: Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## Preguntas frecuentes

**¿Por qué no calcula automáticamente el plazo de 7 días hábiles?**
Los festivos oficiales cambian cada año; `PD-003` compara directamente contra el campo `replyDueAt` del registro.

**¿Por qué se omite `PD-005` por defecto?**
Cada entidad usa etiquetas de estado distintas; `values` viene vacío hasta configurarlo en `rulesFile`.

## Ecosistema e interoperabilidad

Se combina con `dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract` y `dsh-tender-matrix`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

Historial en [CHANGELOG.md](CHANGELOG.md). Licencia [Apache-2.0](LICENSE).
