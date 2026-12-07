import { scanRoots } from './scan.mjs';

const findings = scanRoots(process.cwd());
for (const f of findings) console.error(`${f.file}:${f.line}  ${f.why}`);
if (findings.length) {
  console.error(`purity: ${findings.length} banned use(s) in the pure layers`);
  process.exit(1);
}
console.log('purity: ok');
