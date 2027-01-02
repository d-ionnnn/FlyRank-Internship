import { mkdir, readFile, writeFile } from 'node:fs/promises';

const pageUrl = 'https://books.toscrape.com/';
const cacheDir = new URL('../cache/', import.meta.url);
const cacheFile = new URL('../cache/catalogue-page-1.html', import.meta.url);

await mkdir(cacheDir, { recursive: true });

let html;

try {
  html = await readFile(cacheFile, 'utf8');
  console.log('CACHE HIT');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;

  console.log('FETCH');
  const response = await fetch(pageUrl, {
    headers: {
      'User-Agent':
        'FlyRankInternship-A1/1.0 (https://github.com/d-ionnnn/FlyRank-Internship)',
    },
    signal: AbortSignal.timeout(10_000),
  });

  if (response.status !== 200) {
    throw new Error(`Fetch failed: HTTP ${response.status} for ${pageUrl}`);
  }

  html = await response.text();
  await writeFile(cacheFile, html, 'utf8');
}

console.log(`bytes=${Buffer.byteLength(html, 'utf8')}`);