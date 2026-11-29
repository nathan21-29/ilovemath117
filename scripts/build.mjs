import { cp, mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
await mkdir(output, { recursive: true });
await copyFile(join(root, 'index.html'), join(output, 'index.html'));
for (const directory of ['css', 'js', 'assets', 'vendor']) {
  await cp(join(root, directory), join(output, directory), { recursive: true });
}
await copyFile(join(root, 'THIRD_PARTY.md'), join(output, 'THIRD_PARTY.md'));
console.log(`Static site built in ${output}`);
