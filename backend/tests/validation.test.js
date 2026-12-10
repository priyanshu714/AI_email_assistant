import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLOWED_TONES,
  ALLOWED_LENGTHS,
  validateRequiredString,
  validateEnum,
} from '../utils/validation.js';
import { AppError } from '../middleware/errorMiddleware.js';

describe('Validation helpers', () => {
  it('validates and trims required strings', () => {
    assert.equal(validateRequiredString('  Hello world  ', 'Purpose', 3, 100), 'Hello world');
  });

  it('throws AppError when required string is empty or too short', () => {
    assert.throws(
      () => validateRequiredString('   ', 'Purpose', 3, 100),
      (err) => err instanceof AppError && err.statusCode === 400
    );
    assert.throws(
      () => validateRequiredString('hi', 'Purpose', 3, 100),
      (err) => err instanceof AppError && err.statusCode === 400
    );
  });

  it('validates enum values and falls back to default when omitted', () => {
    assert.equal(validateEnum(undefined, ALLOWED_TONES, 'tone', 'Professional'), 'Professional');
    assert.equal(validateEnum('Friendly', ALLOWED_TONES, 'tone', 'Professional'), 'Friendly');
    assert.equal(validateEnum('Short', ALLOWED_LENGTHS, 'length', 'Medium'), 'Short');
  });

  it('rejects invalid enum values with 400 AppError', () => {
    assert.throws(
      () => validateEnum('Angry', ALLOWED_TONES, 'tone', 'Professional'),
      (err) => err instanceof AppError && err.statusCode === 400
    );
  });
});
