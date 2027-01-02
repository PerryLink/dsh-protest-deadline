# dsh-protest-deadline

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인

## 개요

`dsh-protest-deadline`은 DeepSeek Harness(DSH)용 정부조달 이의제기·민원 기한 오프라인 점검 플러그인입니다. 재정부령 제94호에 따라 JSON / YAML 이의·민원 대장을 대상으로 날짜 기재 여부, 이의—회신—민원 시간 순서, 대장 자체 마감일(`replyDueAt`) 비교, 헤더 `project` 선언 및 이의서 번호 유일성 등 7개 규칙(`PD-001`–`PD-007`)을 로컬에서 검사합니다.

> **기준 및 범위 안내**: 법정 공휴일 및 대체 근무일은 매년 달라지므로 본 플러그인은 영업일 수를 하드코딩하지 않습니다. `PD-003`은 대장에 기입된 `replyDueAt`과만 비교하며 `PD-005`는 기본값이 비어 있어 `skipped` 처리됩니다. 결과는 대장 정합성 참고용이며 법적 기한 산정이나 법률 자문이 아닙니다.

![dsh-protest-deadline 도구 카드](docs/assets/dsh-protest-deadline-tool-card-2026-12-13.png)

## 빠른 시작

1. DeepSeek Harness에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-protest-deadline
```

2. 내장 샘플(`samples/quickstart/input/PD-001-unsafe.json`)을 대화나 로컬 스크립트로 실행합니다:

```bash
node samples/quickstart/run.mjs --json
```

샘플 예상 출력은 `1 issue(s) — error 0, warn 1, info 0` 및 `skipped: 1`입니다.

![빠른 시작 실행 결과](docs/assets/quickstart.png)

## 핵심 기능

- **시간 순서 검증(`PD-001`, `PD-002`, `PD-004`)**: 각 항목에 `raisedAt` 또는 `replyAt`이 있는지, 회신일이 이의일보다 앞서지 않는지, 민원일이 회신일보다 앞서지 않는지 확인합니다.
- **자체 마감일 비교(`PD-003`)**: `replyAt`이 대장의 `replyDueAt` 이내인지 검증합니다.
- **기관 상태 화이트리스트 및 유일성(`PD-005`, `PD-006`, `PD-007`)**: 기관별 상태 `values` 설정, 헤더 `project` 필수 여부, 이의서 번호 중복을 점검합니다.
- **등급별 결과 및 건너뜀 투명성**: `warn`과 `info`를 구분하고 미설정 규칙을 `skipped`로 명시합니다.

## 작동 방식

로컬 JSON/YAML 대장(또는 인라인 `material`)을 오프라인 읽기 전용으로 읽어 7개 YAML 규칙을 평가하고, 등급별 집계와 건너뜀 사유를 DSH 도구 카드로 반환합니다.

![dsh-protest-deadline 워크플로 다이어그램](docs/assets/dsh-protest-deadline-flow-v5-light.svg)

## 명령, 도구 및 UI

읽기 전용 도구 1개를 등록합니다:

| 도구 | 필수 입력 | 출력 요약 |
|---|---|---|
| `protest_deadline` | `file`(로컬 JSON/YAML 경로) 또는 `material`(객체) 중 택 1 | `issueCount`, 등급별 집계(`error` / `warn` / `info`), 상세 내역 및 `skipped` 목록 |

자세한 매개변수와 규칙은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 구성

기본 설정으로 바로 동작합니다. 기관 상태 검증(`PD-005`)이나 규칙 필터링이 필요하면 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본 `120000` ms)를 설정하세요:

```yaml
dsh-protest-deadline:
  rulesFile: ./custom-protest-deadline-rules.yaml
```

전체 옵션과 예시는 [docs/configuration.md](docs/configuration.md)에 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []`로 외부 통신이나 파일 수정을 하지 않습니다.
- **공휴일 달력 미내장**: 7·15영업일 마감일을 자동 계산하지 않으며 대장의 `replyDueAt`을 기준으로 비교합니다.
- **법률 자문 아님**: 대장 구조와 날짜 순서만 검사합니다. 보안 제보는 [SECURITY.md](SECURITY.md)를 참고하세요.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **플랫폼**: Windows, macOS, Linux (순수 ESM, 런타임 의존성 없음)

## 확장 및 고급 사용

- **기관 상태 목록 설정**: `rules/protest-deadline.yaml`을 복사해 `PD-005`의 `values`를 채운 뒤 `rulesFile`로 지정하세요.
- **문제 해결**: 날짜 형식 및 필드 매핑은 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)를 확인하세요.

## FAQ

**왜 '7영업일 이내 회신'을 자동 계산하지 않나요?**
매년 공휴일 일정이 달라지므로 오프라인 플러그인에서는 일수를 하드코딩하지 않고 `PD-003`으로 대장의 `replyDueAt`과 비교합니다.

**왜 `PD-005`가 기본적으로 건너뛰어지나요?**
기관마다 상태 명칭이 다르므로 기본 `values`가 비어 있으며, 사용자 규칙 파일에 정의하면 활성화됩니다.

## 생태계 및 상호운용성

`dsh-bid-qual-check`, `dsh-bid-ca-precheck`, `dsh-tender-extract`, `dsh-tender-matrix`와 함께 사용할 수 있습니다. 전체 99개 플러그인은 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

변경 이력은 [CHANGELOG.md](CHANGELOG.md), 라이선스는 [Apache-2.0](LICENSE)입니다.
