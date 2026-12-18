import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const root = process.cwd();
const svg = await readFile(path.join(root, 'assets', 'log-ore.svg'));
const pngPath = path.join(root, 'assets', 'log-ore.png');
const icoPath = path.join(root, 'assets', 'log-ore.ico');

await sharp(svg).resize(512, 512).png().toFile(pngPath);

// Windows ICO readers (including the NSIS installer compiler) expect
// icon frames no larger than 256x256. Include the common Windows sizes.
const frames = await Promise.all([256, 128, 64, 48, 32, 16].map((size) =>
  sharp(svg).resize(size, size).png().toBuffer()
));
const ico = await pngToIco(frames);
await writeFile(icoPath, ico);
console.log('Created Log Ore PNG and multi-resolution Windows ICO (256/128/64/48/32/16).');
