// Hands phones the servers they need to reach each other from different networks.
// With TURN_KEY_ID and TURN_KEY_API_TOKEN set (a Cloudflare Realtime TURN key), that includes a relay;
// without them it returns an empty list and the game falls back to direct connections only.
const json = body => Response.json(body, { headers: { 'cache-control': 'no-store' } });

export async function GET() {
  const { TURN_KEY_ID: id, TURN_KEY_API_TOKEN: token } = process.env;
  if (!id || !token) return json({ iceServers: [] });
  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${id}/credentials/generate-ice-servers`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      // Short-lived, so a copied credential is soon useless.
      body: JSON.stringify({ ttl: 14400 }),
      signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) throw new Error(`TURN ${r.status}`);
    const { iceServers } = await r.json();
    return json({ iceServers: [iceServers].flat() });
  } catch (e) {
    console.error(e.message);
    return json({ iceServers: [] });
  }
}
