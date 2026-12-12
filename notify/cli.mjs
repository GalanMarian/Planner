// Verificare locală a mesajelor:
//   node notify/cli.mjs morning            doar afișează (nu trimite)
//   node notify/cli.mjs evening
//   node notify/cli.mjs activity           ce i s-ar trimite celuilalt acum
//   VAPID_PRIVATE_KEY=... node notify/cli.mjs morning --send [marian|andreea]
//                                          trimite acum (test), fără să marcheze ziua
import { run } from "./messages.js";

const mode = process.argv[2] || "morning";
const send = process.argv.includes("--send");
const only = process.argv.find(a => a === "marian" || a === "andreea");
const log = await run({ mode, dry: !send, force: send, only, privateKey: process.env.VAPID_PRIVATE_KEY });
console.log(log.join("\n"));
