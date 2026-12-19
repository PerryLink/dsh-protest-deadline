import { describe, it, expect } from 'vitest';
import {
  evaluateProtestDeadline,
  checkRuleFreshness,
  PROTEST_DEADLINE_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-protest-deadline v2 compliance module', () => {
  it('passes timely protest with formal seal and evidence', () => {
    const res = evaluateProtestDeadline(
      {
        announcementDate: '2026-12-10',
        protestSubmitDate: '2026-12-15',
        statutoryWindowDays: 10,
        hasFormalSeal: true,
        hasEvidenceAttached: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags overdue protest and missing seal', () => {
    const res = evaluateProtestDeadline(
      {
        announcementDate: '2026-12-01',
        protestSubmitDate: '2026-12-18',
        statutoryWindowDays: 10,
        hasFormalSeal: false,
        hasEvidenceAttached: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.some((f) => f.ruleId === 'PDL-001')).toBe(true);
    expect(res.findings.some((f) => f.ruleId === 'PDL-002')).toBe(true);
  });

  it('flags stale high-volatility procurement rules beyond 90 days', () => {
    const warnings = checkRuleFreshness(PROTEST_DEADLINE_RULES, new Date('2027-04-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('90');
  });
});
