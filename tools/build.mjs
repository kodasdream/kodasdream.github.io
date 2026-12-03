// Rebuilds every generated page, in the order they depend on each other: node tools/build.mjs
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const T = path.dirname(fileURLToPath(import.meta.url));
const run = (cmd, f) => execFileSync(cmd, [path.join(T, f)], { stdio: 'inherit' });
run(process.execPath, 'make-lifting.mjs');
run('python3', 'make-work.py');
run(process.execPath, 'make-newsletter.mjs');
