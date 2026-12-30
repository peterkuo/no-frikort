// Nordic fjord-blue medical cross icon for no-frikort.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}
mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = Math.abs(x + 0.5 - n / 2);
      const dy = Math.abs(y + 0.5 - n / 2);
      const inCross = (dx < n * 0.085 && dy < n * 0.28) || (dy < n * 0.085 && dx < n * 0.28);
      const inRing = Math.hypot(dx, dy) > n * 0.36 && Math.hypot(dx, dy) < n * 0.41;
      const color = inCross ? 0xf4f7f9 : (inRing ? 0x6cb4d4 : 0x134e6f);
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
