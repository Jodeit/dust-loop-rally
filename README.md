# Dust Loop Rally

Top-down dirt racer for phones. One static file (index.html), no build step.
The host taps "Host friends with a QR code" and up to three others scan to join.

Bundles qrcode-generator 1.4.4 (MIT), PeerJS 1.5.4 (MIT), and jsQR 1.4.0 (Apache-2.0).

Play: https://dust-loop-rally.vercel.app

Records: api/scores.js stores all-time times in Vercel Blob. Connect a Blob store to the project (Storage tab), then redeploy.

Playing across networks: phones connect directly when they can. To add a relay for when they can't, create a Cloudflare Realtime TURN key, set TURN_KEY_ID and TURN_KEY_API_TOKEN in the Vercel project, then redeploy. api/ice.js hands out short-lived credentials from them.
