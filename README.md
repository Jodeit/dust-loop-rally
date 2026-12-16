# Dust Loop Rally

Top-down dirt racer for phones. One static file (index.html), no build step.
The host taps "Host friends with a QR code" and up to three others scan to join.

Bundles qrcode-generator 1.4.4 and PeerJS 1.5.4 (both MIT).

Play: https://dust-loop-rally.vercel.app

Records: api/scores.js stores all-time times in Vercel Blob. Connect a Blob store to the project (Storage tab), then redeploy.
