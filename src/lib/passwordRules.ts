export interface PasswordRuleResult {
  key: 'length' | 'upper' | 'lower' | 'digit' | 'special';
  label: string;
  passed: boolean;
}

export interface PasswordValidation {
  valid: boolean;
  rules: PasswordRuleResult[];
  firstFailure: string | null;
}

export function validatePassword(password: string): PasswordValidation {
  const p = String(password || '');
  const rules: PasswordRuleResult[] = [
    { key: 'length', label: '8+ characters', passed: p.length >= 8 },
    { key: 'upper', label: 'Uppercase (A-Z)', passed: /[A-Z]/.test(p) },
    { key: 'lower', label: 'Lowercase (a-z)', passed: /[a-z]/.test(p) },
    { key: 'digit', label: 'Number (0-9)', passed: /[0-9]/.test(p) },
    { key: 'special', label: 'Symbol (!@#$...)', passed: /[^A-Za-z0-9]/.test(p) },
  ];
  const failed = rules.find((r) => !r.passed);
  return {
    valid: !failed,
    rules,
    firstFailure: failed ? `Password must include: ${failed.label}.` : null,
  };
}
