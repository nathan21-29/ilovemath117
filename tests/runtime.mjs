import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Exercise exactly the vendored browser libraries used by the application.
globalThis.window = globalThis;
for (const name of ['mathjs/math.min.js', 'seedrandom/seedrandom.min.js', 'katex/katex.min.js']) {
  vm.runInThisContext(await readFile(new URL(`../vendor/${name}`, import.meta.url), 'utf8'), { filename: name });
}

export const { chapters } = await import('../js/chapters/index.js');
export const { Rng } = await import('../js/util.js');
export const { grade, parseEntry } = await import('../js/answers.js');
export const katex = globalThis.katex;
