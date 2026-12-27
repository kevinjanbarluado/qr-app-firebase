import { describe, expect, it } from 'vitest';
import { memberIdFromQr } from './qr';

describe('memberIdFromQr', () => {
  it('reads new codes, which hold only the member ID', () => {
    expect(memberIdFromQr(' abc123XYZ ')).toBe('abc123XYZ');
  });

  it('still reads codes issued before, which hold JSON', () => {
    expect(memberIdFromQr('{"uid":"abc123","email":"ada@example.com","name":"Ada"}')).toBe('abc123');
    expect(memberIdFromQr('{"userId":"abc123"}')).toBe('abc123');
    expect(memberIdFromQr('{"id":"abc123"}')).toBe('abc123');
  });

  it.each(['', '   ', 'https://example.com/a', '../admins/x', '{"uid":"a/b"}', '{"uid":42}', '{}', '[1]', 'a'.repeat(129)])(
    'rejects %j',
    (text) => expect(memberIdFromQr(text)).toBeNull(),
  );
});
