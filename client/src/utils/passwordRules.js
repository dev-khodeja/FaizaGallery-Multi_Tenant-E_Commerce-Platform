export const passwordRules = [
  { key: 'length', label: 'At least 12 characters', test: (pw) => pw.length >= 12 },
  { key: 'maxLength', label: 'No more than 128 characters', test: (pw) => pw.length <= 128 },
  { key: 'lower', label: 'One lowercase letter', test: (pw) => /[a-z]/.test(pw) },
  { key: 'upper', label: 'One uppercase letter', test: (pw) => /[A-Z]/.test(pw) },
  { key: 'number', label: 'One number', test: (pw) => /[0-9]/.test(pw) },
  { key: 'special', label: 'One special character', test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

export const getPasswordStrength = (password = '') => {
  const results = passwordRules.map((rule) => ({ ...rule, passed: rule.test(password) }));
  const score = results.filter((r) => r.passed).length;
  const isValid = score === passwordRules.length;
  return { results, score, isValid };
};
