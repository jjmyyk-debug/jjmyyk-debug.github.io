import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

const webDir = new URL('../dist/', import.meta.url);
const root = new URL('../', import.meta.url);
const local = path => new URL(path, root);
await mkdir(new URL('vendor/css/', webDir), { recursive: true });
const assets = [
    ['@fortawesome/fontawesome-free/css/all.min.css', 'vendor/css/all.min.css'],
    ['@fortawesome/fontawesome-free/webfonts', 'vendor/webfonts'],
    ['chart.js/dist/chart.umd.js', 'vendor/chart.umd.js'],
    ['xlsx/dist/xlsx.full.min.js', 'vendor/xlsx.full.min.js']
];
for (const [file, target] of assets) {
    await cp(local('node_modules/' + file), new URL(target, webDir), { recursive: true });
}

const files = [
    ['https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css', 'vendor/css/all.min.css'],
    ['https://cdn.jsdelivr.net/npm/chart.js', 'vendor/chart.umd.js'],
    ['https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', 'vendor/xlsx.full.min.js']
];
let html = await readFile(local('index.html'), 'utf8');
for (const [from, to] of files) {
    if (!html.includes(from)) throw new Error('Asset URL changed: ' + from);
    html = html.replace(from, to);
}
html = html.replace('    <title>', '    <script src="native-bridge.js" defer></script>\n    <title>');
await writeFile(new URL('index.html', webDir), html);
await build({
    absWorkingDir: root.pathname,
    entryPoints: ['src/native-bridge.js'],
    outfile: new URL('native-bridge.js', webDir).pathname,
    bundle: true,
    target: 'safari15'
});
