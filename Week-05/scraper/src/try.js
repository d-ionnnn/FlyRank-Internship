import { mkdir, readFile, writeFile } from 'node:fs/promises'

const pageURL = 'https://books.toscrape.com/';
const cacheDir = new URL('../cache/', import.meta.url);
const cacheFile = new URL('../cache/catalogue-page-1.html', import.meta.url);

await mkdir(cacheDir, { recursive: true })

let html;

try {
    html = await readFile(cacheFile, 'utf-8');
    console.log('CACHE HIT')
} catch (error) {
    if (error.code !== 'ENOENT') throw error;

    console.log('FETCH')
    const response = await fetch(pageURL, {
        headers: {'User-Agent': 'FlyRankInternshipA9/1.0 https://github.com/d-ionnnn/FlyRank-Internship'},
        signal: AbortSignal.timeout(10_000)
    });

    if (response.status !== 200) {
        throw new Error(`Fetch Failed: HTTP: ${response.status} for ${pageURL}`)
    }

    html = await response.text();
    await writeFile(cacheFile, html, 'utf-8');
}

console.log(`bytes=${Buffer.byteLength(html, 'utf-8')}`)





