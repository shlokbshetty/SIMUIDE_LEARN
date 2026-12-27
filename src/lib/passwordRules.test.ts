import { describe, expect, it } from 'vitest';
import { validatePassword } from './passwordRules';

describe('validatePassword constraints', () => {
  it('rejects weak passwords and pinpoints missing rules', () => {
    expect(validatePassword('abc').valid).toBe(false);
    expect(validatePassword('lowercaseonly1!').rules.find((r) => r.key === 'upper')?.passed).toBe(false);
    expect(validatePassword('UPPERONLY1!').rules.find((r) => r.key === 'lower')?.passed).toBe(false);
    expect(validatePassword('NoDigitsHere!').rules.find((r) => r.key === 'digit')?.passed).toBe(false);
    expect(validatePassword('NoSpecial123').rules.find((r) => r.key === 'special')?.passed).toBe(false);
  });

  it('accepts strong password meeting all 5 constraints', () => {
    const res = validatePassword('SimuIDE#2026');
    expect(res.valid).toBe(true);
    expect(res.firstFailure).toBeNull();
    expect(res.rules.every((r) => r.passed)).toBe(true);
  });
});
