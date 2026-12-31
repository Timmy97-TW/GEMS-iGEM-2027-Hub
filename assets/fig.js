// The hub's figures. One library, so every diagram on the site is built from the same few shapes and the
// same palette, and so a figure speaks the reader's language: an SVG file cannot, and the three the site
// used to load were English on a Chinese page.
//
// A figure is declared as data and drawn by a primitive -- funnel, flow, timeline, bars, grid, gate, glyph.
// Nothing here is bespoke SVG, which is what keeps seventeen figures from becoming seventeen styles.
//
//   HubFig.svg("denovo-funnel", "zh")  -> an <svg> string, or "" if that name is not a figure
//   HubFig.has(name)                   -> whether it is
//   HubFig.names()                     -> every name, which tools/check-figs.js walks
//
// Numbers are written here only where they are already verified in data/dir-*.js or on the page that shows
// the figure; a figure must never be the only place a number lives.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.HubFig = api;
}(this, function () {
  "use strict";

  // ---- palette (assets/hub.css) -------------------------------------------------------------------
  const C = {
    ink: "#1D1D1F", ink2: "#636366", ink3: "#8A8A8E", ink4: "#C7C7CC", line: "#E8E8ED",
    tile: "#F5F5F7", bg: "#FFFFFF",
    blue: "#0167EF", green: "#00B87A", violet: "#7C5CFF",
    amber: "#D99A0B", red: "#D93036", teal: "#00A3C4", navy: "#00061C"
  };
  const FONT = '-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue","PingFang TC","Noto Sans TC","Microsoft JhengHei",Arial,sans-serif';

  // ---- text ---------------------------------------------------------------------------------------
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isCJK = ch => /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f]/.test(ch);
  // Width in "ems" so one wrapper serves both scripts: a Han character fills its box, a Latin one about half.
  const emWidth = s => { let w = 0; for (const ch of String(s)) w += isCJK(ch) ? 1 : (/[iIlj.,'!|: ]/.test(ch) ? 0.3 : 0.54); return w; };
  // Wrap to `em` ems a line. CJK breaks anywhere except before closing punctuation; Latin breaks on spaces.
  function wrap(s, em) {
    const t = String(s == null ? "" : s).trim();
    if (!t) return [];
    const out = []; let line = "", w = 0, word = "", ww = 0;
    const push = () => { if (line.trim()) out.push(line.trim()); line = ""; w = 0; };
    const flushWord = () => { if (!word) return;
      if (w + ww > em && line.trim()) push();
      line += word; w += ww; word = ""; ww = 0; };
    for (const ch of t) {
      if (ch === " ") { flushWord(); if (line) { line += " "; w += 0.3; } continue; }
      if (isCJK(ch)) { flushWord();
        if (w + 1 > em && line.trim() && !/[，。、）」』？！：；,.)\]}]/.test(ch)) push();
        line += ch; w += 1; continue; }
      word += ch; ww += emWidth(ch);
      if (ww > em) flushWord();
    }
    flushWord(); push();
    return out;
  }
  // A block of wrapped text. Returns {h, svg} so a caller can stack blocks without measuring twice.
  function block(s, x, y, o) {
    const size = o.size || 14, lh = o.lh || size * 1.45, em = (o.w || 200) / size;
    const lines = wrap(s, em).slice(0, o.max || 99);
    const cls = o.cls || "d";
    const anchor = o.mid ? ' text-anchor="middle"' : "";
    return { h: lines.length * lh,
      svg: lines.map((l, i) => `<text class="${cls}" x="${r(x)}" y="${r(y + size * 0.82 + i * lh)}"${anchor}>${esc(l)}</text>`).join("") };
  }
  const r = n => Math.round(n * 10) / 10;
  const T = (lang, zh, en) => (lang === "en" ? en : zh);
  const L = (o, lang) => (o && typeof o === "object" ? (o[lang] || o.zh || o.en || "") : (o || ""));

  // ---- frame --------------------------------------------------------------------------------------
  // Every figure is one <svg> with its own <style>, so it survives being dropped into any page, and carries
  // a label a screen reader can read in place of it.
  function frame(w, h, label, body, extra) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block">`
      + `<style>text{font-family:${FONT};fill:${C.ink}}`
      + `.ttl{font-size:19px;font-weight:700}`
      + `.kick{font-size:12px;font-weight:700;fill:${C.ink3};letter-spacing:.08em}`
      + `.h{font-size:15.5px;font-weight:700}`
      + `.d{font-size:13px;fill:${C.ink2}}`
      + `.n{font-size:12px;font-weight:700}`
      + `.big{font-size:27px;font-weight:700;letter-spacing:-.01em}`
      + `.sm{font-size:11.5px;fill:${C.ink3}}`
      + `.on{fill:#fff}`
      + (extra || "") + `</style>`
      + `<rect width="${w}" height="${h}" fill="${C.bg}"/>` + body + `</svg>`;
  }
  const head = (title, kick, x, y) => (kick ? `<text class="kick" x="${x}" y="${y - 22}">${esc(kick)}</text>` : "")
    + (title ? `<text class="ttl" x="${x}" y="${y}">${esc(title)}</text>` : "");
  const foot = (s, x, y, w) => { if (!s) return ""; const b = block(s, x, y, { size: 12, w: w, cls: "sm" }); return b.svg; };
  // An arrow between two boxes, drawn as a chevron so it stays visible at any width.
  const arrowR = (x, y, c) => `<path d="M${x} ${y - 5} l6 5 l-6 5" fill="none" stroke="${c || C.ink3}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  const arrowD = (x, y, c) => `<path d="M${x - 5} ${y} l5 6 l5 -6" fill="none" stroke="${c || C.ink3}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;

  // ---- primitives ---------------------------------------------------------------------------------

  // A narrowing stack: each row throws something away. Used wherever the point is "most of it does not survive".
  function funnel(o) {
    const W = 1120, x0 = 54, pad = 54;
    const rows = o.rows || [], n = rows.length;
    const top = 112, rowH = 46, gap = 9;
    const full = W - x0 * 2, min = full * 0.42, step = n > 1 ? (full - min) / (n - 1) : 0;
    const accent = o.accent || C.blue;
    let b = head(o.title, o.kick, x0, 40);
    if (o.sub) b += block(o.sub, x0, 52, { size: 13, w: 980, cls: "d" }).svg;
    rows.forEach((rw, i) => {
      const w = full - step * i, x = x0 + (full - w) / 2, y = top + i * (rowH + gap);
      b += `<rect x="${r(x)}" y="${y}" width="${r(w)}" height="${rowH}" rx="11" fill="${C.tile}"/>`;
      if (rw.n != null) b += `<text class="big" x="${r(x + 20)}" y="${y + rowH / 2 + 9}" style="font-size:20px;fill:${accent}">${esc(rw.n)}</text>`;
      b += `<text class="h" x="${r(x + w / 2)}" y="${y + rowH / 2 + 6}" text-anchor="middle">${esc(rw.t)}</text>`;
      if (rw.note) b += `<text class="sm" x="${r(x + w - 20)}" y="${y + rowH / 2 + 5}" text-anchor="end">${esc(rw.note)}</text>`;
      if (i < n - 1) b += arrowD(x0 + full / 2, y + rowH + 2, C.ink3);
    });
    const outY = top + n * (rowH + gap) + 6;
    if (o.out) {
      const w = min * 0.92, x = x0 + (full - w) / 2;
      b += `<rect x="${r(x)}" y="${outY}" width="${r(w)}" height="48" rx="11" fill="${accent}"/>`
        + `<text class="h on" x="${r(x + w / 2)}" y="${outY + 30}" text-anchor="middle">${esc(o.out)}</text>`;
    }
    const fy = outY + (o.out ? 70 : 16);
    b += foot(o.foot, x0, fy, 1000);
    const H = fy + (o.foot ? 40 : 10) + pad * 0.3;
    return frame(W, H, o.label || o.title || "", b);
  }

  // Boxes left to right with arrows between: a sequence of steps, or a loop that comes back round.
  function flow(o) {
    const W = 1120, x0 = 54;
    const nodes = o.nodes || [], n = nodes.length;
    const gapX = 26, boxW = (W - x0 * 2 - gapX * (n - 1)) / n;
    const top = o.title || o.sub ? 104 : 24;
    const accent = o.accent || C.blue;
    let b = head(o.title, o.kick, x0, 40);
    if (o.sub) b += block(o.sub, x0, 52, { size: 13, w: 980, cls: "d" }).svg;
    let bodyH = 0;
    const parts = nodes.map((nd, i) => {
      const x = x0 + i * (boxW + gapX);
      const ht = block(nd.t, x + 18, top + 34, { size: 15, w: boxW - 36, cls: "h" });
      const hd = nd.d ? block(nd.d, x + 18, top + 42 + ht.h, { size: 12.5, w: boxW - 36, cls: "d" }) : { h: 0, svg: "" };
      const h = 34 + ht.h + (nd.d ? 8 + hd.h : 0) + 18;
      bodyH = Math.max(bodyH, h);
      return { x, ht, hd, h, nd, i };
    });
    parts.forEach(p => {
      b += `<rect x="${r(p.x)}" y="${top}" width="${r(boxW)}" height="${r(bodyH)}" rx="14" fill="${C.tile}"/>`
        + `<circle cx="${r(p.x + 24)}" cy="${top + 20}" r="9" fill="${accent}"/>`
        + `<text class="n on" x="${r(p.x + 24)}" y="${top + 24}" text-anchor="middle">${p.i + 1}</text>`
        + p.ht.svg + p.hd.svg;
      if (p.i < n - 1) b += arrowR(r(p.x + boxW + gapX / 2 - 3), top + bodyH / 2, C.ink3);
    });
    let fy = top + bodyH + 24;
    if (o.loop) {
      const y = top + bodyH + 14;
      b += `<path d="M${r(x0 + boxW / 2)} ${y} v8 q0 6 6 6 H${r(W - x0 - boxW / 2 - 6)} q6 0 6 -6 v-8" fill="none" stroke="${C.ink3}" stroke-width="1.6"/>`
        + `<text class="sm" x="${r(W / 2)}" y="${y + 30}" text-anchor="middle">${esc(o.loop)}</text>`;
      fy = y + 46;
    }
    b += foot(o.foot, x0, fy, 1000);
    return frame(W, fy + (o.foot ? 40 : 6), o.label || o.title || "", b);
  }

  // A year down the page, with the results that came out of it pinned at the end.
  function timeline(o) {
    const W = 1120, x0 = 54, railX = x0 + 14;
    const ev = o.events || [];
    const accent = o.accent || C.blue;
    let b = head(o.title, o.kick, x0, 40);
    let y = o.title ? 76 : 24;
    if (o.sub) { const s = block(o.sub, x0, y - 24, { size: 13, w: 980, cls: "d" }); b += s.svg; y += s.h - 10; }
    const start = y + 14;
    let cy = start;
    const dots = [];
    ev.forEach((e, i) => {
      const tw = 980, tx = railX + 30;
      const ht = block(e.t, tx, cy, { size: 15, w: tw, cls: "h" });
      const hd = e.d ? block(e.d, tx, cy + ht.h + 5, { size: 12.5, w: tw, cls: "d" }) : { h: 0, svg: "" };
      const c = e.flag ? C.red : accent;
      dots.push({ y: cy + 10, c, flag: !!e.flag });
      b += ht.svg + hd.svg;
      if (e.flag) b += `<text class="sm" x="${r(tx)}" y="${r(cy + ht.h + 5 + hd.h + 16)}" style="fill:${C.red};font-weight:700">${esc(e.flag)}</text>`;
      cy += ht.h + (e.d ? 5 + hd.h : 0) + (e.flag ? 20 : 0) + 24;
    });
    const railEnd = dots.length ? dots[dots.length - 1].y : start;
    b = `<path d="M${railX} ${r(start + 10)} V${r(railEnd)}" stroke="${C.line}" stroke-width="2"/>`
      + dots.map(d => `<circle cx="${railX}" cy="${r(d.y)}" r="${d.flag ? 6 : 5}" fill="${d.c}"/>`
        + (d.flag ? `<circle cx="${railX}" cy="${r(d.y)}" r="10" fill="none" stroke="${d.c}" stroke-width="1.5" opacity=".4"/>` : "")).join("")
      + b;
    let fy = cy + 2;
    const res = o.results || [];
    if (res.length) {
      const h = 84, gapX = 20, bw = (W - x0 * 2 - gapX * (res.length - 1)) / res.length;
      res.forEach((rs, i) => { const x = x0 + i * (bw + gapX);
        b += `<rect x="${r(x)}" y="${r(fy)}" width="${r(bw)}" height="${h}" rx="14" fill="${C.tile}"/>`
          + `<text class="big" x="${r(x + 18)}" y="${r(fy + 38)}" style="fill:${accent}">${esc(rs.v)}</text>`
          + block(rs.t, x + 18, fy + 48, { size: 12.5, w: bw - 36, cls: "d", max: 2 }).svg; });
      fy += h + 22;
    }
    b += foot(o.foot, x0, fy, 1000);
    return frame(W, fy + (o.foot ? 42 : 6), o.label || o.title || "", b);
  }

  // Bars for a handful of values. Horizontal, direct-labelled, no axis furniture.
  function bars(o) {
    const W = 1120, x0 = 54, labW = o.labW || 300;
    const ser = o.series || [];
    const max = o.max || Math.max(1, ...ser.map(s => s.v));
    const top = o.title ? 112 : 30, h = 38, gap = 16;
    const trackX = x0 + labW + 18, trackW = W - trackX - x0 - 110;
    let b = head(o.title, o.kick, x0, 40);
    if (o.sub) b += block(o.sub, x0, 52, { size: 13, w: 980, cls: "d" }).svg;
    ser.forEach((s, i) => {
      const y = top + i * (h + gap), c = s.c || o.accent || C.blue;
      const w = Math.max(3, (s.v / max) * trackW);
      b += block(s.t, x0, y + 2, { size: 14, w: labW, cls: "h", max: 2 }).svg
        + `<rect x="${trackX}" y="${y + 6}" width="${r(trackW)}" height="${h - 12}" rx="${(h - 12) / 2}" fill="${C.tile}"/>`
        + `<rect x="${trackX}" y="${y + 6}" width="${r(w)}" height="${h - 12}" rx="${(h - 12) / 2}" fill="${c}"/>`
        + `<text class="h" x="${r(trackX + w + 12)}" y="${y + h / 2 + 3}" style="fill:${c}">${esc(s.lab != null ? s.lab : s.v)}</text>`;
      if (s.note) b += `<text class="sm" x="${x0}" y="${y + h - 2}">${esc(s.note)}</text>`;
    });
    const fy = top + ser.length * (h + gap) + 8;
    b += foot(o.foot, x0, fy, 1000);
    return frame(W, fy + (o.foot ? 42 : 8), o.label || o.title || "", b);
  }

  // A grid of small cells, some filled: "which of these does this fill?"
  function grid(o) {
    const W = 1120, x0 = 54, cols = o.cols || 7;
    const cells = o.cells || [];
    const gapX = 12, gapY = 12, cw = (W - x0 * 2 - gapX * (cols - 1)) / cols, ch = o.cellH || 78;
    const rowsN = Math.ceil(cells.length / cols);
    const top = o.title ? 112 : 24;
    const accent = o.accent || C.blue;
    let b = head(o.title, o.kick, x0, 40);
    if (o.sub) b += block(o.sub, x0, 52, { size: 13, w: 980, cls: "d" }).svg;
    cells.forEach((cl, i) => {
      const cx = x0 + (i % cols) * (cw + gapX), cy = top + Math.floor(i / cols) * (ch + gapY);
      b += `<rect x="${r(cx)}" y="${r(cy)}" width="${r(cw)}" height="${ch}" rx="12" fill="${cl.on ? accent : C.tile}"/>`
        + `<text class="n" x="${r(cx + 12)}" y="${r(cy + 20)}" style="fill:${cl.on ? "#fff" : (o.idAccent ? accent : C.ink3)}">${esc(cl.id || "")}</text>`
        + block(cl.t, cx + 12, cy + 24, { size: 12.5, w: cw - 24, cls: cl.on ? "d on" : "d", max: 3 }).svg;
    });
    const fy = top + rowsN * (ch + gapY) + 6;
    b += foot(o.foot, x0, fy, 1000);
    return frame(W, fy + (o.foot ? 42 : 8), o.label || o.title || "", b);
  }

  // One question, two ways out. For a rule whose shape is the whole point.
  function gate(o) {
    const W = 1120, x0 = 54;
    const top = o.title ? 110 : 24;
    let b = head(o.title, o.kick, x0, 40);
    if (o.sub) b += block(o.sub, x0, 52, { size: 13, w: 980, cls: "d" }).svg;
    const qW = W - x0 * 2, qh = 58;
    b += `<rect x="${x0}" y="${top}" width="${qW}" height="${qh}" rx="14" fill="${C.navy}"/>`
      + `<text class="h on" x="${r(W / 2)}" y="${top + 35}" text-anchor="middle">${esc(o.q)}</text>`;
    const bw = (qW - 26) / 2, by = top + qh + 34;
    const legs = [o.yes, o.no];
    let bh = 0;
    const made = legs.map((lg, i) => {
      const x = x0 + i * (bw + 26);
      const ht = block(lg.t, x + 18, by + 30, { size: 15, w: bw - 36, cls: "h" });
      const hd = block(lg.d, x + 18, by + 38 + ht.h, { size: 12.5, w: bw - 36, cls: "d" });
      bh = Math.max(bh, 30 + ht.h + 8 + hd.h + 18);
      return { x, ht, hd, lg, i };
    });
    made.forEach(m => {
      const c = m.i === 0 ? C.green : C.red;
      b += `<path d="M${r(W / 2)} ${top + qh} v12 H${r(m.x + bw / 2)} v12" fill="none" stroke="${C.line}" stroke-width="2"/>`
        + arrowD(r(m.x + bw / 2), by - 8, C.ink3)
        + `<rect x="${r(m.x)}" y="${by}" width="${r(bw)}" height="${r(bh)}" rx="14" fill="${C.tile}"/>`
        + `<circle cx="${r(m.x + 23)}" cy="${by + 16}" r="5" fill="${c}"/>`
        + `<text class="kick" x="${r(m.x + 36)}" y="${by + 20}" style="fill:${c}">${esc(m.lg.lab)}</text>`
        + m.ht.svg + m.hd.svg;
    });
    const fy = by + bh + 24;
    b += foot(o.foot, x0, fy, 1000);
    return frame(W, fy + (o.foot ? 42 : 6), o.label || o.title || "", b);
  }

  // Three vessels in cross-section. Light reaches a fixed depth in from the wall, so the bigger the vessel
  // the larger the dark core -- which is the actual physics, and is not a quantity a bar chart can carry.
  function vessels(o) {
    const W = 1120, x0 = 54;
    const vs = o.vessels || [];
    const top = o.title ? 118 : 24;
    const accent = o.accent || C.green;
    let b = head(o.title, o.kick, x0, 40);
    if (o.sub) b += block(o.sub, x0, 52, { size: 13, w: 980, cls: "d" }).svg;
    const gapX = 28, cw = (W - x0 * 2 - gapX * (vs.length - 1)) / vs.length;
    const maxR = Math.max(1, ...vs.map(v => v.r));
    const boxH = maxR * 2 + 108;
    vs.forEach((v, i) => {
      const x = x0 + i * (cw + gapX), cx = x + cw / 2, cy = top + 30 + maxR;
      b += `<rect x="${r(x)}" y="${top}" width="${r(cw)}" height="${r(boxH)}" rx="14" fill="${C.tile}"/>`;
      // the lit rim, then the dark core light does not reach
      b += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(v.r)}" fill="${accent}" opacity=".30"/>`;
      const dark = Math.max(0, v.r - (o.depth || 13));
      if (dark > 1) b += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(dark)}" fill="${C.navy}" opacity=".82"/>`;
      b += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(v.r)}" fill="none" stroke="${accent}" stroke-width="2"/>`;
      // light arriving from the left
      for (let k = -1; k <= 1; k++) b += `<path d="M${r(cx - v.r - 26)} ${r(cy + k * 11)} h16" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>`;
      b += `<text class="h" x="${r(cx)}" y="${r(top + boxH - 44)}" text-anchor="middle">${esc(v.t)}</text>`
        + `<text class="n" x="${r(cx)}" y="${r(top + boxH - 24)}" text-anchor="middle" style="fill:${accent}">${esc(v.v)}</text>`;
      if (v.note) b += block(v.note, cx, top + boxH + 6, { size: 11.5, w: cw - 28, cls: "sm", mid: true, max: 2 }).svg;
    });
    const fy = top + boxH + (vs.some(v => v.note) ? 46 : 14);
    b += foot(o.foot, x0, fy, 1000);
    return frame(W, fy + (o.foot ? 42 : 8), o.label || o.title || "", b);
  }

  // The visible band, then one thin track per system so two systems that want the same colour of light do
  // not land on top of each other. A filled dot is the wavelength that switches it on; a hollow one, joined
  // by a dashed line, is the wavelength that switches it off.
  function spectrum(o) {
    const W = 1120, x0 = 54, lo = o.lo || 380, hi = o.hi || 780;
    const labW = o.labW || 250, noteW = 300;
    const trackX = x0 + labW + 16, trackW = W - trackX - x0 - noteW - 16;
    const top = o.title ? 118 : 30, barH = 22;
    const at = nm => trackX + ((Math.max(lo, Math.min(hi, nm)) - lo) / (hi - lo)) * trackW;
    let b = head(o.title, o.kick, x0, 40);
    if (o.sub) b += block(o.sub, x0, 52, { size: 13, w: 980, cls: "d" }).svg;
    const stops = [[380, "#6F3FA8"], [440, "#2B46D8"], [490, "#17A6C9"], [530, "#2FB84F"],
      [580, "#D7C32B"], [620, "#E07B22"], [680, "#CF2F33"], [780, "#4E1416"]];
    b += `<defs><linearGradient id="sp" x1="0" x2="1">`
      + stops.map(([nm, c]) => `<stop offset="${r(((nm - lo) / (hi - lo)) * 100)}%" stop-color="${c}"/>`).join("")
      + `</linearGradient></defs>`
      + `<rect x="${r(trackX)}" y="${top}" width="${r(trackW)}" height="${barH}" rx="5" fill="url(#sp)"/>`;
    (o.ticks || [400, 500, 600, 700]).forEach(nm => {
      b += `<text class="sm" x="${r(at(nm))}" y="${top + barH + 16}" text-anchor="middle">${nm}</text>`; });
    b += `<text class="sm" x="${r(trackX + trackW)}" y="${top - 8}" text-anchor="end">nm</text>`;
    let cy = top + barH + 32;
    const rowH = 44;
    (o.marks || []).forEach(m => {
      const y = cy + rowH / 2;
      b += `<rect x="${r(trackX)}" y="${r(y - 3)}" width="${r(trackW)}" height="6" rx="3" fill="${C.tile}"/>`;
      if (m.off != null) {
        const a = at(m.nm), z = at(m.off);
        b += `<path d="M${r(a)} ${r(y)} H${r(z)}" stroke="${C.ink4}" stroke-width="1.6" stroke-dasharray="3 3"/>`
          + `<circle cx="${r(z)}" cy="${r(y)}" r="5.5" fill="${C.bg}" stroke="${C.ink3}" stroke-width="2"/>`;
      }
      b += `<circle cx="${r(at(m.nm))}" cy="${r(y)}" r="6.5" fill="${C.ink}"/>`
        + block(m.t, x0, cy + 4, { size: 14.5, w: labW, cls: "h", max: 1 }).svg
        + `<text class="sm" x="${x0}" y="${r(cy + 36)}">${esc(m.n || "")}</text>`
        + block(m.d, W - x0 - noteW, cy + 4, { size: 12, w: noteW, cls: "d", max: 2 }).svg;
      cy += rowH;
    });
    cy += 6;
    b += `<circle cx="${r(x0 + 6)}" cy="${r(cy + 6)}" r="5.5" fill="${C.ink}"/>`
      + `<text class="sm" x="${r(x0 + 20)}" y="${r(cy + 10)}">${esc(o.onNote || "")}</text>`
      + `<circle cx="${r(x0 + 210)}" cy="${r(cy + 6)}" r="5.5" fill="${C.bg}" stroke="${C.ink3}" stroke-width="2"/>`
      + `<text class="sm" x="${r(x0 + 224)}" y="${r(cy + 10)}">${esc(o.offNote || "")}</text>`;
    cy += 26;
    b += foot(o.foot, x0, cy, 1000);
    return frame(W, cy + (o.foot ? 44 : 10), o.label || o.title || "", b);
  }

  // The season as one band: the phases end to end, where we are now, and the dates that cannot move.
  function season(o) {
    const W = 1120, x0 = 54;
    const bands = (o.bands || []).filter(b => b.s && b.e);
    if (!bands.length) return "";
    const day = d => Date.parse(d + "T00:00:00Z") / 864e5;
    const lo = Math.min(...bands.map(b => day(b.s))), hi = Math.max(...bands.map(b => day(b.e)));
    const span = Math.max(1, hi - lo), trackW = W - x0 * 2;
    const at = d => x0 + ((day(d) - lo) / span) * trackW;
    const top = o.title ? 112 : 34, h = 58;
    const tone = { phase: C.tile, crunch: "#FFE2DE", trip: "#DCEBFF", break: "#F0F0F3" };
    const ink = { phase: C.ink, crunch: C.red, trip: C.blue, break: C.ink3 };
    let b = head(o.title, o.kick, x0, 40);
    if (o.sub) b += block(o.sub, x0, 52, { size: 13, w: 980, cls: "d" }).svg;
    bands.filter(x => x.kind !== "break").forEach(bd => {
      const x = at(bd.s), w = Math.max(6, at(bd.e) - x);
      b += `<rect x="${r(x)}" y="${top}" width="${r(w)}" height="${h}" rx="10" fill="${tone[bd.kind] || C.tile}"/>`;
      const lbl = wrap(bd.n, (w - 18) / 12.5);
      if (lbl.length && w > 56) b += `<text class="n" x="${r(x + 10)}" y="${top + 22}" style="fill:${ink[bd.kind] || C.ink}">${esc(lbl[0])}</text>`;
    });
    // Dates that land close together would print their labels on top of each other, so a gate is kept only
    // if it is far enough from the last one kept, and the labels alternate between two rows.
    const kept = [];
    (o.gates || []).filter(g => g && g.d).sort((a, c) => a.d.localeCompare(c.d)).forEach(g => {
      const x = at(g.d);
      if (kept.length && x - kept[kept.length - 1].x < (o.minGap || 150)) return;
      kept.push({ x, g });
    });
    kept.forEach((k, i) => { const x = k.x, g = k.g, lo = i % 2 ? 34 : 0;
      // A label centred on a mark near either end would hang off the figure, so it turns in at the edges.
      const wide = emWidth(g.t) * 12 / 2;
      const anc = x - wide < x0 ? "start" : x + wide > W - x0 ? "end" : "middle";
      const lx = anc === "start" ? x0 : anc === "end" ? W - x0 : x;
      b += `<path d="M${r(x)} ${top - 10} V${top + h + 10 + lo}" stroke="${C.ink}" stroke-width="1.6"/>`
        + `<circle cx="${r(x)}" cy="${top - 10}" r="4.5" fill="${C.ink}"/>`
        + `<text class="n" x="${r(lx)}" y="${top + h + 28 + lo}" text-anchor="${anc}">${esc(g.t)}</text>`
        + `<text class="sm" x="${r(lx)}" y="${top + h + 44 + lo}" text-anchor="${anc}">${esc(g.sub || "")}</text>`; });
    if (o.today) { const x = at(o.today);
      b += `<rect x="${r(x - 1.5)}" y="${top - 22}" width="3" height="${h + 24}" rx="1.5" fill="${o.accent || C.blue}"/>`
        + `<text class="n" x="${r(x)}" y="${top - 28}" text-anchor="middle" style="fill:${o.accent || C.blue}">${esc(o.todayLabel || "")}</text>`; }
    const fy = top + h + (kept.length ? (kept.length > 1 ? 96 : 62) : 24);
    b += foot(o.foot, x0, fy, 1000);
    return frame(W, fy + (o.foot ? 40 : 6), o.label || o.title || "", b);
  }

  // A direction at a glance: the four steps across the top, then three things that have actually been done
  // with it. For the proposal page, where a student is choosing between directions rather than reading one.
  function brief(o) {
    const W = 1120, x0 = 54;
    const st = o.steps || [], cd = o.cards || [];
    const accent = o.accent || C.blue;
    const top = o.title ? 106 : 24;
    let b = head(o.title, o.kick, x0, 40);
    if (o.sub) b += block(o.sub, x0, 52, { size: 13, w: 980, cls: "d" }).svg;
    const gapX = 16, sw = (W - x0 * 2 - gapX * (st.length - 1)) / st.length, sh = 52;
    st.forEach((t, i) => { const x = x0 + i * (sw + gapX);
      b += `<rect x="${r(x)}" y="${top}" width="${r(sw)}" height="${sh}" rx="12" fill="${C.tile}"/>`
        + `<circle cx="${r(x + 20)}" cy="${top + sh / 2}" r="8" fill="${accent}"/>`
        + `<text class="n on" x="${r(x + 20)}" y="${top + sh / 2 + 4}" text-anchor="middle">${i + 1}</text>`
        + block(t, x + 36, top + 12, { size: 13.5, w: sw - 50, cls: "h", max: 2 }).svg;
      if (i < st.length - 1) b += arrowR(r(x + sw + gapX / 2 - 3), top + sh / 2, C.ink3); });
    let cy = top + sh + 30;
    if (cd.length) {
      b += `<text class="kick" x="${x0}" y="${r(cy)}">${esc(o.cardsLabel || "")}</text>`;
      cy += 14;
      const cgap = 20, cwid = (W - x0 * 2 - cgap * (cd.length - 1)) / cd.length;
      let ch = 0;
      const made = cd.map((c, i) => { const x = x0 + i * (cwid + cgap);
        const ht = block(c.t, x + 18, cy + 16, { size: 14.5, w: cwid - 36, cls: "h" });
        const hd = c.d ? block(c.d, x + 18, cy + 22 + ht.h, { size: 12, w: cwid - 36, cls: "d" }) : { h: 0, svg: "" };
        ch = Math.max(ch, 16 + ht.h + (c.d ? 6 + hd.h : 0) + 16);
        return { x, ht, hd }; });
      made.forEach(m => { b += `<rect x="${r(m.x)}" y="${r(cy)}" width="${r(cwid)}" height="${r(ch)}" rx="14" fill="${C.tile}"/>` + m.ht.svg + m.hd.svg; });
      cy += ch + 20;
    }
    b += foot(o.foot, x0, cy, 1000);
    return frame(W, cy + (o.foot ? 42 : 6), o.label || o.title || "", b);
  }

  // A small square mark for a direction. Drawn, not an emoji, so it keeps the palette and scales.
  function glyph(kind, c) {
    const a = c || C.blue;
    const art = {
      // a designed chain folding onto a target patch
      denovo: `<path d="M14 40 C24 16, 40 52, 52 26 S74 18, 78 36" fill="none" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>`
        + `<rect x="18" y="52" width="58" height="12" rx="6" fill="${a}" opacity=".22"/>`
        + `<circle cx="52" cy="26" r="5" fill="${a}"/>`,
      // light arriving at a cell and a switch closing
      opto: `<path d="M14 14 L34 34 M26 10 L30 36 M10 26 L36 30" stroke="${a}" stroke-width="3" stroke-linecap="round"/>`
        + `<rect x="40" y="30" width="38" height="34" rx="10" fill="${a}" opacity=".18"/>`
        + `<path d="M48 47 l7 8 l16 -18" fill="none" stroke="${a}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
      // a wide question narrowing to a point
      ideas: `<path d="M12 18 H80 L54 46 V68 L38 60 V46 Z" fill="${a}" opacity=".18"/>`
        + `<path d="M12 18 H80 L54 46 V68 L38 60 V46 Z" fill="none" stroke="${a}" stroke-width="2.6" stroke-linejoin="round"/>`
    }[kind] || "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 78" role="presentation" aria-hidden="true" style="width:100%;height:auto;display:block"><rect width="92" height="78" rx="14" fill="${C.tile}"/>${art}</svg>`;
  }

  // A "how it works" figure built from a direction's own how.steps, so the two never disagree. A step's
  // title usually begins with its number, which the box already carries, so that prefix is dropped.
  function howFig(lang, d, accent, kick, title, foot) {
    const st = (d && d.steps) || [];
    if (!st.length) return "";
    return flow({ kick, title, accent, foot,
      nodes: st.map(x => ({ t: String(x || "").replace(/^\s*\d+[.、)]\s*/, "") })) });
  }

  // ---- the figures --------------------------------------------------------------------------------
  // Each entry is a function of the language. Keep the wording short: a figure is read at a glance, and the
  // page around it already carries the full sentence.
  const FIGS = {

    // --- de novo -----------------------------------------------------------------------------------
    // Draws the steps the page itself lists, so the figure can never say something the prose does not.
    "denovo-how": (lang, d) => howFig(lang, d, C.blue,
      T(lang, "設計循環", "THE DESIGN CYCLE"),
      T(lang, "一個設計出來的蛋白，是這樣做出來的", "How a designed protein gets made"),
      T(lang, "前四步在電腦裡，只有最後一步要花錢和時間。這就是為什麼這個方向適合一支高中隊伍。",
        "All but the last step are computational; only the last costs money and time. That is why this direction suits a high-school team.")),

    "denovo-funnel": lang => funnel({
      kick: T(lang, "鋅酵素那一輪", "THE ZINC ENZYME RUN"),
      title: T(lang, "5,120 條軌跡，最後 5 個有活性", "5,120 trajectories, 5 with activity"),
      accent: C.blue,
      rows: [
        { n: "5,120", t: T(lang, "電腦生出來的骨架軌跡", "Backbone trajectories generated"), note: T(lang, "幾乎免費", "almost free") },
        { n: "96", t: T(lang, "通過預測篩選、值得訂的基因", "Genes worth ordering after filtering"), note: T(lang, "開始花錢", "money starts here") },
        { n: "86", t: T(lang, "在大腸桿菌裡做得出來的蛋白", "Proteins E. coli actually made") },
        { n: "5", t: T(lang, "量得到活性的", "Measurably active") }
      ],
      out: T(lang, "卡住的是「選哪把鎖」，不是算力", "The bottleneck is choosing the lock, not compute"),
      foot: T(lang, "Kim et al. 2026, Nature 649:246–253。電腦那一段便宜到可以浪費；真正的成本在第二層以後。",
        "Kim et al. 2026, Nature 649:246–253. The computational stage is cheap enough to waste; the real cost starts at the second row.")
    }),

    "denovo-year": lang => timeline({
      kick: T(lang, "LAMBERT-GA 2026", "LAMBERT-GA 2026"),
      title: T(lang, "一支高中隊伍的一整年", "One high-school team's year"),
      sub: T(lang, "值得看的不是獎，是順序：先有養蜂人的損失，之後才選上 de novo。技術是工具，不是題目。",
        "The prize is not the point; the order is. Beekeepers' losses came first, de novo design afterwards. The technique was a tool, not the topic."),
      accent: C.blue,
      events: [
        { t: T(lang, "從損失開始，不是從技術開始", "Start from the losses, not the technique"), d: T(lang, "受訪養蜂人一年失去 55.6% 的蜂群；喬治亞州大型蜂場八個月損失約 88,000 群。", "Surveyed beekeepers lost 55.6% of their colonies in a year; large Georgia operations lost about 88,000 colonies in eight months.") },
        { t: T(lang, "問現有做法為什麼不夠", "Ask why today's answers fall short"), d: T(lang, "殺蟎劑有抗藥性、有殘留；2025 年的 RNAi 藥只打蟎的一個基因，不管病毒。", "Miticides meet resistance and leave residues; the 2025 RNAi product targets one mite gene, not the virus.") },
        { t: T(lang, "從一篇論文找到標的", "Find a handle in one paper"), d: T(lang, "抗 VP1／VP3 的抗體能讓病毒量降到八分之一。寫信問了兩位教授，縮到 VP3 的 P-domain。", "Antibodies against VP1/VP3 cut viral load eightfold. They wrote to two professors and narrowed to the P-domain of VP3.") },
        { t: T(lang, "被專家勸退之後才選定分子", "Pick the molecule after being talked out of one"), d: T(lang, "本來想做 nanobody；UCSF 的教授說那還是要幾百到幾千個候選。改做 minibinder。", "They wanted nanobodies; a UCSF professor said that still means libraries of hundreds to thousands. They switched to minibinders.") },
        { t: T(lang, "第一輪：15 個設計，全部沒結合", "Round one: 15 designs, none bound"), d: T(lang, "這一段論文不會寫給你看。", "This is the part a paper never shows you."), flag: T(lang, "失敗", "FAILED") },
        { t: T(lang, "改電腦那一步，順手寫了工具", "Fix the computational step, build a tool on the way"), d: T(lang, "重做設計與排序流程，做出自己的排序工具 PRINCE。", "They reworked design and ranking, and built their own ranking tool, PRINCE.") },
        { t: T(lang, "第二輪：20 個裡面 1 個成了", "Round two: 1 of 20 bound"), d: T(lang, "親和力 603.6 nM。專一性是在 wiki 凍結後補做陰性對照才敢說的。", "603.6 nM affinity. Specificity came from negative controls run after the wiki froze.") }
      ],
      results: [
        { v: "35 → 1", t: T(lang, "兩輪一共設計 35 個，1 個結合", "35 designed across two rounds, 1 bound") },
        { v: "< $400", t: T(lang, "那一輪 binder 的運算花費", "Compute for that binder round") },
        { v: "603.6 nM", t: T(lang, "量到的結合親和力", "Measured binding affinity") },
        { v: "2026", t: T(lang, "高中組 Grand Prize", "High School Grand Prize") }
      ],
      foot: T(lang, "數字全部取自他們自己的 wiki。誠實的命中率其實是 19 分之 1：35 個裡有 18 個判定沒結合、16 個數據不可用。",
        "Every number is from their own wiki. The honest hit rate is 1 in 19: of the 35, 18 were scored as non-binding and 16 gave unusable data.")
    }),

    // --- optogenetics ------------------------------------------------------------------------------
    "opto-how": (lang, d) => howFig(lang, d, C.green,
      T(lang, "光當成輸入", "LIGHT AS AN INPUT"),
      T(lang, "用一盞燈控制細胞在做什麼", "Controlling what a cell does with a lamp"),
      T(lang, "誘導劑加下去就收不回來；光可以關掉、可以調強弱、可以只照一半的盤子。這是這個方向唯一真正的優勢。",
        "An inducer cannot be taken back out. Light can be switched off, dialled down, or aimed at half a plate. That is this direction's one real advantage.")),

    "opto-depth": lang => vessels({
      kick: T(lang, "這個領域的天花板", "THE CEILING OF THE FIELD"),
      title: T(lang, "光進不去", "Light does not get in"),
      sub: T(lang, "細胞自己會擋光。光只能從壁面透進去幾毫米，所以容器越大，中間那塊就越暗——這就是為什麼這個領域的實驗幾乎都停在很小的體積。",
        "Cells block light. It only penetrates a few millimetres in from the wall, so the bigger the vessel the larger the dark core — which is why nearly all of this work stops at small volumes."),
      accent: C.green, depth: 14,
      vessels: [
        { r: 26, t: T(lang, "培養板的一個孔", "One well of a plate"), v: T(lang, "約 0.3 mL", "~0.3 mL"), note: T(lang, "整個都照得到。幾乎所有論文在這裡做。", "Lit all the way through. Almost all papers live here.") },
        { r: 52, t: T(lang, "小燒瓶", "Small flask"), v: T(lang, "約 25 mL", "~25 mL"), note: T(lang, "文獻裡常見的上限。", "The usual ceiling in the literature.") },
        { r: 92, t: T(lang, "一公升的反應器", "A one-litre reactor"), v: T(lang, "1,000 mL", "1,000 mL"), note: T(lang, "中間照不到。要外部迴路或內置光纖，不是貼一條 LED 就好。", "The middle stays dark. Needs an external loop or internal fibres, not a strip of LEDs.") }
      ],
      foot: T(lang, "剖面示意，不是按比例畫的光學模型。如果你的題目要在大桶子裡做，光控這條路會先卡在這裡。",
        "A schematic cross-section, not a scale optical model. If your project needs a big vessel, this is where light control stalls first.")
    }),

    // --- bring your own problem --------------------------------------------------------------------
    "ideas-how": (lang, d) => {
      const st = (d && d.steps) || [];
      if (!st.length) return "";
      return funnel({
        kick: T(lang, "每一步都要丟掉一些東西", "EACH STEP THROWS SOMETHING AWAY"),
        title: T(lang, "從一個問題走到一個題目", "From a problem to a project"),
        accent: C.violet,
        rows: st.map((x, i) => ({ n: String(i + 1), t: String(x || "").replace(/^\s*\d+[.、)]\s*/, "") })),
        out: T(lang, "一個構築，一個量測", "One construct. One measurement."),
        foot: T(lang, "卡在哪一步，那就是週六要帶來問的問題。第一天不需要每個答案都有。",
          "Whichever step you are stuck on is the question to bring on Saturday. You do not need every answer on day one.")
      });
    },

    // --- the White List ----------------------------------------------------------------------------
    "whitelist-gate": lang => gate({
      kick: T(lang, "先查這個，再往下想", "CHECK THIS FIRST"),
      title: T(lang, "White List 是「允許清單」，不是「禁止清單」", "The White List is an allowlist, not a ban list"),
      sub: T(lang, "高中隊伍不能送 Check-In。所以對我們來說，沒有被明確列在清單上的，就是不能做。",
        "High-school teams cannot file a Check-In. So for us, anything not explicitly on the list is something we cannot do."),
      q: T(lang, "你要用的生物／part／操作，有被明確列在 White List 上嗎？", "Is your organism / part / activity explicitly on the White List?"),
      yes: { lab: T(lang, "有", "YES"), t: T(lang, "可以直接做", "You can go ahead"),
        d: T(lang, "不需要額外送審。照常寫進 Safety 表單就好。", "No extra review. Just record it on the safety form as usual.") },
      no: { lab: T(lang, "沒有", "NO"), t: T(lang, "要送 Check-In——而我們送不了", "It needs a Check-In — and we cannot file one"),
        d: T(lang, "找大學實驗室或廠商代做也不行：合作對象受同樣限制。換一個在清單上的生物或 part 去證明同一件事。", "Having a university lab or a company do it does not help: collaborators are bound by the same rule. Swap in an organism or part that is on the list and prove the same mechanism.") },
      foot: T(lang, "清單每季都在變，而 iGEM 說一個賽季中途只會加、不會減。真正要查的是 responsibility.igem.org 上的現行版本。",
        "The list changes every season, and iGEM says it only ever adds during a season, never removes. The version to check is the live one on responsibility.igem.org.")
    }),

    // --- how research becomes credit ---------------------------------------------------------------
    "attr-loop": lang => flow({
      kick: T(lang, "你做的事，怎麼被記下來", "HOW YOUR WORK GETS RECORDED"),
      title: T(lang, "從讀一篇論文，到它算成你的貢獻", "From reading a paper to it counting as yours"),
      accent: C.violet,
      nodes: [
        { t: T(lang, "你弄懂了一件事", "You figure something out"), d: T(lang, "讀一篇、試一個工具、或發現某條路走不通。", "Read a paper, try a tool, or find that a route is closed.") },
        { t: T(lang, "寫成一張發現卡", "Write one finding card"), d: T(lang, "一句「我弄懂了什麼」，一句「團隊因此可以做什麼」。", "One line on what you figured out, one on what the team can do now.") },
        { t: T(lang, "貼進那一週的 Weekly Attribution", "Paste it into that week's Weekly Attribution"), d: T(lang, "這一步才讓它變成你的紀錄。", "This is the step that makes it yours.") },
        { t: T(lang, "出現在發現牆和你的名字下", "It shows up on the wall, under your name"), d: T(lang, "全隊看得到，之後寫 wiki 時找得回來。", "The whole team can see it, and you can find it again when the wiki gets written.") }
      ],
      loop: T(lang, "別人看到你的發現，省下重做一遍的時間——然後貼他自己的", "Someone reads yours, skips the work you already did, and posts their own"),
      foot: T(lang, "只列有貢獻的人。沒有人會因為還沒貼而出現在任何一張名單上。",
        "Only people with findings are listed. Nobody appears on any list for not having posted yet.")
    }),

    // --- what a finding is for ---------------------------------------------------------------------
    // Reads the kinds from data/findings.js, so the figure and the form a student fills in can never disagree.
    "finding-kinds": (lang, d) => {
      const ks = (d && d.kinds) || [];
      if (!ks.length) return "";
      return grid({
        kick: T(lang, "一張發現卡要選一個", "PICK ONE PER CARD"),
        title: T(lang, "它為團隊做了什麼？", "What did it do for the team?"),
        cols: ks.length > 4 ? 5 : ks.length, cellH: 92, accent: C.violet, idAccent: true,
        cells: ks.map((k, i) => ({ id: String(i + 1), t: [k.t, k.d].filter(Boolean).join(T(lang, "：", " — ")) })),
        foot: T(lang, "「我讀了一篇論文」不算。要講出你想通了什麼，以及我們現在可以做什麼。",
          "“I read a paper” is not a finding. Say what you figured out, and what we can do now.")
      });
    },

    // --- the three directions, for the page where a student is choosing between them ------------------
    "denovo-brief": lang => brief({
      kick: T(lang, "方向一", "DIRECTION ONE"), accent: C.blue,
      title: T(lang, "De novo 蛋白質設計", "De novo protein design"),
      sub: T(lang, "沒有一把舊鑰匙開得了這個鎖，就重新配一把。技術是支架，鎖由你選。",
        "When none of the old keys fits the lock, you cut a new one. The technique is scaffolding; you choose the lock."),
      steps: [T(lang, "選一個標的", "Pick a target"), T(lang, "在電腦上設計蛋白", "Design the protein on a computer"),
        T(lang, "讓細菌做出來", "Let bacteria make it"), T(lang, "測它有沒有用", "Test whether it works")],
      cardsLabel: T(lang, "論文裡已經做到的三件事", "THREE THINGS PAPERS HAVE ALREADY DONE"),
      cards: [
        { t: T(lang, "打開一個免疫感測器", "Switched on an immune sensor"), d: T(lang, "設計出來的蛋白啟動 TLR3。", "A designed protein that activates TLR3.") },
        { t: T(lang, "只認得同時帶兩個標記的細胞", "Recognised only cells carrying two markers at once"), d: T(lang, "兩個標記都在才算數。", "Both markers must be present to count.") },
        { t: T(lang, "切開一個測試分子", "Cut a test molecule"), d: T(lang, "從零設計的酵素，最好的達 53,000 M⁻¹ s⁻¹。", "An enzyme designed from nothing; the best reached 53,000 M⁻¹ s⁻¹.") }
      ],
      foot: T(lang, "前面幾步都在電腦裡，花的是時間不是錢。真正的成本從訂基因開始。",
        "The early steps are computational: they cost time, not money. The real cost starts when you order genes.")
    }),

    "opto-brief": lang => brief({
      kick: T(lang, "方向二", "DIRECTION TWO"), accent: C.green,
      title: T(lang, "光遺傳學的開發與應用", "Optogenetic development and application"),
      sub: T(lang, "用光控制細胞。可以指定時間和位置、可以調強弱、關掉之後還能再開，而且不干擾細胞原本的訊號。",
        "Control cells with light: aimed in time and space, turned up or down, switched off and on again, without crossing the cell's own signals."),
      steps: [T(lang, "照光", "Shine light"), T(lang, "細胞裡的感光蛋白反應", "A light-sensing protein responds"),
        T(lang, "基因被打開", "A gene switches on"), T(lang, "關掉光，它就停", "Switch the light off and it stops")],
      cardsLabel: T(lang, "回顧裡整理出來的三類應用", "THREE KINDS OF APPLICATION THE REVIEW COLLECTS"),
      cards: [
        { t: T(lang, "生產化學品和蛋白", "Making chemicals and proteins"), d: T(lang, "用光決定什麼時候開始生產。", "Light decides when production starts.") },
        { t: T(lang, "研究細胞生理", "Studying how cells work"), d: T(lang, "只擾動一件事，其他不動。", "Perturb one thing and leave the rest alone.") },
        { t: T(lang, "細菌療法與宿主互動", "Bacterial therapy and host interaction"), d: T(lang, "在特定位置、特定時間才作用。", "Acting only in one place, at one time.") }
      ],
      foot: T(lang, "最大的限制是光進不去：容器一大，中間就暗了。方向頁上有一張圖專門講這件事。",
        "The big limit is that light does not get in: make the vessel bigger and the middle goes dark. The direction page has a figure on exactly that.")
    }),

    "ideas-brief": lang => brief({
      kick: T(lang, "方向三", "DIRECTION THREE"), accent: C.violet,
      title: T(lang, "自由題目", "Free topic"),
      sub: T(lang, "不限方向，但 rubric 的每一格都要填得一樣紮實。從你真正在意的問題開始，技術之後再選。",
        "Anything you like, as long as every row of the rubric is just as solid. Start from a problem you actually care about and choose the technique afterwards."),
      steps: [T(lang, "說出你在意的事", "Name what you care about"), T(lang, "找出現在的做法在哪裡失敗", "Find where today's answer fails"),
        T(lang, "找到生物學的把手", "Find the biological handle"), T(lang, "砍到八個月做得完", "Cut it to eight months")],
      cardsLabel: T(lang, "這條路不是比較輕鬆的那一條", "THIS IS NOT THE EASIER ROUTE"),
      cards: [
        { t: T(lang, "你要自己找那兩篇論文", "You find the two papers yourself"), d: T(lang, "一篇講缺口，一篇講抓手。沒有人指定給你。", "One on the gap, one on the handle. Nobody hands them to you.") },
        { t: T(lang, "撞到 White List 就要換", "Hit the White List and you swap"), d: T(lang, "高中隊伍送不了 Check-In。先查再想。", "A high-school team cannot file a Check-In. Check before you plan.") },
        { t: T(lang, "但題目會真的是你的", "But the project really is yours"), d: T(lang, "2026 高中組 Grand Prize 就是這樣開始的。", "That is how the 2026 High School Grand Prize started.") }
      ],
      foot: T(lang, "帶自己的問題，和用老師給的技術，不是對立的：Lambert-GA 先有養蜂人的損失，之後才選上 de novo。",
        "Bringing your own problem and using a technique you were handed are not opposites: Lambert-GA had the beekeepers' losses first and chose de novo design afterwards.")
    }),

    // --- which lamp you need ------------------------------------------------------------------------
    "opto-spectrum": lang => spectrum({
      kick: T(lang, "先看你需要哪一種燈", "WHICH LAMP YOU NEED"),
      title: T(lang, "五個光開關，各自要不同顏色的光", "Five light switches, five different colours of light"),
      sub: T(lang, "選系統其實是在選燈。點在開啟的波長上，虛線拉到可以主動關掉它的波長——能主動關，比等它自己暗下來好用得多。",
        "Choosing a system is choosing a lamp. Each dot sits at the wavelength that switches it on; a dashed line runs to the wavelength that actively switches it off, which is far more useful than waiting for it to decay."),
      onNote: T(lang, "實心點：照這個波長，它開", "filled: this wavelength switches it on"),
      offNote: T(lang, "空心點：照這個波長，它主動關", "hollow: this wavelength actively switches it off"),
      marks: [
        { nm: 400, t: "UirS-UirR", d: T(lang, "紫外—紫光開，綠光關。", "UV-violet on, green off."), n: T(lang, "數分鐘", "minutes"), off: 530 },
        { nm: 450, t: "pDawn / pDusk", d: T(lang, "單一質體，培養基什麼都不用加。入門門檻最低的一個。", "One plasmid, nothing added to the medium. The lowest barrier to entry."), n: "460-fold" },
        { nm: 450, t: "EL222", d: T(lang, "快。開得最快的一個，但只能等它自己暗下來。", "Fast. The quickest to switch on, but it only turns off by decaying."), n: T(lang, "10 秒內開", "<10 s on") },
        { nm: 520, t: "CcaSR", d: T(lang, "大腸桿菌裡最常用的。要自己做發色團，代謝負擔很實在。", "The most used in E. coli. You must build the chromophore, and the metabolic burden is real."), n: "310-fold", off: 660 },
        { nm: 740, t: "BphS / BphO + EB1", d: T(lang, "近紅外光合成，藍光分解。穿透最深的一個。", "Near-infrared to make the signal, blue to destroy it. The deepest-penetrating one."), n: ">30-fold", off: 450 }
      ],
      foot: T(lang, "倍率和速度各自來自不同論文、不同菌株、不同讀數，不能直接比大小。細節和每一個的壞處寫在下面。",
        "The folds and speeds come from different papers, strains and readouts, so they do not rank against each other. The detail, and what breaks in each, is below.")
    }),

    // --- the proposal rubric ------------------------------------------------------------------------
    // Takes the thirteen rows from data/dir-ideas.js, so the figure cannot drift from the page under it.
    "rubric13": (lang, d) => {
      const rows = (d && d.rows) || [];
      if (!rows.length) return "";
      return grid({
        kick: T(lang, "1/23 要交的那份", "THE ONE DUE 23 JAN"),
        title: T(lang, "提案表的十三格", "The thirteen rows of the proposal"),
        sub: T(lang, "沒有一格是靠文筆填的。每一格都對應到你前面已經做過的某一步——走完收斂，十三格大致就有東西可以寫了。",
          "Not one row is filled by writing well. Each maps onto a step you have already done — work through the narrowing and most of the thirteen have something to put in them."),
        cols: 7, cellH: 70, accent: C.violet, idAccent: true,
        cells: rows.map(rw => ({ id: rw.row, t: rw.short || "" })),
        foot: d.foot || ""
      });
    },

    // --- the season ---------------------------------------------------------------------------------
    // Takes the bands and gates the site already holds in data/season.js.
    "season": (lang, d) => {
      if (!d || !(d.bands || []).length) return "";
      return season({
        kick: d.kick || "", title: d.title || "", sub: d.sub || "",
        bands: d.bands, gates: d.gates, today: d.today, todayLabel: d.todayLabel,
        accent: C.blue, foot: d.foot || ""
      });
    }
  };

  // ---- api ----------------------------------------------------------------------------------------
  const names = () => Object.keys(FIGS);
  const has = n => Object.prototype.hasOwnProperty.call(FIGS, n);
  function svg(name, lang, data) {
    if (!has(name)) return "";
    try { return FIGS[name](lang === "en" ? "en" : "zh", data); } catch (e) { return ""; }
  }
  // What validate() feeds the figures that read the site's data, so they are checked like the rest.
  const SAMPLE = {
    "denovo-how": { steps: ["1. 選一把鎖", "2. 畫出做事的原子", "3. 長出骨架"] },
    "opto-how": { steps: ["1. 選一個光開關", "2. 接上你要控制的東西"] },
    "ideas-how": { steps: ["1. 說出你在意的事", "2. 找出哪裡失敗", "3. 找到把手"] },
    "finding-kinds": { kinds: [{ t: "找到工具", d: "可以用的工具" }, { t: "避開死路", d: "行不通的路" }] },
    rubric13: { rows: [{ row: "R01", short: "做什麼" }, { row: "R02", short: "安全" }], foot: "x" },
    season: { bands: [{ kind: "phase", s: "2026-11-29", e: "2027-01-23", n: "Topic" },
      { kind: "crunch", s: "2027-08-28", e: "2027-10-13", n: "Crunch" }],
      gates: [{ d: "2027-01-23", t: "定題", sub: "1/23" }], today: "2026-12-31", todayLabel: "今天", title: "t" }
  };
  // Every figure must build in both languages and come out as one <svg> of sane size: a figure that throws
  // would otherwise take its whole block off the page silently.
  function validate() {
    const errs = [];
    names().forEach(n => {
      ["zh", "en"].forEach(lang => {
        let s = "";
        try { s = FIGS[n](lang, SAMPLE[n]); } catch (e) { errs.push(`${n} (${lang}) threw: ${e.message}`); return; }
        if (typeof s !== "string" || !s.startsWith("<svg")) { errs.push(`${n} (${lang}) is not an <svg>`); return; }
        if (!/<\/svg>$/.test(s.trim())) errs.push(`${n} (${lang}) is not closed`);
        if (!/aria-label="[^"]+"/.test(s)) errs.push(`${n} (${lang}) has no aria-label`);
        if (s.length > 40000) errs.push(`${n} (${lang}) is ${s.length} bytes, which is too big for an inline figure`);
        const m = s.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
        if (!m) errs.push(`${n} (${lang}) has no viewBox`);
        else if (+m[2] < 90 || +m[2] > 1600) errs.push(`${n} (${lang}) is ${m[2]} tall, which is outside 90–1600`);
      });
    });
    return errs;
  }

  return { svg, has, names, glyph, validate, _p: { funnel, flow, timeline, bars, grid, gate, vessels, spectrum, season, brief, wrap } };
}));
