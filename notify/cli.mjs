// Verificare locală a mesajelor, fără să trimită nimic:
//   node notify/cli.mjs morning
//   node notify/cli.mjs evening
import { run } from "./messages.js";

const mode = process.argv[2] || "morning";
const log = await run({ mode, dry: true });
console.log(log.join("\n"));
