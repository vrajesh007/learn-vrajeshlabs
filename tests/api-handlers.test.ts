import { describe, expect, it } from 'vitest';
import { handleAuthDemo, handleCorsDemo } from '../src/lib/apiHandlers';

describe('handleAuthDemo', () => {
  it('sets JS-readable cookie without HttpOnly in vulnerable mode', () => {
    const res = handleAuthDemo({
      method: 'POST',
      url: 'https://learn.vrajeshlabs.com/api/auth-demo?mode=vulnerable',
      cookieHeader: null,
      isHttps: true,
    });
    expect(res.status).toBe(200);
    const setCookie = res.headers['Set-Cookie'];
    expect(setCookie).toContain('campushub_demo_sid=');
    expect(setCookie).toContain('Path=/');
    expect(setCookie).not.toContain('HttpOnly');
    expect(res.body.mode).toBe('vulnerable');
  });

  it('sets HttpOnly, SameSite=Lax, and Secure on HTTPS in hardened mode', () => {
    const res = handleAuthDemo({
      method: 'POST',
      url: 'https://learn.vrajeshlabs.com/api/auth-demo?mode=hardened',
      cookieHeader: null,
      isHttps: true,
    });
    expect(res.status).toBe(200);
    const setCookie = res.headers['Set-Cookie'];
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).toContain('Secure');
    expect(setCookie).toContain('Path=/');
  });

  it('omits Secure on local HTTP so localhost DevTools stores the hardened cookie', () => {
    const res = handleAuthDemo({
      method: 'POST',
      url: 'http://localhost:5173/api/auth-demo?mode=hardened',
      cookieHeader: null,
      isHttps: false,
    });
    const setCookie = res.headers['Set-Cookie'];
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).not.toContain('Secure');
  });

  it('echoes received demo cookie on GET', () => {
    const res = handleAuthDemo({
      method: 'GET',
      url: 'http://localhost:5173/api/auth-demo',
      cookieHeader: 'other=1; campushub_demo_sid=sess_hardened_104',
      isHttps: false,
    });
    expect(res.status).toBe(200);
    expect(res.body.receivedCookie).toBe('sess_hardened_104');
  });
});

describe('handleCorsDemo', () => {
  it('handles OPTIONS preflight cleanly in open mode', () => {
    const res = handleCorsDemo({
      method: 'OPTIONS',
      url: 'http://127.0.0.1:5173/api/cors-demo?mode=open',
      origin: 'http://localhost:5173',
    });
    expect(res.status).toBe(204);
    expect(res.headers['Access-Control-Allow-Origin']).toBe('http://localhost:5173');
    expect(res.headers['Access-Control-Allow-Methods']).toContain('GET');
  });

  it('omits requesting origin in strict mode when origin is not allowlisted', () => {
    const res = handleCorsDemo({
      method: 'GET',
      url: 'http://127.0.0.1:5173/api/cors-demo?mode=strict',
      origin: 'https://evil-quiz.example',
    });
    expect(res.status).toBe(200);
    expect(res.headers['Access-Control-Allow-Origin']).toBe('https://campushub.vrajeshlabs.com');
    expect(res.body.serverExecuted).toBe(true);
  });

  it('returns invalid wildcard with credentials in misconfigured mode', () => {
    const res = handleCorsDemo({
      method: 'GET',
      url: 'http://127.0.0.1:5173/api/cors-demo?mode=misconfigured',
      origin: 'http://localhost:5173',
    });
    expect(res.headers['Access-Control-Allow-Origin']).toBe('*');
    expect(res.headers['Access-Control-Allow-Credentials']).toBe('true');
  });
});
