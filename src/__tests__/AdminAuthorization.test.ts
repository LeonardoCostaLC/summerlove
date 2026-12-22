import { describe, expect, it } from 'vitest';
import { hasAdminAccess } from '../funcionalidades/auth/adminAuthorization';

describe('hasAdminAccess', () => {
  it('allows a session with the admin role', () => {
    expect(hasAdminAccess({} as never, 'admin')).toBe(true);
  });

  it('denies a client session', () => {
    expect(hasAdminAccess({} as never, 'cliente')).toBe(false);
  });

  it('denies a visitor without a session', () => {
    expect(hasAdminAccess(null, null)).toBe(false);
  });

  it('denies a session without a verified profile role', () => {
    expect(hasAdminAccess({} as never, null)).toBe(false);
  });
});
