import { handleAuthDemo } from '../../src/lib/apiHandlers';

interface PagesContext {
  request: Request;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request } = context;
  const url = new URL(request.url);
  const result = handleAuthDemo({
    method: request.method,
    url: request.url,
    cookieHeader: request.headers.get('cookie'),
    isHttps: url.protocol === 'https:',
  });

  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: result.headers,
  });
}
