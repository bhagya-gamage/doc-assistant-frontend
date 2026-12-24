import { describe, expect, it } from 'vitest';
import { tokenExpiry } from './jwt';

function token(payload: object): string {
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${b64({ alg: 'HS256' })}.${b64(payload)}.signature`;
}

describe('tokenExpiry', () => {
  it('reads the exp claim', () => {
    expect(tokenExpiry(token({ sub: 'u1', exp: 1_800_000_000 }))?.getTime()).toBe(1_800_000_000_000);
  });
  it('handles base64url payloads that need padding', () => {
    expect(tokenExpiry(token({ sub: 'user-with-a-longer-id', email: 'a@b.co', exp: 1_900_000_000 }))).not.toBeNull();
  });
  it('returns null for missing exp, garbage and no token', () => {
    expect(tokenExpiry(token({ sub: 'u1' }))).toBeNull();
    expect(tokenExpiry('not-a-jwt')).toBeNull();
    expect(tokenExpiry('a.!!!.c')).toBeNull();
    expect(tokenExpiry(null)).toBeNull();
  });
});
