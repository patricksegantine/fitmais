export interface PasswordCheck {
  id: string;
  label: string;
  passed: boolean;
}

export function checkPasswordStrength(password: string): PasswordCheck[] {
  return [
    { id: 'len', label: 'Mínimo de 8 caracteres', passed: password.length >= 8 },
    { id: 'upper', label: 'Pelo menos 1 letra maiúscula (A-Z)', passed: /[A-Z]/.test(password) },
    { id: 'lower', label: 'Pelo menos 1 letra minúscula (a-z)', passed: /[a-z]/.test(password) },
    { id: 'num', label: 'Pelo menos 1 número (0-9)', passed: /[0-9]/.test(password) },
    {
      id: 'special',
      label: 'Pelo menos 1 caractere especial (!@#$...)',
      passed: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

export function isStrongPassword(password: string): boolean {
  return checkPasswordStrength(password).every((c) => c.passed);
}

export function getPasswordError(password: string): string | null {
  const firstFailed = checkPasswordStrength(password).find((c) => !c.passed);
  return firstFailed ? firstFailed.label : null;
}
