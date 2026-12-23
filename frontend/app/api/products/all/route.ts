import type { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const api = process.env.QATU_INTERNAL_API_URL;
  if (!api) {
    return Response.json({ message: 'Catálogo indisponível' }, { status: 503 });
  }

  const catalog = new URL('/products/all', api);
  catalog.search = request.nextUrl.search;

  const headers = new Headers();
  const authorization = request.headers.get('authorization');
  if (authorization) headers.set('authorization', authorization);

  try {
    const upstream = await fetch(catalog, {
      headers,
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        'content-type': upstream.headers.get('content-type') ?? 'application/json',
        'cache-control': 'no-store',
      },
    });
  } catch {
    return Response.json({ message: 'Falha ao consultar o catálogo' }, { status: 502 });
  }
}
