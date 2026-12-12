import { benchPanels, facade, sidePanels } from "./facades.mjs";
import { options } from "./configuration.mjs";

function random(x, y) {
  let bits = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  bits = Math.imul(bits ^ (bits >>> 13), 1274126177);
  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296 - 0.5;
}

function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const a = x - i, b = y - j;
  const top = random(i,j) * (1-a) + random(i+1,j) * a;
  const bottom = random(i,j+1) * (1-a) + random(i+1,j+1) * a;
  return top * (1-b) + bottom * b;
}

// The same texture coordinates drive the finish samples and the full preview.
function texture(material, x, y, stagger) {
  const grain = random(Math.floor(x * 4), Math.floor(y * 4));
  if (material === "omet") return grain * 6;
  if (material === "beton") {
    return noise(x / 17, y / 16) * 30 + noise(x / 3, y / 3) * 20 + grain * 21 - 13;
  }
  if (material === "kamen") {
    const wave = x * .42 + y + noise(x / 20, y / 19) * 28 + noise(x / 4, y / 4) * 5;
    const vein = Math.abs(Math.sin(wave * .09));
    return noise(x / 19, y / 21) * 21 + grain * 10 - 60 * Math.exp(-vein * 14) - 13 * (1 - vein);
  }
  const row = Math.floor(y / 23);
  const column = x + (stagger && row % 2 ? 19 : 0);
  const grout = ((column % 38) + 38) % 38;
  if (grout < .65 || y % 23 < .65) return -50;
  return random(Math.floor(column / 38), row) * 13 + grain * 3 - 6;
}

function color(tone) {
  return options.tone[tone][1].slice(1).match(/../g).map(pair => parseInt(pair, 16));
}

export function paintSample(canvas, material, { tone, pattern }) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  const pixels = ctx.createImageData(width, height);
  const rgb = color(tone);
  for (let i = 0; i < width * height; i++) {
    const detail = texture(material, i % width / 2, Math.floor(i / width) / 2, pattern === "zamik");
    for (let c = 0; c < 3; c++) pixels.data[i * 4 + c] = rgb[c] + detail;
    pixels.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
}

function panel(ctx, area, scale, config, { wrapFrom, front = area } = {}) {
  const [left, right, y1, y2, bottom1, bottom2] = area;
  const start = Math.round(left * scale.x);
  const width = Math.round(right * scale.x) - start;
  const top = Math.floor(Math.min(y1, y2) * scale.y);
  const height = Math.ceil(Math.max(bottom1, bottom2) * scale.y) - top;
  const pixels = ctx.getImageData(start, top, width, height);
  const rgb = color(config.tone);
  for (let x = 0; x < width; x++) {
    const ratio = x / width;
    const low = bottom1 + (bottom2 - bottom1) * ratio;
    const high = y1 + (y2 - y1) * ratio;
    // Continue the front's texture at the corner and compress its depth
    // along the receding side. Both edges share the same grout heights.
    const u = wrapFrom ? wrapFrom + ratio * 52 : left - front[0] + x / scale.x;
    const across = (wrapFrom || u) / (front[1] - front[0]);
    const verticalScale = wrapFrom ? (bottom1 - y1) / (low - high) : 1;
    for (let y = 0; y < height; y++) {
      const row = (y + top) / scale.y;
      if (row < high || row >= low) continue;
      const i = 4 * (y * width + x);
      const light = pixels.data[i + 1];
      if (light < 100) continue;
      const frontRow = wrapFrom ? y1 + (row - high) * verticalScale : row;
      const v = frontRow - across * (frontRow * .06 - 6);
      const detail = texture(config.material, u, v, config.pattern === "zamik");
      for (let c = 0; c < 3; c++) {
        pixels.data[i+c] = (rgb[c] + detail) * (pixels.data[i+c] / 245);
      }
    }
  }
  ctx.putImageData(pixels, start, top);
}

export function paintFinish(canvas, source, config) {
  canvas.width = source.naturalWidth;
  canvas.height = source.naturalHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const scale = { x: canvas.width / 300, y: canvas.height / 300 };
  ctx.drawImage(source, 0, 0);
  const [face, opening, shelf, niche] = facade(config);
  const [left, right, y1, y2, bottom1, bottom2] = face;
  if (shelf) {
    // The top edge of the dark shelf slopes by up to 1.5 grid units.
    // Extend into the dark pixels, which panel() leaves untouched.
    const edge = shelf[2] + 1.5;
    panel(ctx, [shelf[0], shelf[1], y1, y2, edge, edge], scale, config);
  }
  panel(ctx, [left, right, shelf?.[3] ?? y1, shelf?.[3] ?? y2, bottom1, bottom2], scale, config);
  for (const side of sidePanels(config)) {
    const front = shelf && side[0] === shelf[1] ? shelf : face;
    panel(ctx, side, scale, config, { front, wrapFrom: front[1] - front[0] });
  }
  const bench = benchPanels(config);
  if (bench) {
    const { front, side } = bench;
    const [a, b, topLeft, topRight, lowLeft, lowRight] = front;
    // Cover the anti-aliased seat edge, retaining the dark slab and logs.
    panel(ctx, [a, b, topLeft - 1.5, topRight - 1.5, lowLeft, lowRight], scale, config, { front: face });
    if (side) panel(ctx, side, scale, config, { front: face, wrapFrom: b - left });
  }

  // Restore glass, flames and logs from the untouched source.
  ctx.save();
  ctx.scale(scale.x, scale.y);
  ctx.beginPath();
  for (const [a,b,c,d,e=300,f=300] of [opening, niche, bench?.logs].filter(Boolean)) {
    ctx.moveTo(a,c);
    ctx.lineTo(b,d);
    ctx.lineTo(b,f);
    ctx.lineTo(a,e);
    ctx.closePath();
  }
  ctx.clip();
  ctx.drawImage(source, 0, 0, 300, 300);
  ctx.restore();
}
