import { describe, expect, it } from 'vitest';
import {
  checkRateLimit,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '@/lib/server/security';

describe('Server Security Primitives', () => {
  it('hashes and verifies salted scrypt passwords safely', () => {
    const hash = hashPassword('CorrectHorseBattery99!');
    expect(hash).toContain(':');
    expect(verifyPassword('CorrectHorseBattery99!', hash)).toBe(true);
    expect(verifyPassword('WrongPassword', hash)).toBe(false);
  });

  it('signs and verifies HMAC session tokens and rejects tampering', () => {
    const signed = signSessionToken('session-123');
    expect(verifySessionToken(signed)).toBe('session-123');
    expect(verifySessionToken(signed + 'deadbeef')).toBeNull();
    expect(verifySessionToken('tampered.0000')).toBeNull();
  });

  it('enforces sliding-window rate limits', () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    const third = checkRateLimit(key, 2, 10_000);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
  });
});
