import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');

const staticFiles = [
    'index.html',
    'about.html',
    'products.html',
    '404.html',
    'style.css',
    'about.css',
    'script.js',
    '_headers',
    '_redirects',
    'robots.txt',
    'sitemap.xml',
];

const staticDirs = ['assets'];

/**
 * Minifies CSS comments and excess whitespace without altering string/SVG data URIs.
 */
function minifyCss(css) {
    return css
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\s*([{}:;,])\s*/g, '$1')
        .replace(/;}/g, '}')
        .replace(/\n+/g, '')
        .trim();
}

/**
 * Recursively copies a directory into targetDir.
 */
function copyDir(src, dest) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        if (entry.name.startsWith('.')) continue;
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);
        if (entry.isDirectory()) {
            copyDir(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

/**
 * Verifies every local src/href in built HTML files exists in dist/.
 */
function verifyBuild(targetDir) {
    const htmlFiles = ['index.html', 'about.html', 'products.html', '404.html'];
    const missing = [];

    for (const file of htmlFiles) {
        const content = fs.readFileSync(path.join(targetDir, file), 'utf8');
        const matches = content.matchAll(/(?:src|href)="([^"]+)"/g);
        for (const [, rawTarget] of matches) {
            if (/^(https?:|mailto:|#)/i.test(rawTarget)) continue;
            const cleanTarget = rawTarget.split('#')[0].replace(/^\//, '');
            if (!cleanTarget) continue;
            if (!fs.existsSync(path.join(targetDir, cleanTarget))) {
                missing.push(`${file} -> ${rawTarget}`);
            }
        }
    }

    if (missing.length > 0) {
        throw new Error(`Broken local references in dist/:\n${missing.join('\n')}`);
    }
}

function build() {
    fs.rmSync(distDir, { recursive: true, force: true });
    fs.mkdirSync(distDir, { recursive: true });

    let totalBytes = 0;

    for (const file of staticFiles) {
        const srcPath = path.join(rootDir, file);
        if (!fs.existsSync(srcPath)) {
            throw new Error(`Missing required source file: ${file}`);
        }
        const destPath = path.join(distDir, file);

        if (file.endsWith('.css')) {
            const raw = fs.readFileSync(srcPath, 'utf8');
            const out = minifyCss(raw);
            fs.writeFileSync(destPath, out, 'utf8');
            totalBytes += Buffer.byteLength(out);
        } else {
            fs.copyFileSync(srcPath, destPath);
            totalBytes += fs.statSync(destPath).size;
        }
    }

    for (const dir of staticDirs) {
        const srcDir = path.join(rootDir, dir);
        const destSubDir = path.join(distDir, dir);
        copyDir(srcDir, destSubDir);
        for (const item of fs.readdirSync(destSubDir)) {
            const stat = fs.statSync(path.join(destSubDir, item));
            if (stat.isFile()) totalBytes += stat.size;
        }
    }

    verifyBuild(distDir);
    console.log(`Cloudflare build ready in ./dist (${(totalBytes / 1024).toFixed(1)} KB total).`);
}

build();
