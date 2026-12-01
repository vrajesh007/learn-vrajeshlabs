export type AuthDemoMode = 'vulnerable' | 'hardened';
export type CorsDemoMode = 'open' | 'strict' | 'misconfigured';

export interface AuthDemoRequest {
  method: string;
  url: string;
  cookieHeader: string | null;
  isHttps: boolean;
}

export interface ApiDemoResponse<T = Record<string, unknown>> {
  status: number;
  headers: Record<string, string>;
  body: T;
}

const COOKIE_NAME = 'campushub_demo_sid';

function extractCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${name}=`)) {
      return trimmed.slice(name.length + 1);
    }
  }
  return null;
}

export function handleAuthDemo(req: AuthDemoRequest): ApiDemoResponse<{
  mode: AuthDemoMode;
  action: 'set' | 'inspect' | 'clear';
  setCookieHeader: string | null;
  receivedCookie: string | null;
  jsReadable: boolean;
  note: string;
}> {
  const parsed = new URL(req.url, 'http://localhost');
  const rawMode = parsed.searchParams.get('mode');
  const mode: AuthDemoMode = rawMode === 'vulnerable' ? 'vulnerable' : 'hardened';
  const receivedCookie = extractCookie(req.cookieHeader, COOKIE_NAME);

  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };

  if (req.method.toUpperCase() === 'DELETE') {
    const clearCookie = `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`;
    return {
      status: 200,
      headers: { ...baseHeaders, 'Set-Cookie': clearCookie },
      body: {
        mode,
        action: 'clear',
        setCookieHeader: clearCookie,
        receivedCookie,
        jsReadable: false,
        note: 'Cleared campushub_demo_sid with Max-Age=0.',
      },
    };
  }

  if (req.method.toUpperCase() === 'POST') {
    const token =
      mode === 'hardened'
        ? 'sess_hardened_mira_9f4c2a'
        : 'sess_vuln_mira_plaintext_104';

    const attrs =
      mode === 'hardened'
        ? [
            `${COOKIE_NAME}=${token}`,
            'Path=/',
            'Max-Age=1800',
            'HttpOnly',
            'SameSite=Lax',
            ...(req.isHttps ? ['Secure'] : []),
          ]
        : [`${COOKIE_NAME}=${token}`, 'Path=/', 'Max-Age=1800'];

    const setCookieHeader = attrs.join('; ');

    return {
      status: 200,
      headers: {
        ...baseHeaders,
        'Set-Cookie': setCookieHeader,
      },
      body: {
        mode,
        action: 'set',
        setCookieHeader,
        receivedCookie,
        jsReadable: mode === 'vulnerable',
        note:
          mode === 'hardened'
            ? 'HttpOnly hides this cookie from document.cookie; SameSite=Lax blocks cross-site POST forging.'
            : 'Missing HttpOnly and SameSite: any XSS script can read document.cookie and exfiltrate the session.',
      },
    };
  }

  return {
    status: 200,
    headers: baseHeaders,
    body: {
      mode,
      action: 'inspect',
      setCookieHeader: null,
      receivedCookie,
      jsReadable: false,
      note: receivedCookie
        ? 'Browser automatically attached campushub_demo_sid on this request.'
        : 'No campushub_demo_sid cookie arrived on this request.',
    },
  };
}

export interface CorsDemoRequest {
  method: string;
  url: string;
  origin: string | null;
}

export function handleCorsDemo(req: CorsDemoRequest): ApiDemoResponse<{
  mode: CorsDemoMode;
  receivedOrigin: string | null;
  allowedOriginHeader: string;
  serverExecuted: boolean;
  timetableSample: { course: string; room: string; time: string }[];
  note: string;
}> {
  const parsed = new URL(req.url, 'http://localhost');
  const rawMode = parsed.searchParams.get('mode');
  const mode: CorsDemoMode =
    rawMode === 'open' || rawMode === 'misconfigured' ? rawMode : 'strict';

  const requestOrigin = req.origin;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Campus-Client',
  };

  let allowedOriginHeader = 'https://campushub.vrajeshlabs.com';

  if (mode === 'open') {
    allowedOriginHeader = requestOrigin ?? '*';
    headers['Access-Control-Allow-Origin'] = allowedOriginHeader;
    if (requestOrigin) {
      headers['Access-Control-Allow-Credentials'] = 'true';
    }
  } else if (mode === 'misconfigured') {
    allowedOriginHeader = '*';
    headers['Access-Control-Allow-Origin'] = '*';
    headers['Access-Control-Allow-Credentials'] = 'true';
  } else {
    headers['Access-Control-Allow-Origin'] = allowedOriginHeader;
  }

  if (req.method.toUpperCase() === 'OPTIONS') {
    return {
      status: 204,
      headers,
      body: {
        mode,
        receivedOrigin: requestOrigin,
        allowedOriginHeader,
        serverExecuted: true,
        timetableSample: [],
        note: 'Preflight OPTIONS response returned by server.',
      },
    };
  }

  return {
    status: 200,
    headers,
    body: {
      mode,
      receivedOrigin: requestOrigin,
      allowedOriginHeader,
      serverExecuted: true,
      timetableSample: [
        { course: 'CS204 · Systems & Security', room: 'SEAS-302', time: '10:00' },
        { course: 'CS301 · Database Internals', room: 'SEAS-114', time: '14:00' },
      ],
      note:
        mode === 'strict'
          ? 'The server executed and replied 200 OK, but browsers block cross-origin JS from reading this response because Access-Control-Allow-Origin does not match.'
          : mode === 'misconfigured'
            ? 'Returning * together with Access-Control-Allow-Credentials: true is rejected by browsers on credentialed fetches.'
            : 'Server explicitly echoed the requesting Origin with CORS headers, so the browser allows JS to read the JSON.',
    },
  };
}
