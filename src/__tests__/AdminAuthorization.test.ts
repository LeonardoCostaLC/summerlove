import { describe, expect, it } from 'vitest';
import { hasAdminAccess } from '../funcionalidades/auth/adminAuthorization';

describe('hasAdminAccess', () => {
  it('allows a session with the admin role', () => {
    expect(hasAdminAccess({ expires_at: Date.now() / 1000 + 60 } as never, 'admin')).toBe(true);
  });

  it('denies expired sessions', () => {
    expect(hasAdminAccess({ expires_at: 1 } as never, 'admin')).toBe(false);
  });

  it('denies a client session', () => {
    expect(hasAdminAccess({ expires_at: Date.now() / 1000 + 60 } as never, 'cliente')).toBe(false);
  });

  it('denies a visitor without a session', () => {
    expect(hasAdminAccess(null, null)).toBe(false);
  });

  it('denies a session without a verified profile role', () => {
    expect(hasAdminAccess({ expires_at: Date.now() / 1000 + 60 } as never, null)).toBe(false);
  });
});
