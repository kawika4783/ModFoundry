import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { generateFabric1211Source } from '../apps/api/src/projects/fabric-1211-source';
import { fabric1211GradleFiles } from '../apps/api/src/projects/fabric-1211-gradle';

const destination = process.argv[2];
if (!destination) throw new Error('Usage: tsx scripts/emit-fabric-fixture.ts <output-directory>');

const profile = { key: 'java-1.21.1-fabric-candidate', revision: 1, edition: 'JAVA', gameVersion: '1.21.1', loader: 'FABRIC' };

async function main() {
  for (const [kind, document] of [
    ['item', { kind: 'item', identifier: 'smoke_item', displayName: 'Smoke Item', stackSize: 16 }],
    ['block', { kind: 'block', identifier: 'smoke_block', displayName: 'Smoke Block', hardness: 2.5, lightLevel: 12 }],
  ] as const) {
    const root = resolve(destination, kind);
    const generated = generateFabric1211Source(profile, `smoke-${kind}-abcd1234`, document);
    for (const [relativePath, content] of Object.entries({ ...generated.files, ...fabric1211GradleFiles })) {
      const path = resolve(root, relativePath);
      if (!path.startsWith(root + sep)) throw new Error('Invalid generated path');
      await mkdir(resolve(path, '..'), { recursive: true });
      await writeFile(path, content, { flag: 'wx' });
    }
    process.stdout.write(`Emitted ${kind} fixture: ${join(root, 'build.gradle')}\n`);
  }
}
void main();
