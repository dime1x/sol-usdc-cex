export interface Env {
  APP_ENV: string;
  SOLANA_CLUSTER: string;
  MARKET_SYMBOL: string;
  MARKET_ROOM: DurableObjectNamespace;
}

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*' }
});

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: {
      'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS',
      'access-control-allow-headers': 'content-type,authorization'
    }});
    if (url.pathname === '/api/health') {
      return json({ ok: true, service: 'sol-usdc-cex-api', environment: env.APP_ENV, cluster: env.SOLANA_CLUSTER, timestamp: new Date().toISOString() });
    }
    if (url.pathname === '/api/market') {
      return json({ symbol: env.MARKET_SYMBOL, baseAsset: 'SOL', quoteAsset: 'USDC', cluster: env.SOLANA_CLUSTER, status: 'preview', liveTradingEnabled: false });
    }
    if (url.pathname === '/api/market/stream') {
      const id = env.MARKET_ROOM.idFromName(env.MARKET_SYMBOL);
      return env.MARKET_ROOM.get(id).fetch(request);
    }
    return json({ error: 'not_found' }, 404);
  }
};

/**
 * Realtime market room placeholder.
 * Phase 1 only accepts WebSocket connections and returns a clear preview status.
 * Do not add order matching or balance mutation here until the transactional ledger
 * and deterministic matching design has been implemented and tested.
 */
export class MarketRoom {
  constructor(private state: DurableObjectState) {}
  async fetch(request: Request): Promise<Response> {
    const upgrade = request.headers.get('Upgrade');
    if (upgrade !== 'websocket') return json({ room: 'SOL/USDC', status: 'preview', websocket: 'required' });
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    server.accept();
    server.send(JSON.stringify({ type: 'status', market: 'SOL/USDC', mode: 'preview', message: 'Live market stream is not connected yet.' }));
    server.addEventListener('message', event => {
      if (event.data === 'ping') server.send(JSON.stringify({ type: 'pong', at: new Date().toISOString() }));
    });
    return new Response(null, { status: 101, webSocket: client });
  }
}
