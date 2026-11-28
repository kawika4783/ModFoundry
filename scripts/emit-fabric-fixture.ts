import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { generateFabric1211Source } from '../apps/api/src/projects/fabric-1211-source';

const destination = process.argv[2];
if (!destination) throw new Error('Usage: tsx scripts/emit-fabric-fixture.ts <output-directory>');

const profile = { key: 'java-1.21.1-fabric-candidate', revision: 1, edition: 'JAVA', gameVersion: '1.21.1', loader: 'FABRIC' };
const build = `plugins { id 'fabric-loom' version '1.7.4' }\n\nversion = '1.0.0'\ngroup = 'com.modfoundry.generated'\n\nbase { archivesName = 'modfoundry-smoke' }\n\ndependencies {\n    minecraft 'com.mojang:minecraft:1.21.1'\n    mappings 'net.fabricmc:yarn:1.21.1+build.3:v2'\n    modImplementation 'net.fabricmc:fabric-loader:0.16.14'\n}\n\ntasks.withType(JavaCompile).configureEach { it.options.release = 21 }\n`;
const settings = `pluginManagement {\n    repositories {\n        maven { url = 'https://maven.fabricmc.net/' }\n        gradlePluginPortal()\n    }\n}\nrootProject.name = 'modfoundry-smoke'\n`;

async function main() {
  for (const [kind, document] of [
    ['item', { kind: 'item', identifier: 'smoke_item', displayName: 'Smoke Item', stackSize: 16 }],
    ['block', { kind: 'block', identifier: 'smoke_block', displayName: 'Smoke Block', hardness: 2.5, lightLevel: 12 }],
  ] as const) {
    const root = resolve(destination, kind);
    const generated = generateFabric1211Source(profile, `smoke-${kind}-abcd1234`, document);
    for (const [relativePath, content] of Object.entries({ ...generated.files, 'build.gradle': build, 'settings.gradle': settings })) {
      const path = resolve(root, relativePath);
      if (!path.startsWith(root + sep)) throw new Error('Invalid generated path');
      await mkdir(resolve(path, '..'), { recursive: true });
      await writeFile(path, content, { flag: 'wx' });
    }
    process.stdout.write(`Emitted ${kind} fixture: ${join(root, 'build.gradle')}\n`);
  }
}
void main();
