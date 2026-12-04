import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const frameworks = ['javascript', 'react', 'vue', 'angular'];
const output = path('../build/routebar-fixtures/');

await build({
  entryPoints: Object.fromEntries(frameworks.map((name) => [name, path(`../tests/fixtures/${name}.ts`)])),
  outdir: output,
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  define: { 'process.env.NODE_ENV': '"production"' },
});

await mkdir(output, { recursive: true });
await Promise.all(frameworks.map((name) => writeFile(`${output}${name}.html`, `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${name} fixture</title><link rel="stylesheet" href="./${name}.css"></head>
<body><main id="fixture"></main><script type="module" src="./${name}.js"></script></body>
</html>`)));
