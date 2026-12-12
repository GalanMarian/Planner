// Cloudflare Worker, pornit din cron la fiecare 5 minute (vezi wrangler.toml):
// - la 8:00 și 21:00 ora României: rezumatul zilei (fusul orar e verificat în messages.js)
// - oricând între 7 și 23: îi spune celuilalt ce ai bifat sau ai adăugat
//
// Test manual: node notify/cli.mjs morning --send (vezi cli.mjs).
// Dacă activezi adresa workers.dev, merge și din browser:
//   https://<worker>.workers.dev/?secret=<TEST_SECRET>&mode=morning&p=marian

import { run } from "./messages.js";

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run({ privateKey: env.VAPID_PRIVATE_KEY }).then(log => console.log(log.join("\n"))));
  },

  async fetch(req, env) {
    const u = new URL(req.url);
    if (!env.TEST_SECRET || u.searchParams.get("secret") !== env.TEST_SECRET) {
      return new Response("Planner notify worker ✓", { status: 200 });
    }
    const mode = u.searchParams.get("mode") === "evening" ? "evening" : "morning";
    const log = await run({
      mode, force: true, only: u.searchParams.get("p") || undefined,
      dry: u.searchParams.has("dry"), privateKey: env.VAPID_PRIVATE_KEY
    });
    return new Response(log.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
};
