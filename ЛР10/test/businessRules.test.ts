import { describe, it, expect } from 'vitest';
import { normalizeCollectionName, validateCollectionInput, canAccessOwnedResource } from '../src/businessRules';

describe('collection business rules (unit)', () => {
  it('normalizes whitespace in collection names', () => {
    expect(normalizeCollectionName('  My   books  ')).toBe('My books');
  });
  it('rejects an empty collection name after trimming', () => {
    expect(() => validateCollectionInput({ name: '   ' })).toThrow();
  });
  it('allows only the owner or admin to access an owned resource', () => {
    expect(canAccessOwnedResource({ userId: 'u1', role: 'user' }, 'u1')).toBe(true);
    expect(canAccessOwnedResource({ userId: 'u2', role: 'user' }, 'u1')).toBe(false);
    expect(canAccessOwnedResource({ userId: 'u3', role: 'admin' }, 'u1')).toBe(true);
  });
});
