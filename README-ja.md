# dsh-protest-deadline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・ローカル読み取り専用プラグイン

## 概要

`dsh-protest-deadline` は、DeepSeek Harness（DSH）向けの政府調達異議申立て・苦情期限オフライン検証プラグインです。中国財政部令第 94 号に基づき、JSON / YAML 形式の異議・苦情台帳に対して日付記載、異議—回答—苦情の時系列整合、台帳自己申告期限（`replyDueAt`）の比較、ヘッダーの `project` 宣言、異議書番号の一意性など 7 ルール（`PD-001`–`PD-007`）をローカル検証します。

> **基準と範囲の注意**：営業日・祝日の振替は毎年変動するため、本プラグインは営業日数をハードコードしません。`PD-003` は台帳に記載された `replyDueAt` との比較のみを行い、`PD-005` はデフォルトで空のため `skipped` となります。出力は台帳の整合性チェックであり、法定期限の算定や法的助言ではありません。

![dsh-protest-deadline ツールカード](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

## クイックスタート

1. DeepSeek Harness にプラグインをインストールします：

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

2. 同梱サンプル（`samples/quickstart/input/PD-001-unsafe.json`）をチャットまたはローカルスクリプトで実行します：

```bash
node samples/quickstart/run.mjs --json
```

サンプルの期待出力は `1 issue(s) — error 0, warn 1, info 0` および `skipped: 1` です。

![クイックスタート実行結果](docs/assets/quickstart.png)

## 主な機能

- **時系列チェック（`PD-001`、`PD-002`、`PD-004`）**：各レコードに `raisedAt` または `replyAt` が含まれ、回答日が異議日より前でないこと、苦情日が回答日より前でないことを確認します。
- **自己申告期限の比較（`PD-003`）**：`replyAt` が台帳の `replyDueAt` 以内かを検証します。
- **ステータス許可リストと一意性（`PD-005`、`PD-006`、`PD-007`）**：組織固有のステータス列挙 `values`、ヘッダーの `project`、異議書番号の重複を検査します。
- **透明な重要度分類とスキップ報告**：`warn` と `info` を明確に区分し、未設定ルールを `skipped` に記録します。

## 仕組み

ローカルの JSON/YAML 台帳（またはインライン `material`）を読み取り専用で読み込み、組み込みまたはカスタム YAML ルールを評価して、重要度別カウントとスキップ理由を DSH ツールカードへ返します。

![dsh-protest-deadline ワークフロー図](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

## コマンド・ツール・UI

1 つの読み取り専用ツールを登録します：

| ツール名 | 必須入力 | 出力概要 |
|---|---|---|
| `protest_deadline` | `file`（ローカル JSON/YAML パス）または `material`（オブジェクト） | `issueCount`、重要度内訳（`error` / `warn` / `info`）、検出詳細、`skipped` 一覧 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

そのまま利用できます。`PD-005` のステータス検証を有効化したりルールを絞り込むには、`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（既定 `120000` ms）を設定します：

```yaml
dsh-protest-deadline:
  rulesFile: ./custom-protest-deadline-rules.yaml
```

全設定とルール例は [docs/configuration.md](docs/configuration.md) に記載しています。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []`。外部通信や元ファイルの変更を行いません。
- **祝日カレンダー非内蔵**：営業日計算は行わず、台帳の `replyDueAt` に基づいて照合します。
- **法的助言ではない**：構造・日付整合性のみを検証します。セキュリティ報告は [SECURITY.md](SECURITY.md) を参照してください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **プラットフォーム**：Windows、macOS、Linux（純粋 ESM、ランタイム依存ゼロ）

## 拡張と応用

- **組織ステータスの設定**：`rules/protest-deadline.yaml` を複製し、`PD-005` の `values` を設定して `rulesFile` で読み込みます。
- **トラブルシューティング**：日付形式やフィールド対応は [TROUBLESHOOTING.md](TROUBLESHOOTING.md) を参照してください。

## FAQ

**なぜ「7 営業日以内の回答」を自動計算しないのですか？**
法定祝日や振替出勤は年ごとに変わるため、オフライン環境での誤判定を避け、`PD-003` で台帳側の `replyDueAt` と比較する設計です。

**なぜ `PD-005` は既定でスキップされるのですか？**
組織ごとに処理ステータス名称が異なるため、既定では `values` を空にしています。

## エコシステムと相互運用

`dsh-bid-qual-check`、`dsh-bid-ca-precheck`、`dsh-tender-extract`、`dsh-tender-matrix` と組み合わせて利用できます。全 99 プラグインは [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

変更履歴は [CHANGELOG.md](CHANGELOG.md)、ライセンスは [Apache-2.0](LICENSE) です。
