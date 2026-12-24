export function tokenExpiry(token: string | null): Date | null {
    if (!token) return null;
    const part = token.split('.')[1];
    if (!part) return null;
    try {
      const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
      const claims = JSON.parse(atob(padded)) as { exp?: unknown };
      return typeof claims.exp === 'number' ? new Date(claims.exp * 1000) : null;
    } catch {
      return null;
    }
  }
  