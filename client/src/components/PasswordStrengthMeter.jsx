import React from 'react';
import { getPasswordStrength } from '../utils/passwordRules.js';

const BAR_COLORS = ['bg-red-500', 'bg-red-400', 'bg-amber-400', 'bg-lime-500', 'bg-green-500', 'bg-green-700'];
const LABELS = ['Very weak', 'Very weak', 'Weak', 'Fair', 'Good', 'Strong'];

export default function PasswordStrengthMeter({ password }) {
  const { results, score } = getPasswordStrength(password);
  const barIndex = Math.max(score - 1, 0);

  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1 h-1.5">
        {results.map((_, i) => (
          <div
            key={i}
            className={`flex-1 rounded ${i <= barIndex && password ? BAR_COLORS[barIndex] : 'bg-gray-200'}`}
          />
        ))}
      </div>
      {password && (
        <p className="text-xs font-medium text-gray-500">{LABELS[barIndex]}</p>
      )}
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs">
        {results.map((rule) => (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 ${rule.passed ? 'text-green-600' : 'text-gray-400'}`}
          >
            <span>{rule.passed ? '✓' : '○'}</span>
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
