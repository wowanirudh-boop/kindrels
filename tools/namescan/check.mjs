import { scanRepo } from './scan.mjs';

const findings = scanRepo(process.cwd());
for (const f of findings) console.error(`${f.file}:${f.line}  denylisted term (hash ${f.hash.slice(0, 12)})`);
if (findings.length) {
  console.error(`namescan: ${findings.length} franchise term(s) found; reword them neutrally`);
  process.exit(1);
}
console.log('namescan: ok');
