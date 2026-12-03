import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import ffmpegPath from 'ffmpeg-static';

const ROOT = process.cwd();
const RAW_EXPLODED = path.join(ROOT, 'assets', 'raw', 'exploded-layers.jpg');
const RAW_360 = path.join(ROOT, 'assets', 'raw', 'burger-360-grid.jpg');
const LAYERS_DIR = path.join(ROOT, 'assets', 'layers');
const VIDEOS_DIR = path.join(ROOT, 'assets', 'videos');
const TMP_EXPLODED = path.join(ROOT, 'assets', 'tmp_exploded');
const TMP_360 = path.join(ROOT, 'assets', 'tmp_360');
const OUT_EXPLODED = path.join(ROOT, 'public', 'frames', 'exploded');
const OUT_360 = path.join(ROOT, 'public', 'frames', 'turnaround');

for (const dir of [LAYERS_DIR, VIDEOS_DIR, TMP_EXPLODED, TMP_360, OUT_EXPLODED, OUT_360]) {
  fs.mkdirSync(dir, { recursive: true });
}

function clearDir(dir) {
  for (const f of fs.readdirSync(dir)) {
    fs.unlinkSync(path.join(dir, f));
  }
}

if (process.argv.includes('--only-360')) {
  clearDir(TMP_360);
  clearDir(OUT_360);
} else {
  clearDir(TMP_EXPLODED);
  clearDir(TMP_360);
  clearDir(OUT_EXPLODED);
  clearDir(OUT_360);
}

/**
 * Flood-fill background alpha removal from outer edges of a cropped band.
 * Keeps dark interior grill char 100% opaque while making pitch-black outer backdrop transparent.
 */
function floodFillAlpha(rgba, w, h, threshold = 24) {
  const visited = new Uint8Array(w * h);
  const isBg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    const p = idx * 4;
    const maxC = Math.max(rgba[p], rgba[p + 1], rgba[p + 2]);
    if (maxC <= threshold) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx / w) | 0;
    tryPush(x - 1, y);
    tryPush(x + 1, y);
    tryPush(x, y - 1);
    tryPush(x, y + 1);
  }

  // Soft 1-pixel edge feather + clean alpha
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (isBg[idx]) {
        rgba[p + 3] = 0;
      } else {
        // Check 4-neighbors for bg to anti-alias silhouette
        let bgNeighbors = 0;
        if (x > 0 && isBg[idx - 1]) bgNeighbors++;
        if (x < w - 1 && isBg[idx + 1]) bgNeighbors++;
        if (y > 0 && isBg[idx - w]) bgNeighbors++;
        if (y < h - 1 && isBg[idx + w]) bgNeighbors++;
        if (bgNeighbors > 0) {
          const lum = (rgba[p] * 0.299 + rgba[p + 1] * 0.587 + rgba[p + 2] * 0.114);
          const alpha = Math.min(255, Math.max(40, Math.round((lum / 48) * 255)));
          rgba[p + 3] = alpha;
        } else {
          rgba[p + 3] = 255;
        }
      }
    }
  }
}

function cropToContent(rgba, w, h) {
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] > 12) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return { buffer: rgba, w, h, centerX: w / 2 };

  // Compute weighted horizontal center of mass so all layers align on exact axis
  let sumX = 0, count = 0;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (rgba[(y * w + x) * 4 + 3] > 60) {
        sumX += x;
        count++;
      }
    }
  }
  const comX = count > 0 ? sumX / count : (minX + maxX) / 2;

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const out = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    const srcStart = ((minY + y) * w + minX) * 4;
    rgba.copy(out, y * cw * 4, srcStart, srcStart + cw * 4);
  }
  return { buffer: out, w: cw, h: ch, centerOffset: comX - (minX + cw / 2) };
}

async function extractExplodedLayers() {
  const { data, info } = await sharp(RAW_EXPLODED)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;

  // Bands from row brightness analysis:
  // 0: Top bun [68..276]
  // 1: Ember sauce [288..400]
  // 2: Butter lettuce [408..598]
  // 3: Heirloom tomato [599..732]
  // 4+5: Cheddar + Wagyu patty [734..1026]
  // 6: Shallots & pickles [1030..1148]
  // 7: Bottom bun [1152..1312]

  const simpleBands = [
    { idx: 0, y0: 66, y1: 278, name: 'top-bun' },
    { idx: 1, y0: 286, y1: 402, name: 'sauce' },
    { idx: 2, y0: 406, y1: 599, name: 'lettuce' },
    { idx: 3, y0: 598, y1: 733, name: 'tomato' },
    { idx: 6, y0: 1028, y1: 1150, name: 'pickles-shallots' },
    { idx: 7, y0: 1150, y1: 1314, name: 'bottom-bun' },
  ];

  const layers = new Array(8);

  for (const band of simpleBands) {
    const bh = band.y1 - band.y0;
    const buf = Buffer.alloc(W * bh * 4);
    data.copy(buf, 0, band.y0 * W * 4, band.y1 * W * 4);
    floodFillAlpha(buf, W, bh, 22);
    const cropped = cropToContent(buf, W, bh);
    await sharp(cropped.buffer, { raw: { width: cropped.w, height: cropped.h, channels: 4 } })
      .png()
      .toFile(path.join(LAYERS_DIR, `layer_${band.idx}.png`));
    layers[band.idx] = cropped;
  }

  // Separate Cheddar (idx 4) and Patty (idx 5) inside y0=733..1026
  const cy0 = 733;
  const cy1 = 1026;
  const ch = cy1 - cy0;
  const combined = Buffer.alloc(W * ch * 4);
  data.copy(combined, 0, cy0 * W * 4, cy1 * W * 4);
  floodFillAlpha(combined, W, ch, 22);

  const cheeseBuf = Buffer.alloc(W * ch * 4);
  const pattyBuf = Buffer.alloc(W * ch * 4);

  const isGoldenCheese = (r, g, b, a) => {
    if (a < 20) return false;
    // Bright golden cheddar: high R & G, strong yellow saturation vs blue, clearly brighter than dark brown beef
    const lum = r * 0.299 + g * 0.587 + b * 0.114;
    return lum > 110 && r > 145 && g > 98 && (r - b) > 78 && (g - b) > 42;
  };

  // Scan top-down per column to find contiguous cheddar edge (never jumps across black gap to patty!)
  const splitY = new Int32Array(W);
  for (let x = 0; x < W; x++) {
    // Only center triangle dips below 145; sides end around 128-145
    const maxDip = (x > 300 && x < 480) ? 185 : 146;
    let endY = 0;
    let seenCheese = false;
    let gapRun = 0;
    for (let y = 0; y < Math.min(ch, maxDip); y++) {
      const p = (y * W + x) * 4;
      const r = combined[p], g = combined[p + 1], b = combined[p + 2], a = combined[p + 3];
      if (isGoldenCheese(r, g, b, a)) {
        seenCheese = true;
        gapRun = 0;
        endY = y;
      } else if (seenCheese) {
        gapRun++;
        if (gapRun > 5) break;
      }
    }
    splitY[x] = seenCheese ? endY : 132;
  }

  // Smooth splitY horizontally
  const smoothSplit = new Int32Array(W);
  for (let x = 0; x < W; x++) {
    let sum = 0, cnt = 0;
    for (let dx = -2; dx <= 2; dx++) {
      const xx = Math.min(W - 1, Math.max(0, x + dx));
      sum += splitY[xx];
      cnt++;
    }
    smoothSplit[x] = Math.round(sum / cnt);
  }

  // Populate cheeseBuf strictly above smoothSplit[x], and pattyBuf cleanly from y >= 134 downward
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < W; x++) {
      const p = (y * W + x) * 4;
      const r = combined[p], g = combined[p + 1], b = combined[p + 2], a = combined[p + 3];

      if (y <= smoothSplit[x] && (y < 130 || isGoldenCheese(r, g, b, a))) {
        cheeseBuf[p] = r;
        cheeseBuf[p + 1] = g;
        cheeseBuf[p + 2] = b;
        cheeseBuf[p + 3] = a;
      }

      // Patty starts smoothly around y = 136 (below outer cheese corners, keeping full top sear crust)
      if (y >= 136) {
        const isTip = y <= smoothSplit[x] + 2 && x > 310 && x < 470 && (isGoldenCheese(r, g, b, a) || a < 20);
        if (!isTip && !isGoldenCheese(r, g, b, a)) {
          pattyBuf[p] = r;
          pattyBuf[p + 1] = g;
          pattyBuf[p + 2] = b;
          pattyBuf[p + 3] = a;
        } else if (y >= 146 && x > 310 && x < 470) {
          // Cleanly reconstruct the small center V-notch covered by the cheddar tip from just below on the patty
          const srcY = Math.min(ch - 1, y + 34);
          const sp = (srcY * W + x) * 4;
          pattyBuf[p] = Math.round(combined[sp] * 0.9);
          pattyBuf[p + 1] = Math.round(combined[sp + 1] * 0.9);
          pattyBuf[p + 2] = Math.round(combined[sp + 2] * 0.9);
          pattyBuf[p + 3] = combined[sp + 3];
        }
      }
    }
  }

  const cheeseCropped = cropToContent(cheeseBuf, W, ch);
  const pattyCropped = cropToContent(pattyBuf, W, ch);
  await sharp(cheeseCropped.buffer, { raw: { width: cheeseCropped.w, height: cheeseCropped.h, channels: 4 } })
    .png()
    .toFile(path.join(LAYERS_DIR, 'layer_4.png'));
  await sharp(pattyCropped.buffer, { raw: { width: pattyCropped.w, height: pattyCropped.h, channels: 4 } })
    .png()
    .toFile(path.join(LAYERS_DIR, 'layer_5.png'));

  layers[4] = cheeseCropped;
  layers[5] = pattyCropped;

  return layers;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

async function renderExplodedSequence(_layers) {
  const FRAME_W = 1280;
  const FRAME_H = 720;
  const TOTAL_FRAMES = 180; // 3 seconds @ 60 FPS for ultra-smooth scroll scrubbing

  // Scale layers cleanly so full exploded stack fits comfortably in 720p height
  // Combined raw heights ~ 1050px, so scale ~ 0.45 in exploded, ~ 0.62 in assembled!
  // Let's keep scale smooth from 0.60 (assembled hero close-up) to 0.46 (architectural exploded)
  const scaledLayers = [];
  for (let i = 0; i < 8; i++) {
    const meta = await sharp(path.join(LAYERS_DIR, `layer_${i}.png`)).metadata();
    scaledLayers.push({
      path: path.join(LAYERS_DIR, `layer_${i}.png`),
      rawW: meta.width,
      rawH: meta.height,
    });
  }

  // Tight assembled center Y offsets (relative to stack center, at scale=1)
  // Order bottom-to-top for Z-compositing: 7 (bottom bun), 6 (pickles), 5 (patty), 4 (cheddar), 3 (tomato), 2 (lettuce), 1 (sauce), 0 (top bun)
  const zOrder = [7, 6, 5, 4, 3, 2, 1, 0];

  // Assembled relative Y positions (nested tightly like a real gourmet burger)
  const assembledY = [-122, -78, -58, -22, 2, 34, 86, 126];
  // Exploded relative Y positions (evenly separated vertical architecture)
  const explodedY = [-292, -206, -124, -44, 32, 114, 198, 280];

  // Pre-build a dark obsidian studio background SVG overlay with subtle warm ember glow
  for (let f = 0; f < TOTAL_FRAMES; f++) {
    const rawT = f / (TOTAL_FRAMES - 1);
    const t = easeInOutCubic(rawT);

    // Subtle scale transition: 0.68 when assembled -> 0.50 when exploded so all 8 layers breathe
    const scale = 0.68 - 0.18 * t;
    const centerX = Math.round(FRAME_W * 0.5);
    const centerY = Math.round(FRAME_H * (0.52 - 0.02 * t));

    // Warm ember ambient radial glow that blooms slightly as burger opens
    const glowAlpha = (0.18 + 0.16 * t).toFixed(3);
    const floorAlpha = (0.45 * (1 - t * 0.85)).toFixed(3);

    const bgSvg = Buffer.from(`
      <svg width="${FRAME_W}" height="${FRAME_H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="ember" cx="50%" cy="50%" r="48%">
            <stop offset="0%" stop-color="#c2591b" stop-opacity="${glowAlpha}" />
            <stop offset="55%" stop-color="#4a1d08" stop-opacity="${(parseFloat(glowAlpha) * 0.45).toFixed(3)}" />
            <stop offset="100%" stop-color="#09090b" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#000000" stop-opacity="${floorAlpha}" />
            <stop offset="100%" stop-color="#000000" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill="#09090b" />
        <ellipse cx="${centerX}" cy="${centerY}" rx="440" ry="320" fill="url(#ember)" />
        <ellipse cx="${centerX}" cy="${Math.round(centerY + 175 * (1 - 0.15 * t))}" rx="230" ry="38" fill="url(#floorShadow)" />
      </svg>
    `);

    const composites = [];
    for (const idx of zOrder) {
      const layer = scaledLayers[idx];
      const targetW = Math.max(1, Math.round(layer.rawW * scale));
      const targetH = Math.max(1, Math.round(layer.rawH * scale));
      const resizedBuf = await sharp(layer.path)
        .resize(targetW, targetH, { kernel: 'lanczos3' })
        .toBuffer();

      const relY = assembledY[idx] + (explodedY[idx] - assembledY[idx]) * t;
      // Scale spacing cleanly to frame height
      const yFactor = 0.94;
      const top = Math.round(centerY + relY * yFactor - targetH / 2);
      const left = Math.round(centerX - targetW / 2);

      composites.push({
        input: resizedBuf,
        top,
        left,
      });
    }

    const outFrame = path.join(TMP_EXPLODED, `frame_${String(f + 1).padStart(5, '0')}.png`);
    await sharp(bgSvg)
      .composite(composites)
      .png({ compressionLevel: 4 })
      .toFile(outFrame);
  }

  // Encode MP4 at 60 FPS with FFmpeg, then extract 60 FPS JPG frames
  const mp4Path = path.join(VIDEOS_DIR, 'exploded-burger.mp4');
  execFileSync(ffmpegPath, [
    '-y',
    '-framerate', '60',
    '-i', path.join(TMP_EXPLODED, 'frame_%05d.png'),
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '17',
    mp4Path,
  ], { stdio: 'inherit' });

  execFileSync(ffmpegPath, [
    '-y',
    '-i', mp4Path,
    '-vf', 'fps=60',
    '-q:v', '4',
    path.join(OUT_EXPLODED, 'frame_%05d.jpg'),
  ], { stdio: 'inherit' });

  console.log('Exploded MP4 and 180 60-FPS JPG frames generated.');
}

async function render360Sequence() {
  const { data, info } = await sharp(RAW_360)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;   // 1376
  const H = info.height;  // 768
  const cellW = Math.floor(W / 4); // 344
  const cellH = Math.floor(H / 2); // 384

  // Extract and normalize all 8 burger cells to uniform silhouette dimensions (zero ghosting)
  const NORM_W = 520;
  const NORM_H = 468;
  const cells = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const x0 = col * cellW;
      const y0 = row * cellH;
      const cellBuf = await sharp(RAW_360)
        .extract({ left: x0 + 10, top: y0 + 10, width: cellW - 20, height: cellH - 20 })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      floodFillAlpha(cellBuf.data, cellBuf.info.width, cellBuf.info.height, 28);
      const cropped = cropToContent(cellBuf.data, cellBuf.info.width, cellBuf.info.height);
      const cellPng = await sharp(cropped.buffer, {
        raw: { width: cropped.w, height: cropped.h, channels: 4 },
      })
        .resize(NORM_W, NORM_H, { fit: 'fill', kernel: 'lanczos3' })
        .raw()
        .toBuffer();

      cells.push({ raw: cellPng, w: NORM_W, h: NORM_H });
    }
  }

  // Render 120 smooth frames (0° to 357°, 3° per frame) blending seamlessly across the 8 angles
  // with an orbiting warm studio rim light and subtle orbital depth parallax.
  const FRAME_W = 900;
  const FRAME_H = 720;
  const TOTAL = 120;

  for (let f = 0; f < TOTAL; f++) {
    const angleDeg = (f / TOTAL) * 360;
    const angleRad = (angleDeg * Math.PI) / 180;
    const floatIdx = (f / TOTAL) * 8;
    const idxA = Math.floor(floatIdx) % 8;
    const idxB = (idxA + 1) % 8;
    const blend = floatIdx - Math.floor(floatIdx);

    // Smooth cosine blend between angle A and B
    const alphaB = 0.5 - 0.5 * Math.cos(blend * Math.PI);

    // Subtle 3D orbital shift & studio light sweep around the 360° circle
    const lightX = Math.round(FRAME_W * 0.5 + Math.sin(angleRad) * 260);
    const lightY = Math.round(FRAME_H * 0.42 - Math.cos(angleRad) * 90);
    const swayX = Math.round(Math.sin(angleRad) * 14);

    const bgSvg = Buffer.from(`
      <svg width="${FRAME_W}" height="${FRAME_H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="orbitLight" cx="${(lightX / FRAME_W * 100).toFixed(1)}%" cy="${(lightY / FRAME_H * 100).toFixed(1)}%" r="55%">
            <stop offset="0%" stop-color="#d97706" stop-opacity="0.22" />
            <stop offset="50%" stop-color="#451a03" stop-opacity="0.10" />
            <stop offset="100%" stop-color="#09090b" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="pedestal" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#18181b" stop-opacity="0.9" />
            <stop offset="70%" stop-color="#09090b" stop-opacity="0.5" />
            <stop offset="100%" stop-color="#09090b" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill="#09090b" />
        <ellipse cx="${FRAME_W / 2}" cy="${FRAME_H / 2}" rx="420" ry="320" fill="url(#orbitLight)" />
        <ellipse cx="${FRAME_W / 2}" cy="${Math.round(FRAME_H * 0.77)}" rx="260" ry="44" fill="url(#pedestal)" />
        <ellipse cx="${FRAME_W / 2}" cy="${Math.round(FRAME_H * 0.77)}" rx="240" ry="36" fill="none" stroke="#d97706" stroke-opacity="0.18" stroke-width="1" />
      </svg>
    `);

    const cA = cells[idxA];
    const cB = cells[idxB];

    // True linear RGBA interpolation between cA and cB (zero dark fringe or double halo)
    const blendedRaw = Buffer.alloc(NORM_W * NORM_H * 4);
    const inv = 1 - alphaB;
    for (let i = 0; i < blendedRaw.length; i += 4) {
      const aA = cA.raw[i + 3];
      const aB = cB.raw[i + 3];
      const outA = Math.round(aA * inv + aB * alphaB);
      if (outA > 8) {
        blendedRaw[i] = Math.round((cA.raw[i] * aA * inv + cB.raw[i] * aB * alphaB) / outA);
        blendedRaw[i + 1] = Math.round((cA.raw[i + 1] * aA * inv + cB.raw[i + 1] * aB * alphaB) / outA);
        blendedRaw[i + 2] = Math.round((cA.raw[i + 2] * aA * inv + cB.raw[i + 2] * aB * alphaB) / outA);
        blendedRaw[i + 3] = outA;
      }
    }
    const blendedPng = await sharp(blendedRaw, {
      raw: { width: NORM_W, height: NORM_H, channels: 4 },
    }).png().toBuffer();

    const outFrame = path.join(TMP_360, `frame_${String(f + 1).padStart(5, '0')}.png`);
    await sharp(bgSvg)
      .composite([
        {
          input: blendedPng,
          left: Math.round(FRAME_W / 2 - NORM_W / 2 + swayX),
          top: Math.round(FRAME_H * 0.48 - NORM_H / 2),
        },
      ])
      .png({ compressionLevel: 4 })
      .toFile(outFrame);
  }

  const mp4Path = path.join(VIDEOS_DIR, 'burger-360.mp4');
  execFileSync(ffmpegPath, [
    '-y',
    '-framerate', '60',
    '-i', path.join(TMP_360, 'frame_%05d.png'),
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '17',
    mp4Path,
  ], { stdio: 'inherit' });

  execFileSync(ffmpegPath, [
    '-y',
    '-i', mp4Path,
    '-vf', 'fps=60',
    '-q:v', '4',
    path.join(OUT_360, 'frame_%05d.jpg'),
  ], { stdio: 'inherit' });

  console.log('360 turnaround MP4 and 120 JPG frames generated.');
}

async function main() {
  if (!process.argv.includes('--only-360')) {
    console.log('Extracting 8 burger layers...');
    const layers = await extractExplodedLayers();
    console.log('Rendering exploded burger sequence...');
    await renderExplodedSequence(layers);
    fs.rmSync(TMP_EXPLODED, { recursive: true, force: true });
  }
  console.log('Rendering 360 turnaround sequence...');
  await render360Sequence();
  fs.rmSync(TMP_360, { recursive: true, force: true });
  console.log('Done!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
