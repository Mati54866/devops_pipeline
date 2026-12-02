'use strict';

/**
 * Validate a plain object against a lightweight field specification.
 *
 * @param {Record<string, unknown>} input
 * @param {Record<string, { type?: string, required?: boolean, enum?: unknown[] }>} rules
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateConfig(input, rules) {
  const errors = [];

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: ['Configuration must be a plain object'] };
  }

  for (const [key, rule] of Object.entries(rules)) {
    const value = input[key];
    const missing = value === undefined || value === null;

    if (rule.required && missing) {
      errors.push(`Missing required field: ${key}`);
      continue;
    }

    if (missing) {
      continue;
    }

    if (rule.type === 'array') {
      if (!Array.isArray(value)) {
        errors.push(`Field "${key}" must be an array`);
        continue;
      }
    } else if (rule.type && typeof value !== rule.type) {
      errors.push(`Field "${key}" must be of type ${rule.type}`);
      continue;
    }

    if (Array.isArray(rule.enum) && !rule.enum.includes(value)) {
      errors.push(`Field "${key}" must be one of: ${rule.enum.join(', ')}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

module.exports = {
  validateConfig,
};
