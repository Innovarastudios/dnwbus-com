import fs from 'node:fs/promises';
import path from 'node:path';
import fg from 'fast-glob';
import { loadFile, ProxifiedModule, writeFile } from 'magicast';
import { deepMergeObject } from 'magicast/helpers';
import { readPackageJSON } from 'pkg-types';

async function extractImports(mod: ProxifiedModule<any>) {
  // get a list of import specifiers
  const imports = [...new Set(mod.imports.$items.map((i) => i.from))];

  return imports;
}

async function resolveImports(
  imports: string[],
  importMap: Map<string, string>,
) {
  for (const importSpecifier of imports) {
    // if already in map, skip
    if (importMap.has(importSpecifier)) {
      continue;
    }

    // skip relative imports
    if (importSpecifier.startsWith('.')) {
      continue;
    }

    const localPackageJson = await readPackageJSON();

    // find version of npm package in package.json
    const version = localPackageJson.dependencies?.[importSpecifier];
    if (!version) {
      throw new Error(`Package ${importSpecifier} not found in package.json`);
    }

    // add to import map
    importMap.set(importSpecifier, version);
  }
}

async function modifyImports(
  mod: ProxifiedModule<any>,
  importMap: Map<string, string>,
) {
  for (const i of mod.imports.$items) {
    const oldFrom = i.from;
    const version = importMap.get(oldFrom);

    if (version) {
      const newFrom = `npm:${oldFrom}@${version}`;
      deepMergeObject(i.$declaration, {
        source: {
          value: newFrom,
        },
      });
      console.log(`${oldFrom} -> ${newFrom}`);
    }
  }
}

async function build() {
  const rootUrl = new URL('..', import.meta.url);
  console.log('🚀 ~ build ~ rootUrl.pathname:', rootUrl.pathname);

  const srcUrl = new URL('emails', rootUrl);
  console.log('🚀 ~ build ~ srcUrl.pathname:', srcUrl.pathname);

  const outUrl = new URL('dist', rootUrl);
  console.log('🚀 ~ build ~ outUrl.pathname:', outUrl.pathname);

  // create dist directory
  console.log('🚀 ~ build ~ creating dist directory');
  await fs.mkdir(outUrl.pathname, { recursive: true });
  console.log('🚀 ~ build ~ dist directory created');

  const importMap = new Map<string, string>();

  // process each template
  for await (const template of fg.stream('**/*.tsx', {
    cwd: srcUrl.pathname,
  })) {
    const templatePath = path.join(srcUrl.pathname, template.toString());
    console.log('🚀 ~ build ~ templatePath:', templatePath);
    const mod = await loadFile(templatePath);
    console.log('🚀 ~ build ~ mod:', mod);
    const imports = await extractImports(mod);
    console.log('🚀 ~ build ~ imports:', imports);
    await resolveImports(imports, importMap);
    console.log('🚀 ~ build ~ importMap:', importMap);
    await modifyImports(mod, importMap);

    // write to dist
    const outPath = path.join(outUrl.pathname, template.toString());
    await writeFile(mod, outPath);
  }

  console.log('🚀 ~ build ~ importMap:', importMap);
}

build()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
