import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const root = process.cwd();
const svg = await readFile(path.join(root, 'assets', 'log-ore.svg'));
const pngPath = path.join(root, 'assets', 'log-ore.png');
const icoPath = path.join(root, 'assets', 'log-ore.ico');

await sharp(svg).resize(512, 512).png().toFile(pngPath);
const ico = await pngToIco([pngPath]);
await writeFile(icoPath, ico);
console.log('Created Log Ore PNG and ICO icons.');
