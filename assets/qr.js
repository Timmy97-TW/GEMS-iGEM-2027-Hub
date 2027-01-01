// A QR code encoder, written for this site so that nothing is fetched at runtime. Used by the Class page (assets/class.js).
//   HubQR.matrix(text)         → { version, mask, size, rows }   rows[y][x] is true for a dark module
//   HubQR.svg(text, { quiet }) → an <svg> string, quiet zone included (4 modules unless told otherwise)
// What it does: byte mode (the text as UTF-8), error-correction level M, versions 1 to 15 (up to 412 bytes), and the
// mask with the lowest penalty of the eight. It throws when the text is longer than that.
// It follows ISO/IEC 18004. The tables are for level M only; the pages here never need another level.
// No DOM is needed to build a matrix, so a test can load this file in Node and decode what it draws.
(function (root) {
  "use strict";
  const MAXV = 15;
  // Level M, by version: error-correction codewords per block, then [blocks, data codewords in each] once or twice.
  const BLOCKS = [null,
    [10, [1, 16]], [16, [1, 28]], [26, [1, 44]], [18, [2, 32]], [24, [2, 43]],
    [16, [4, 27]], [18, [4, 31]], [22, [2, 38], [2, 39]], [22, [3, 36], [2, 37]], [26, [4, 43], [1, 44]],
    [30, [1, 50], [4, 51]], [22, [6, 36], [2, 37]], [22, [8, 37], [1, 38]], [24, [4, 40], [5, 41]], [24, [5, 41], [5, 42]]];
  // Centres of the alignment patterns, by version.
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
    [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70]];
  const dataCodewords = v => BLOCKS[v].slice(1).reduce((n, [k, len]) => n + k * len, 0);
  // Byte mode costs 4 bits for the mode and 8 (versions 1 to 9) or 16 bits for the length.
  const capacity = v => Math.floor((dataCodewords(v) * 8 - 4 - (v < 10 ? 8 : 16)) / 8);

  // ---- arithmetic in GF(256), polynomial x^8 + x^4 + x^3 + x^2 + 1 ----
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  // The Reed-Solomon generator of a given degree, highest power first, without its leading 1.
  const generator = deg => {
    const g = new Uint8Array(deg); g[deg - 1] = 1;
    for (let i = 0, r = 1; i < deg; i++) {
      for (let j = 0; j < deg; j++) { g[j] = mul(g[j], r); if (j + 1 < deg) g[j] ^= g[j + 1]; }
      r = mul(r, 2);
    }
    return g;
  };
  const remainder = (data, gen) => {
    const out = new Uint8Array(gen.length);
    data.forEach(b => {
      const f = b ^ out[0];
      out.copyWithin(0, 1); out[out.length - 1] = 0;
      for (let i = 0; i < gen.length; i++) out[i] ^= mul(gen[i], f);
    });
    return out;
  };

  const utf8 = s => {
    if (typeof TextEncoder !== "undefined") return Array.from(new TextEncoder().encode(s));
    return Array.from(unescape(encodeURIComponent(s)), c => c.charCodeAt(0));
  };

  // ---- text → the codewords in the order they are laid down ----
  const codewords = (bytes, v) => {
    const total = dataCodewords(v), bits = [];
    const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, total * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    for (let pad = 0xEC; data.length < total; pad ^= 0xEC ^ 0x11) data.push(pad);
    // split into blocks, add the correction codewords, then interleave
    const ecLen = BLOCKS[v][0], gen = generator(ecLen), blocks = [];
    let at = 0;
    BLOCKS[v].slice(1).forEach(([k, len]) => { for (let i = 0; i < k; i++) { const d = data.slice(at, at + len); at += len; blocks.push({ d, e: remainder(d, gen) }); } });
    const out = [], longest = Math.max(...blocks.map(b => b.d.length));
    for (let i = 0; i < longest; i++) blocks.forEach(b => { if (i < b.d.length) out.push(b.d[i]); });
    for (let i = 0; i < ecLen; i++) blocks.forEach(b => out.push(b.e[i]));
    return out;
  };

  // ---- the grid ----
  const build = (v, cw) => {
    const n = 17 + 4 * v;
    const m = Array.from({ length: n }, () => new Array(n).fill(false)), fn = Array.from({ length: n }, () => new Array(n).fill(false));
    const set = (x, y, dark) => { m[y][x] = !!dark; fn[y][x] = true; };
    for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([cx, cy]) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, d !== 2 && d !== 4);
      }
    });
    const al = ALIGN[v], last = al.length - 1;
    al.forEach((cy, i) => al.forEach((cx, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;   // a finder sits there
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));
    // The format bits: level M is 00, so the five data bits are the mask number. BCH(15,5), then the fixed mask 0x5412.
    const format = mask => {
      let rem = mask;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const bits = ((mask << 10) | rem) ^ 0x5412, b = i => (bits >>> i) & 1;
      for (let i = 0; i <= 5; i++) set(8, i, b(i));
      set(8, 7, b(6)); set(8, 8, b(7)); set(7, 8, b(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, b(i));
      for (let i = 0; i < 8; i++) set(n - 1 - i, 8, b(i));
      for (let i = 8; i < 15; i++) set(8, n - 15 + i, b(i));
      set(8, n - 8, true);
    };
    format(0);   // reserves the cells; the real bits go in once the mask is chosen
    if (v >= 7) {   // the version, BCH(18,6), twice
      let rem = v;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
      const bits = (v << 12) | rem;
      for (let i = 0; i < 18; i++) { const a = n - 11 + (i % 3), b = Math.floor(i / 3), dark = (bits >>> i) & 1; set(a, b, dark); set(b, a, dark); }
    }
    // The codewords, in two-module columns from the right edge, going up then down. Cells left over stay light.
    let k = 0;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < n; step++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? n - 1 - step : step;
        if (fn[y][x] || k >= cw.length * 8) continue;
        m[y][x] = ((cw[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++;
      }
    }
    const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
      (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0];
    const flip = mask => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && MASKS[mask](x, y)) m[y][x] = !m[y][x]; };
    // The four penalty rules: long runs, 2×2 blocks, shapes that look like a finder, and an uneven share of dark.
    const penalty = () => {
      let p = 0, dark = 0;
      const line = get => {
        let run = 1, hist = 0;
        for (let i = 0; i < n; i++) {
          if (i && get(i) === get(i - 1)) run++; else { if (run >= 5) p += run - 2; run = 1; }
          hist = ((hist << 1) | (get(i) ? 1 : 0)) & 0x7FF;
          if (i >= 10 && (hist === 0x5D0 || hist === 0x05D)) p += 40;
        }
        if (run >= 5) p += run - 2;
      };
      for (let y = 0; y < n; y++) line(i => m[y][i]);
      for (let x = 0; x < n; x++) line(i => m[i][x]);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (m[y][x]) dark++;
        if (x + 1 < n && y + 1 < n && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
      }
      return p + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
    };
    let best = 0, low = Infinity;
    for (let mask = 0; mask < 8; mask++) { flip(mask); format(mask); const p = penalty(); if (p < low) { low = p; best = mask; } flip(mask); }
    flip(best); format(best);
    return { version: v, mask: best, size: n, rows: m };
  };

  const matrix = text => {
    const bytes = utf8(String(text));
    let v = 1;
    while (v <= MAXV && capacity(v) < bytes.length) v++;
    if (v > MAXV) throw new Error(`QR: ${bytes.length} bytes is more than version ${MAXV} holds at level M (${capacity(MAXV)})`);
    return build(v, codewords(bytes, v));
  };

  // One path, each run of dark modules in a row as one rectangle.
  const svg = (text, opt) => {
    const q = matrix(text), z = opt && opt.quiet >= 0 ? opt.quiet : 4, w = q.size + 2 * z;
    let d = "";
    q.rows.forEach((row, y) => {
      for (let x = 0; x < q.size; x++) {
        if (!row[x]) continue;
        let len = 1; while (x + len < q.size && row[x + len]) len++;
        d += `M${x + z} ${y + z}h${len}v1h-${len}z`;
        x += len;
      }
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" shape-rendering="crispEdges" role="img" data-qr-version="${q.version}"><rect width="${w}" height="${w}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  };

  const api = { matrix, svg, capacity, MAXV };
  root.HubQR = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
