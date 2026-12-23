export const SESSION_EXPIRED = 'qatu:session-expired';

export function tokenExpiry(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const { exp } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof exp === 'number' && Number.isFinite(exp) ? exp * 1000 : null;
  } catch {
    return null;
  }
}

export function safeReturn(value: string | null): string {
  const path = value?.split(/[?#]/)[0] ?? '';
  if (!value || !path.startsWith('/') || path.startsWith('//') || /[\\%\x00-\x1f\x7f]/.test(path)) return '/';
  const url = new URL(value, 'https://qatu.invalid');
  if (url.origin !== 'https://qatu.invalid' || url.pathname.startsWith('//') || /^\/(?:login|api)(?:\/|$)/i.test(url.pathname)) return '/';
  return url.pathname + url.search + url.hash;
}

export function loginUrl(returnTo: string, expired = false) {
  const params = new URLSearchParams({ returnTo: safeReturn(returnTo) });
  if (expired) params.set('expired', '1');
  return `/login?${params}`;
}
