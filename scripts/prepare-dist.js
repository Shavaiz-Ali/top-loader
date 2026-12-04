import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const commonjs = join(dist, 'cjs');

if (existsSync(commonjs)) {
  if (realpathSync(commonjs) !== commonjs) throw new Error('Unexpected CommonJS output path');
  rmSync(commonjs, { recursive: true });
}

function writeCommonJS(source, target) {
  mkdirSync(target, { recursive: true });
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    if (['cjs', 'angular.js', 'angular.d.ts'].includes(entry.name)) continue;

    const input = join(source, entry.name);
    const output = join(target, entry.name);
    if (entry.isDirectory()) {
      writeCommonJS(input, output);
    } else if (entry.name.endsWith('.js')) {
      const compiled = ts.transpileModule(readFileSync(input, 'utf8'), {
        fileName: entry.name,
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
      });
      writeFileSync(output, compiled.outputText.replace(/^\/\/# sourceMappingURL=.*$/m, ''));
    } else if (entry.name.endsWith('.d.ts')) {
      writeFileSync(output, readFileSync(input, 'utf8').replace(/^\/\/# sourceMappingURL=.*$/m, ''));
    }
  }
}

writeCommonJS(dist, commonjs);
copyFileSync(new URL('../src/styles.css', import.meta.url), join(dist, 'styles.css'));
writeFileSync(join(commonjs, 'package.json'), '{"type":"commonjs"}\n');
