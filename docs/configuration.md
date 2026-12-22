# dsh-protest-deadline 配置与规则参考

本文档汇总 `dsh-protest-deadline` 的插件配置项、工具输入参数与完整规则清单（默认规则文件：`rules/protest-deadline.yaml`）。

## 插件配置项

在 DeepSeek Harness 配置文件的 `dsh-protest-deadline` 插件节点下支持以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | 内置 `rules/protest-deadline.yaml` | 自定义规则集 YAML 文件路径，用于配置本机构处理状态取值或调整级别 |
| `disabledRules` | `string[]` | `[]` | 按规则编号屏蔽不需要执行的规则（如 `["PD-005"]`） |
| `onlyRules` | `string[]` | `[]` | 仅运行指定规则编号；非空时优先于 `disabledRules` |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过规则补充采购代理机构或单位内部说明，原样写入报告 |
| `timeoutMs` | `number` | `120000` | 单次核对执行的超时上限（毫秒） |

## 工具输入参数（`protest_deadline`）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `file` | `string` | 与 `material` 二选一 | 本地政府采购质疑与投诉台账文件路径（JSON / YAML） |
| `material` | `object` | 与 `file` 二选一 | 直接传入的质疑投诉台账结构化对象 |

## 内置规则清单

> 依据《政府采购质疑和投诉办法》（财政部令第 94 号，2018-03-01 施行，同时废止原第 20 号令）全文逐字回填，并核对上位法《政府采购法》。因第四十二条规定期间按工作日计算、扣除起算当日且遇法定节假日顺延，第十七条投诉期自答复期满起算，本插件不硬编码自然日或工作日天数；`PD-003` 仅比对台账自填的答复截止日期 `replyDueAt`。

| 规则编号 | 默认级别 | 依据来源 | 检查内容 | 关键参数与默认行为 |
|---|---|---|---|---|
| `PD-001` | `warn` | direct | 核查每条记录的质疑提出日期（`raisedAt`）或答复日期（`replyAt`）至少填写一项 | 无额外参数 |
| `PD-002` | `warn` | direct | 核查答复日期（`replyAt`）不得早于质疑提出日期（`raisedAt`） | 无额外参数 |
| `PD-003` | `info` | local | 核查答复日期（`replyAt`）是否落在台账自填的答复截止日（`replyDueAt`）以内 | 不内置天数；未填 `replyDueAt` 时跳过 |
| `PD-004` | `warn` | direct | 核查投诉日期不得早于质疑答复日期（`replyAt`） | 无额外参数 |
| `PD-005` | `info` | local | 核查处理状态是否落在机构配置的合法取值列表 `values` 内 | `values: []`（出厂留空，默认 `skipped`） |
| `PD-006` | `warn` | principle | 核查台账表头是否声明采购项目名称（`project`） | 无额外参数 |
| `PD-007` | `warn` | principle | 核查台账内质疑函编号是否唯一，不得重复 | 无额外参数 |

## 自定义规则示例

```yaml
# custom-protest-deadline-rules.yaml
rules:
  - id: PD-005
    severity: warn
    params:
      values:
        - "待答复"
        - "已答复"
        - "已转投诉"
        - "已办结"
```
