export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface ProtestDeadlinePayload {
  announcementDate?: string;
  protestSubmitDate?: string;
  statutoryWindowDays?: number;
  hasFormalSeal?: boolean;
  hasEvidenceAttached?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-protest-deadline';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const PROTEST_DEADLINE_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'PDL-001',
    title: '招投标异议/质疑法定提交时限校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
  {
    ruleId: 'PDL-002',
    title: '书面质疑函签章与证明材料要件校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateProtestDeadline(
  payload: ProtestDeadlinePayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];
  const windowDays = payload.statutoryWindowDays ?? 10;

  if (!payload.announcementDate || !payload.protestSubmitDate) {
    findings.push({
      ruleId: 'PDL-001',
      title: '招投标异议/质疑法定提交时限校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'dates',
      message: '缺少公示发布日期或异议提交日期，无法核算时效。',
    });
  } else {
    const annMs = Date.parse(payload.announcementDate);
    const subMs = Date.parse(payload.protestSubmitDate);
    if (!Number.isNaN(annMs) && !Number.isNaN(subMs)) {
      const elapsedDays = Math.floor((subMs - annMs) / 86_400_000);
      if (elapsedDays < 0) {
        findings.push({
          ruleId: 'PDL-001',
          title: '招投标异议/质疑法定提交时限校验',
          severity: 'error',
          source: 'deterministic_rule',
          field: 'protestSubmitDate',
          message: '异议提交日期早于公示日期，请核对日期记录。',
        });
      } else if (elapsedDays > windowDays) {
        findings.push({
          ruleId: 'PDL-001',
          title: '招投标异议/质疑法定提交时限校验',
          severity: 'error',
          source: 'deterministic_rule',
          field: 'protestSubmitDate',
          message: `距公示已过 ${elapsedDays} 天，超过法定异议/质疑窗口期 ${windowDays} 天。`,
        });
      }
    }
  }

  if (!payload.hasFormalSeal || !payload.hasEvidenceAttached) {
    findings.push({
      ruleId: 'PDL-002',
      title: '书面质疑函签章与证明材料要件校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'hasFormalSeal',
      message: '质疑函须加盖公章并附具相关事实证明材料，否则可能不予受理。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-protest-deadline',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(PROTEST_DEADLINE_RULES, now),
    findings,
    disclaimer: '本结果仅为招投标/政府采购异议期限预检参考，法定节假日顺延规则以具体法规及监管部门认定为准。',
  };
}
