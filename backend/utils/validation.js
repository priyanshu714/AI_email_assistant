import { AppError } from '../middleware/errorMiddleware.js';

export const ALLOWED_TONES = ['Professional', 'Formal', 'Friendly', 'Casual'];
export const ALLOWED_LENGTHS = ['Short', 'Medium', 'Long'];

export const validateRequiredString = (value, fieldName, minLen = 1, maxLen = 10000) => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError(`${fieldName} is required.`, 400);
  }
  const trimmed = value.trim();
  if (trimmed.length < minLen) {
    throw new AppError(`${fieldName} must be at least ${minLen} characters.`, 400);
  }
  if (trimmed.length > maxLen) {
    throw new AppError(`${fieldName} cannot exceed ${maxLen} characters.`, 400);
  }
  return trimmed;
};

export const validateEnum = (value, allowedValues, fieldName, defaultValue) => {
  if (value === undefined || value === null || value === '') {
    if (defaultValue !== undefined) return defaultValue;
    throw new AppError(`${fieldName} is required.`, 400);
  }
  if (!allowedValues.includes(value)) {
    throw new AppError(
      `Invalid ${fieldName}. Allowed values: ${allowedValues.join(', ')}.`,
      400
    );
  }
  return value;
};
