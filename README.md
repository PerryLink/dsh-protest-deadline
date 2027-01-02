# dsh-protest-deadline

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,516**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-protest-deadline)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-protest-deadline` 是面向 DeepSeek Harness（DSH）的政府采购质疑与投诉期限离线核对插件。它依据《政府采购质疑和投诉办法》（财政部令第 94 号），对结构化质疑投诉台账（JSON / YAML）执行日期齐备性、质疑—答复—投诉时间顺序、台账自填截止期比对、表头项目声明及质疑函编号唯一性等 7 项本地静态核查。

> **依据与边界声明**：内置规则依据《政府采购质疑和投诉办法》（财政部令第 94 号，2018-03-01 施行，废止原第 20 号令）全文逐字回填，并核对上位法《政府采购法》。因第四十二条规定期间按工作日计算、扣除起算日且遇法定节假日顺延，第十七条投诉期自答复期满起算，本插件不硬编码自然日或工作日天数；`PD-003` 仅比对台账自填的 `replyDueAt`，处理状态取值（`PD-005`）出厂置空默认跳过。核对结果仅作台账自洽提示，不构成法定期限计算或行政复议法律意见。

![dsh-protest-deadline 工具卡片截图](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/PD-001-unsafe.json`，零准备直接可测)*


2. 在对话中运行自带样例（`samples/quickstart/input/PD-001-unsafe.json`），或在仓库根目录执行本地脚本：

```bash
node samples/quickstart/run.mjs --json
```

样例核对预期输出 `1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 1`。

**首跑对话示例**：*「用 `dsh-protest-deadline` 核验 `samples/quickstart/input/PD-001-unsafe.json`，检查质疑提出日、答复日与自填截止期的先后逻辑。」*

![快速上手运行结果截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **质疑与答复日期顺序校验（`PD-001`、`PD-002`、`PD-004`）**：核查每条记录至少填写质疑提出日（`raisedAt`）或答复日（`replyAt`），且答复日不早于质疑日、投诉日不早于答复日。
- **台账自填截止期比对（`PD-003`）**：核对答复日期是否落在台账自填的答复截止日（`replyDueAt`）以内，不硬编码工作日天数以避免节假日口径冲突。
- **机构状态白名单与表头去重（`PD-005`、`PD-006`、`PD-007`）**：支持按本机构口径配置合法处理状态列表 `values`，并校验表头声明 `project` 及质疑函编号唯一。
- **透明分级与跳过记录**：清晰区分 `warn` 与 `info` 问题，并将未配置本地口径或未填可选字段的规则明确记录为 `skipped`。

## 工作原理

插件以纯离线只读方式读取用户提供的 JSON/YAML 质疑投诉台账（或内联 `material` 对象），加载内置或自定义 YAML 规则集，逐条执行 7 项日期顺序与台账结构核对，并将问题明细、分级计数及跳过原因汇总返回给 DSH 工具卡片。

![dsh-protest-deadline 工作流程图](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，并在对话区展示核对卡片：

| 工具名 | 必填输入 | 输出摘要 |
|---|---|---|
| `protest_deadline` | `file`（本地 JSON/YAML 路径）或 `material`（结构化对象）二选一 | `issueCount`、分级统计（`error` / `warn` / `info`）、问题详情与 `skipped` 列表 |

完整参数与 7 条内置规则说明请参阅 [docs/configuration.md](docs/configuration.md)。

## 配置

插件开箱即用即可执行日期顺序、自填截止期与编号唯一性核查。如需启用机构处理状态校验（`PD-005`）或按项目屏蔽特定规则，可在 DSH 插件配置中设置 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（默认 `120000` 毫秒）：

```yaml
dsh-protest-deadline:
  rulesFile: ./custom-protest-deadline-rules.yaml
```

全部配置项与自定义规则示例见 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线零外联**：`network: false`、`writes: []`、`external: []`，不访问政采监管平台、不上传供应商或项目台账、不修改源文件。
- **不内置法定节假日日历**：因各地节假日调休安排每年动态发布，插件不自动推算 7 个工作日或 15 个工作日截止日，须由台账自身提供 `replyDueAt`。
- **非法律定性工具**：仅校验台账字段与时间顺序逻辑，不审查质疑事项的实体合法性或投诉受理条件。
- **安全反馈**：如发现安全问题，请按 [SECURITY.md](SECURITY.md) 指引上报。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.7.0`
- **运行平台**：Windows、macOS、Linux（纯 ESM，零运行时外部依赖）

## 扩展与进阶

- **配置本机构台账状态枚举**：复制 `rules/protest-deadline.yaml`，在 `PD-005` 的 `values` 中填入本单位使用的状态值（如 `待答复`、`已答复`、`已转投诉`、`已办结`）并通过 `rulesFile` 挂载。
- **招投标合规全流程串联**：与资格预审、招标文件提取及评标矩阵核对插件组合，覆盖开标前至质疑投诉归档的台账自查。
- **排错指引**：日期解析格式与字段映射问题详见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**为什么插件不直接计算「7 个工作日内答复」？**
依据财政部令第 94 号第四十二条，期间按工作日计算且扣除起算当日、遇法定节假日顺延；因法定节假日调休表随年度变化，离线插件不硬编码天数，而是通过 `PD-003` 比对台账中已换算好的 `replyDueAt`。

**为什么 `PD-005` 默认会被跳过？**
各采购人与代理机构对台账处理状态的命名不统一，出厂将 `values` 留空，配置自定义规则后即可生效。

**支持核对多条质疑记录吗？**
支持。传入的 JSON/YAML 台账可包含多条质疑投诉记录，`PD-007` 会自动检查全表质疑函编号是否重复。

## 生态与互操作

`dsh-protest-deadline` 属于 PerryLink 维护的 DeepSeek Harness 插件家族，可与投标资格核查（`dsh-bid-qual-check`）、CA 预检（`dsh-bid-ca-precheck`）、招标要点提取（`dsh-tender-extract`）及评标矩阵核对（`dsh-tender-matrix`）协同使用。完整 99 个插件清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

在仓库根目录执行以下命令进行安装、构建与全量校验：

```bash
pnpm install
pnpm run build
pnpm run check
```

版本历史见 [CHANGELOG.md](CHANGELOG.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
