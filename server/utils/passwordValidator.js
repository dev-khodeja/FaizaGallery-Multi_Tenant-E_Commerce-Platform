const MIN_LENGTH = 12;
const RULES = [
  { test: (pw) => pw.length >= MIN_LENGTH, message: `Password must be at least ${MIN_LENGTH} characters long` },
  { test: (pw) => /[a-z]/.test(pw), message: 'Password must include a lowercase letter' },
  { test: (pw) => /[A-Z]/.test(pw), message: 'Password must include an uppercase letter' },
  { test: (pw) => /[0-9]/.test(pw), message: 'Password must include a number' },
  { test: (pw) => /[^A-Za-z0-9]/.test(pw), message: 'Password must include a special character' },
];

export const validatePasswordStrength = (password) => {
  if (typeof password !== 'string') {
    return { valid: false, errors: ['Password is required'] };
  }
  if (password.length > 128) {
    return { valid: false, errors: ['Password must be no more than 128 characters long'] };
  }
  const errors = RULES.filter((rule) => !rule.test(password)).map((rule) => rule.message);
  return { valid: errors.length === 0, errors };
};
