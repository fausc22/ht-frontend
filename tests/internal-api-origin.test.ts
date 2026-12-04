import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INTERNAL_API_ORIGIN,
  resolveInternalApiOrigin,
} from '@/config/internal-api-origin';

describe('resolveInternalApiOrigin', () => {
  it('defaults to the local backend', () => {
    expect(resolveInternalApiOrigin(undefined)).toBe(DEFAULT_INTERNAL_API_ORIGIN);
    expect(resolveInternalApiOrigin('')).toBe('http://127.0.0.1:3001');
    expect(resolveInternalApiOrigin('   ')).toBe('http://127.0.0.1:3001');
  });

  it.each([
    ['http://127.0.0.1:4010', 'http://127.0.0.1:4010'],
    ['http://localhost:3001', 'http://localhost:3001'],
    ['http://127.0.0.1:3001/', 'http://127.0.0.1:3001'],
    [' http://127.0.0.1:3005 ', 'http://127.0.0.1:3005'],
  ])('accepts %s', (value, expected) => {
    expect(resolveInternalApiOrigin(value)).toBe(expected);
  });

  it.each([
    ['https://127.0.0.1:3001', 'protocol'],
    ['http://example.com:3001', 'external host'],
    ['http://10.0.0.5:3001', 'private network host'],
    ['http://127.0.0.1.evil.test:3001', 'lookalike host'],
    ['http://127.0.0.1', 'missing port'],
    ['http://user:pass@127.0.0.1:3001', 'credentials'],
    ['http://127.0.0.1:3001/api', 'path'],
    ['http://127.0.0.1:3001?x=1', 'query'],
    ['http://127.0.0.1:3001#x', 'fragment'],
    ['127.0.0.1:3001', 'no scheme'],
    ['not a url', 'garbage'],
  ])('rejects %s (%s)', (value) => {
    expect(() => resolveInternalApiOrigin(value)).toThrow(/Invalid INTERNAL_API_ORIGIN/);
  });
});
