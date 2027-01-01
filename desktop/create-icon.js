const fs = require('node:fs');
const path = require('node:path');

const size = 256;
const samples = 4;
const scale = size / 24;

function curve(a, b, c, d, t) {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
  ];
}

function outline(start, segments) {
  const points = [start];
  let current = start;
  for (const [a, b, end] of segments) {
    for (let i = 1; i <= 24; i++) points.push(curve(current, a, b, end, i / 24));
    current = end;
  }
  return points;
}

function contains(polygon, x, y) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const pear = outline([12, 5], [
  [[11.5, 7.5], [10, 9], [8.1, 10]],
  [[5.7, 11.1], [4.2, 13.4], [4.2, 16.5]],
  [[4.2, 21.7], [7.3, 25.5], [12, 25.5]],
  [[16.7, 25.5], [19.8, 21.7], [19.8, 16.5]],
  [[19.8, 13.4], [18.3, 11.1], [15.9, 10]],
  [[14, 9], [12.5, 7.5], [12, 5]]
]);
const leaf = [[13.1, 4.2], [14, 2.6], [16, 2.2], [18.5, 3], [17.3, 4.7], [15.1, 5.1]];
const stem = [[11.7, 7.2], [12.4, 7.4], [13.4, 3.2], [12.7, 3.1]];

const pixels = Buffer.alloc(size * size * 4);
for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    let pearHits = 0, leafHits = 0, stemHits = 0;
    for (let sy = 0; sy < samples; sy++) {
      for (let sx = 0; sx < samples; sx++) {
        const px = (x + (sx + 0.5) / samples) / scale;
        const py = (y + (sy + 0.5) / samples) / scale;
        if (contains(leaf, px, py)) leafHits++;
        else if (contains(stem, px, py)) stemHits++;
        else if (contains(pear, px, py)) pearHits++;
      }
    }
    const hits = pearHits + leafHits + stemHits;
    if (!hits) continue;
    const at = ((size - 1 - y) * size + x) * 4;
    let color;
    if (leafHits) color = [75, 112, 38];
    else if (stemHits) color = [89, 66, 35];
    else color = [200, 243, 106];
    pixels[at] = color[2];
    pixels[at + 1] = color[1];
    pixels[at + 2] = color[0];
    pixels[at + 3] = Math.round(hits / (samples * samples) * 255);
  }
}

const maskSize = Math.ceil(size / 32) * 4 * size;
const imageSize = 40 + pixels.length + maskSize;
const ico = Buffer.alloc(22 + imageSize);
ico.writeUInt16LE(0, 0);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico[6] = 0;
ico[7] = 0;
ico[8] = 0;
ico[9] = 0;
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(imageSize, 14);
ico.writeUInt32LE(22, 18);
ico.writeUInt32LE(40, 22);
ico.writeInt32LE(size, 26);
ico.writeInt32LE(size * 2, 30);
ico.writeUInt16LE(1, 34);
ico.writeUInt16LE(32, 36);
ico.writeUInt32LE(0, 38);
ico.writeUInt32LE(pixels.length, 42);
pixels.copy(ico, 62);
fs.writeFileSync(path.join(__dirname, 'pear.ico'), ico);
