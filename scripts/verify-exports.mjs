import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import jsQR from 'jsqr';
import { drawGuestName, drawPersonalization } from '../lib/invitation.ts';
import { DEFAULT_PLACEMENT, IMAGE_WIDTH, IMAGE_HEIGHT } from '../lib/model.ts';
if (!process.env.SITE_ORIGIN) throw new Error('Set SITE_ORIGIN to the deployment origin.');
const origin = new URL(process.env.SITE_ORIGIN).origin;
const { guests } = JSON.parse(
  await fs.readFile('work/verification.json', 'utf8'),
);
const image = await loadImage('public/reception-access-card.png');
const source = createCanvas(IMAGE_WIDTH, IMAGE_HEIGHT),
  sourceCtx = source.getContext('2d');
sourceCtx.drawImage(image, 0, 0);
const baseline = sourceCtx.getImageData(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT).data;
for (const [index, guest] of guests.entries()) {
  const url = `${origin}/pass/${guest.token}`;
  for (const size of [180, 200, DEFAULT_PLACEMENT.size]) {
    const canvas = createCanvas(IMAGE_WIDTH, IMAGE_HEIGHT),
      ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    drawGuestName(ctx, guest.name);
    const placement = {
      x: DEFAULT_PLACEMENT.x,
      y: DEFAULT_PLACEMENT.y,
      size,
    };
    drawPersonalization(ctx, url, placement);
    const pixels = ctx.getImageData(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);
    const decoded = jsQR(new Uint8ClampedArray(pixels.data), IMAGE_WIDTH, IMAGE_HEIGHT);
    assert.equal(
      decoded?.data,
      url,
      `${guest.name}: ${size}px P&C QR must scan`,
    );
    if (size === DEFAULT_PLACEMENT.size) {
      for (let y = 0; y < IMAGE_HEIGHT; y++)
        for (let x = 0; x < IMAGE_WIDTH; x++) {
          if (x >= placement.x && x < placement.x + size && y >= placement.y && y < placement.y + size) continue;
          if (x >= 900 && x < 1340 && y >= 235 && y < 390) continue;
          const p = (y * IMAGE_WIDTH + x) * 4;
          for (let c = 0; c < 4; c++)
            assert.equal(
              pixels.data[p + c],
              baseline[p + c],
              'No label or artwork changes outside the QR square',
            );
        }
      await fs.writeFile(
        `work/test-invitations/${String(index + 1).padStart(2, '0')}-${guest.name}.png`,
        canvas.toBuffer('image/png'),
      );
    }
  }
}
console.log(
  'PASS: all 7 P&C monogram QR codes decode at the tested sizes. No artwork changes outside the QR square.',
);
