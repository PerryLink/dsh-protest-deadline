# dsh-protest-deadline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛

## 簡介

`dsh-protest-deadline` 是面向 DeepSeek Harness（DSH）的政府採購質疑與投訴期限離線核對外掛。它依據《政府採購質疑和投訴辦法》（財政部令第 94 號），對結構化質疑投訴台帳（JSON / YAML）執行日期齊備性、質疑—答覆—投訴時間順序、台帳自填截止期比對、表頭專案聲明及質疑函編號唯一性等 7 項本地靜態核查（`PD-001`–`PD-007`）。

> **依據與邊界聲明**：內建規則依據財政部令第 94 號逐字回填，並核對上位法《政府採購法》。因第四十二條規定期間按工作日計算、扣除起算日且遇法定節假日順延，本外掛不硬編碼自然日或工作日天數；`PD-003` 僅比對台帳自填的 `replyDueAt`，處理狀態取值（`PD-005`）出廠置空預設跳過。核對結果僅作台帳自洽提示，不構成法定期限計算或法律意見。

![dsh-protest-deadline 工具卡片截圖](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

## 快速上手

1. 在 DeepSeek Harness 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

2. 在對話中執行內建範例（`samples/quickstart/input/PD-001-unsafe.json`），或在倉庫根目錄執行本地腳本：

```bash
node samples/quickstart/run.mjs --json
```

範例核對預期輸出 `1 issue(s) — error 0, warn 1, info 0` 與 `skipped: 1`。

![快速上手執行結果截圖](docs/assets/quickstart.png)

## 核心能力

- **質疑與答覆日期順序校驗（`PD-001`、`PD-002`、`PD-004`）**：核查每筆紀錄至少填寫 `raisedAt` 或 `replyAt`，且答覆日不早於質疑日、投訴日不早於答覆日。
- **台帳自填截止期比對（`PD-003`）**：核對 `replyAt` 是否落在台帳自填的 `replyDueAt` 以內，不硬編碼節假日相關工作日天數。
- **機構狀態白名單與表頭去重（`PD-005`、`PD-006`、`PD-007`）**：支援依本機構口徑配置狀態清單 `values`，並校驗表頭 `project` 及質疑函編號唯一。
- **透明分級與跳過紀錄**：區分 `warn` 與 `info` 問題，並將未配置口徑或未填可選欄位的規則明確記為 `skipped`。

## 工作原理

外掛以純離線唯讀方式讀取使用者提供的 JSON/YAML 質疑投訴台帳（或內聯 `material` 物件），載入內建或自訂 YAML 規則集，逐筆執行 7 項日期順序與台帳結構核對，並將問題明細、分級計數及跳過原因回傳至 DSH 工具卡片。

![dsh-protest-deadline 工作流程圖](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具：

| 工具名 | 必填輸入 | 輸出摘要 |
|---|---|---|
| `protest_deadline` | `file`（本地 JSON/YAML 路徑）或 `material`（結構化物件）二選一 | `issueCount`、分級統計（`error` / `warn` / `info`）、問題詳情與 `skipped` 清單 |

完整參數與 7 條規則說明請參閱 [docs/configuration.md](docs/configuration.md)。

## 配置

外掛開箱即用。如需啟用機構處理狀態校驗（`PD-005`）或按專案遮蔽規則，可在 DSH 外掛配置中設定 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 或 `timeoutMs`（預設 `120000` 毫秒）：

```yaml
dsh-protest-deadline:
  rulesFile: ./custom-protest-deadline-rules.yaml
```

完整配置與自訂規則範例見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線零外聯**：`network: false`、`writes: []`、`external: []`，不連線外部平台、不上傳台帳、不修改來源檔案。
- **不內建法定節假日日曆**：不自動推算 7 或 15 個工作日截止日，須由台帳提供 `replyDueAt`。
- **非法律定性工具**：僅校驗台帳欄位與時間順序，不審查實體合法性；安全回報見 [SECURITY.md](SECURITY.md)。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行平台**：Windows、macOS、Linux（純 ESM，零執行期外部依賴）

## 擴充與進階

- **配置本機構狀態列舉**：複製 `rules/protest-deadline.yaml`，在 `PD-005` 的 `values` 中填入本單位狀態值並透過 `rulesFile` 掛載。
- **排錯指引**：日期解析與欄位對應問題詳見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)。

## FAQ

**為什麼外掛不直接計算「7 個工作日內答覆」？**
依據財政部令第 94 號第四十二條，期間按工作日計算並遇法定節假日順延；離線外掛不硬編碼年度調休表，而是透過 `PD-003` 比對台帳自填的 `replyDueAt`。

**為什麼 `PD-005` 預設會被跳過？**
各單位對台帳處理狀態的命名不同，出廠將 `values` 留空，配置自訂規則後即可生效。

## 生態與互操作

`dsh-protest-deadline` 屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-bid-qual-check`、`dsh-bid-ca-precheck`、`dsh-tender-extract` 與 `dsh-tender-matrix` 協同使用。完整清單見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm run build
pnpm run check
```

版本紀錄見 [CHANGELOG.md](CHANGELOG.md)。本專案以 [Apache-2.0](LICENSE) 授權開源。
