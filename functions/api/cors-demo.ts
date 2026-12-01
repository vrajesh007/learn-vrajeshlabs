import { handleCorsDemo } from '../../src/lib/apiHandlers';

interface PagesContext {
  request: Request;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request } = context;
  const result = handleCorsDemo({
    method: request.method,
    url: request.url,
    origin: request.headers.get('origin'),
  });

  if (result.status === 204) {
    return new Response(null, { status: 204, headers: result.headers });
  }

  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: result.headers,
  });
}
