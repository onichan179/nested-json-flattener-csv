// Runs main.ts against every official example in the kit and compares the
// output byte for byte with the reference .out files.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const here = new URL('.', import.meta.url).pathname;
const kitExamples = join(here, '..', '..', 'u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce-kit', 'examples');
const cases = ['ex1-brief', 'ex2-edges', 'ex3-empty', 'ex4-no-columns', 'p1-practice'];

let failed = 0;
for (const name of cases) {
  const inDir = join(here, 'tmp-in');
  const outDir = join(here, 'tmp-out');
  rmSync(inDir, { recursive: true, force: true });
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(inDir, { recursive: true });
  copyFileSync(join(kitExamples, 'input', name + '.in'), join(inDir, name + '.in'));
  const started = performance.now();
  execFileSync('node', [join(here, '..', 'main.ts')], {
    env: { ...process.env, MAKEFUN_INPUT_DIR: inDir, MAKEFUN_OUTPUT_DIR: outDir },
    stdio: 'pipe',
  });
  const ms = performance.now() - started;
  const actual = readFileSync(join(outDir, name + '.out'));
  const expected = readFileSync(join(kitExamples, 'reference', name + '.out'));
  const ok = actual.equals(expected);
  if (!ok) failed++;
  console.log((ok ? '  ok  ' : 'FAIL  ') + name + '  ' + actual.length + ' bytes  ' + ms.toFixed(0) + ' ms (incl. node start)');
  if (!ok) {
    console.log('  expected head:', JSON.stringify(expected.subarray(0, 200).toString()));
    console.log('  actual   head:', JSON.stringify(actual.subarray(0, 200).toString()));
  }
}
console.log(failed ? failed + ' failed' : 'all ' + cases.length + ' examples byte-identical');
process.exitCode = failed ? 1 : 0;
