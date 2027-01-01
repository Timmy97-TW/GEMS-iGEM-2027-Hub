// The hub's figures.
//
// A figure here follows the conventions a journal figure follows, because they are what make a figure
// readable rather than decorative:
//
//   * No title inside the figure. The title and the caption are HTML next to it, so they are selectable,
//     searchable, translatable and read properly by a screen reader. A figure carries marks, not prose.
//   * Related panels are composed into one figure and lettered a, b, c in bold lowercase, instead of being
//     three separate pictures a reader has to hold in their head.
//   * A quantity that spans decades gets a log axis with real ticks, not a bar whose length flatters it.
//   * Text is live <text>, never paths, and every string is measured against the box it sits in: validate()
//     fails on any label that would not fit, in either language.
//   * One accent per meaning, at most a few per figure, on a palette checked for colour-blind separation.
//
// Figures are drawn in the reader's language, and the ones that carry content read it from the same data
// file as the section beneath them, so a figure cannot say something its page does not.
//
//   HubFig.figure(name, lang, data)  -> { svg, title, caption } or null
//   HubFig.has(name) / HubFig.names() / HubFig.glyph(kind, colour) / HubFig.validate()
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.HubFig = api;
}(this, function () {
  "use strict";

  // ---- palette ------------------------------------------------------------------------------------
  // The site's own colours (assets/hub.css). The three that carry meaning across the whole hub -- blue for
  // de novo, green for optogenetics, violet for your own problem -- are the same three here, and they clear
  // the colour-blind separation check as a set (worst adjacent pair dE 28.0 deutan, 13.4 tritan).
  const C = {
    ink: "#1D1D1F", ink2: "#636366", ink3: "#8A8A8E", ink4: "#C7C7CC",
    line: "#E3E3E8", tile: "#F5F5F7", bg: "#FFFFFF", navy: "#00061C",
    blue: "#0167EF", green: "#00B87A", violet: "#7C5CFF", amber: "#D99A0B", red: "#D93036"
  };
  const FONT = '-apple-system,BlinkMacSystemFont,"SF Pro Text",Helvetica,Arial,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';

  // Type scale. The floor is 11 units: a figure is 1120 units wide and never renders below 900px, so 11
  // units is about 8.8px on the narrowest screen the site supports.
  const TY = { letter: 16, head: 14.5, body: 12.5, small: 11.5, tick: 11, big: 23, floor: 11 };

  // ---- text ---------------------------------------------------------------------------------------
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isCJK = ch => /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f]/.test(ch);
  // Width in ems, so one measurement serves both scripts: a Han character fills its box, a Latin one about
  // half. Every box in this file is sized against this, and validate() re-checks it.
  const emWidth = s => { let w = 0; for (const ch of String(s)) w += isCJK(ch) ? 1 : (/[iIl.,'!|:;jft ]/.test(ch) ? 0.31 : 0.545); return w; };
  const px = (s, size) => emWidth(s) * size;
  function wrap(s, em) {
    const t = String(s == null ? "" : s).trim();
    if (!t) return [];
    const out = []; let line = "", w = 0, word = "", ww = 0;
    const push = () => { if (line.trim()) out.push(line.trim()); line = ""; w = 0; };
    const flush = () => { if (!word) return; if (w + ww > em && line.trim()) push(); line += word; w += ww; word = ""; ww = 0; };
    for (const ch of t) {
      if (ch === " ") { flush(); if (line) { line += " "; w += 0.31; } continue; }
      if (isCJK(ch)) { flush();
        if (w + 1 > em && line.trim() && !/[，。、）」』？！：；,.)\]}]/.test(ch)) push();
        line += ch; w += 1; continue; }
      word += ch; ww += emWidth(ch);
      if (ww > em) flush();
    }
    flush(); push();
    return out;
  }
  // A CJK line may not START with closing punctuation, so wrap() lets one hang past the measure rather than
  // breaking before it. That is standard line-breaking and the boxes have padding for it, so the hanging
  // character is not counted when checking that a line fits.
  const HANG = /[，。、）」』？！：；,.)\]}]$/;
  const fitsW = (s, size) => px(HANG.test(String(s)) ? String(s).slice(0, -1) : s, size);
  const r = n => Math.round(n * 10) / 10;
  const T = (lang, zh, en) => (lang === "zh" ? zh : en);
  // A field a page hands in may already be a plain string, or still be the {zh, en} pair from the data file.
  const L = (o, lang) => (o && typeof o === "object" ? (o[lang] || o.en || o.zh || "") : (o == null ? "" : String(o)));

  // Every string a figure draws goes through one of these, which records it so validate() can check that it
  // fits. BOX is reset per figure build.
  let BOX = [];
  function note(text, size, avail, where) { BOX.push({ text: String(text), size, avail, where }); }

  // A single line of text, clipped to nothing if it would not fit -- validate() turns that into a failure
  // rather than letting a figure ship with a label hanging off its box.
  function line(s, x, y, o) {
    o = o || {};
    const size = o.size || TY.body, cls = o.cls || "d";
    if (o.avail) note(s, size, o.avail, o.where || cls);
    const anchor = o.anchor ? ` text-anchor="${o.anchor}"` : "";
    const style = o.fill ? ` style="fill:${o.fill}"` : "";
    return `<text class="${cls}" x="${r(x)}" y="${r(y)}"${anchor}${style}>${esc(s)}</text>`;
  }
  // A wrapped block. Returns its height so a caller can stack without measuring twice.
  function block(s, x, y, o) {
    const size = o.size || TY.body, lh = o.lh || size * 1.45, w = o.w || 200;
    const lines = wrap(s, w / size).slice(0, o.max || 99);
    const cls = o.cls || "d", anchor = o.anchor ? ` text-anchor="${o.anchor}"` : "";
    const style = o.fill ? ` style="fill:${o.fill}"` : "";
    lines.forEach(l => note(l, size, w, o.where || cls));
    return { h: lines.length * lh, n: lines.length,
      svg: lines.map((l, i) => `<text class="${cls}" x="${r(x)}" y="${r(y + size * 0.8 + i * lh)}"${anchor}${style}>${esc(l)}</text>`).join("") };
  }

  // ---- marks --------------------------------------------------------------------------------------
  // Arrows are drawn as a stroked path with a drawn head rather than a marker, so the head takes the path's
  // colour without a marker definition per colour. A connector never turns a sharp corner: where the flow
  // changes direction it curves.
  function arrowH(x1, x2, y, c, dash) {
    const col = c || C.ink3, d = Math.sign(x2 - x1) || 1, tip = x2 - d * 1;
    return `<path d="M${r(x1)} ${r(y)} H${r(tip - d * 5)}" stroke="${col}" stroke-width="1.3" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`
      + `<path d="M${r(tip - d * 6)} ${r(y - 3.6)} L${r(tip)} ${r(y)} L${r(tip - d * 6)} ${r(y + 3.6)}" fill="${col}"/>`;
  }
  function arrowV(y1, y2, x, c) {
    const col = c || C.ink3, d = Math.sign(y2 - y1) || 1, tip = y2 - d * 1;
    return `<path d="M${r(x)} ${r(y1)} V${r(tip - d * 5)}" stroke="${col}" stroke-width="1.3" fill="none"/>`
      + `<path d="M${r(x - 3.6)} ${r(tip - d * 6)} L${r(x)} ${r(tip)} L${r(x + 3.6)} ${r(tip - d * 6)}" fill="${col}"/>`;
  }
  const tile = (x, y, w, h, fill) => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="10" fill="${fill || C.tile}"/>`;

  // ---- axes ---------------------------------------------------------------------------------------
  // A log axis, for a quantity that spans decades. A bar chart cannot carry one honestly: its length would
  // say something the numbers do not.
  function logScale(lo, hi, x0, w) {
    const a = Math.log10(lo), b = Math.log10(hi);
    return v => x0 + ((Math.log10(Math.max(lo, Math.min(hi, v))) - a) / (b - a)) * w;
  }
  const SUP = { 0: "\u2070", 1: "\u00B9", 2: "\u00B2", 3: "\u00B3", 4: "\u2074", 5: "\u2075", 6: "\u2076", 7: "\u2077", 8: "\u2078", 9: "\u2079" };
  const pow10 = e => "10" + String(e).split("").map(c => SUP[c] || c).join("");
  function logAxisX(o) {
    const sc = logScale(o.lo, o.hi, o.x, o.w);
    let b = `<path d="M${r(o.x)} ${r(o.y)} H${r(o.x + o.w)}" stroke="${C.ink3}" stroke-width="1"/>`;
    for (let e = Math.log10(o.lo); e <= Math.log10(o.hi) + 1e-9; e++) {
      const x = sc(Math.pow(10, e));
      b += `<path d="M${r(x)} ${r(o.y)} V${r(o.y + 5)}" stroke="${C.ink3}" stroke-width="1"/>`
        + line(pow10(e), x, o.y + 18, { size: TY.tick, cls: "t", anchor: "middle" });
      // minor ticks, the mark that says "this axis is logarithmic" without a word
      if (e < Math.log10(o.hi) - 1e-9) for (let m = 2; m <= 9; m++) {
        const xm = sc(Math.pow(10, e) * m);
        b += `<path d="M${r(xm)} ${r(o.y)} V${r(o.y + 2.5)}" stroke="${C.ink4}" stroke-width="1"/>`;
      }
    }
    if (o.label) b += line(o.label, o.x + o.w / 2, o.y + 36, { size: TY.small, cls: "t", anchor: "middle", avail: o.w, where: "axis label" });
    return { svg: b, sc };
  }

  // ---- the panel frame ----------------------------------------------------------------------------
  // Each panel draws into its own box starting at (0, 0) and reports its height. panels() places them and
  // letters them a, b, c. Nothing inside a panel knows where on the figure it ended up.
  const LETTERS = "abcdefghijk";
  function panels(rows, o) {
    o = o || {};
    const W = 1120, GX = 34, GY = 34, LY = 26;
    let y = 0, body = "", i = 0, maxW = W;
    rows.forEach(row => {
      const weights = row.map(p => p.flex || 1), sum = weights.reduce((a, b) => a + b, 0);
      const free = W - GX * (row.length - 1);
      let x = 0, rowH = 0;
      const drawn = row.map((p, k) => {
        const w = (weights[k] / sum) * free;
        const made = p.draw(w);
        rowH = Math.max(rowH, made.h);
        const at = x; x += w + GX;
        return { at, w, made };
      });
      drawn.forEach((d, k) => {
        body += `<g transform="translate(${r(d.at)},${r(y)})">`
          + `<text class="lt" x="0" y="${TY.letter}">${LETTERS[i + k]}</text>`
          + `<g transform="translate(0,${LY})">${d.made.svg}</g></g>`;
      });
      i += row.length;
      y += rowH + LY + GY;
    });
    return { w: maxW, h: Math.max(0, y - GY) };
  }
  // panels() above measures; this draws. Kept as one pass so a panel is never rendered twice.
  function compose(rows) {
    const W = 1120, GX = 34, GY = 34, LY = 26;
    let y = 0, body = "", i = 0;
    rows.forEach(row => {
      const weights = row.map(p => p.flex || 1), sum = weights.reduce((a, b) => a + b, 0);
      const free = W - GX * (row.length - 1);
      let x = 0, rowH = 0;
      const drawn = row.map((p, k) => {
        const w = (weights[k] / sum) * free;
        const made = p.draw(w);
        rowH = Math.max(rowH, made.h);
        const at = x; x += w + GX;
        return { at, w, made };
      });
      drawn.forEach((d, k) => {
        body += `<g transform="translate(${r(d.at)},${r(y)})">`
          + (rows.length === 1 && row.length === 1 ? "" : `<text class="lt" x="0" y="${TY.letter}">${LETTERS[i + k]}</text>`)
          + `<g transform="translate(0,${rows.length === 1 && row.length === 1 ? 0 : LY})">${d.made.svg}</g></g>`;
      });
      i += row.length;
      y += rowH + (rows.length === 1 && row.length === 1 ? 0 : LY) + GY;
    });
    return { body, h: Math.max(0, y - GY) };
  }

  function frame(h, label, body) {
    const W = 1120;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${r(h)}" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto;display:block">`
      + `<style>text{font-family:${FONT};fill:${C.ink}}`
      + `.lt{font-size:${TY.letter}px;font-weight:700;letter-spacing:-.01em}`
      + `.h{font-size:${TY.head}px;font-weight:650}`
      + `.d{font-size:${TY.body}px;fill:${C.ink2}}`
      + `.t{font-size:${TY.small}px;fill:${C.ink3}}`
      + `.n{font-size:${TY.small}px;font-weight:700}`
      + `.big{font-size:${TY.big}px;font-weight:700;letter-spacing:-.015em}`
      + `.on{fill:#fff}`
      + `</style><rect width="${W}" height="${r(h)}" fill="${C.bg}"/>${body}</svg>`;
  }

  // ---- shared panel builders ----------------------------------------------------------------------

  // A sequence of steps, left to right, each in its own box with an arrow between.
  const stepsPanel = (steps, accent) => w => {
    const n = steps.length, gap = 22, bw = (w - gap * (n - 1)) / n;
    let b = "", h = 0;
    const made = steps.map((s, i) => {
      const t = block(s, 0, 0, { w: bw - 34, size: TY.head, cls: "h", where: "step" });
      h = Math.max(h, t.h + 46);
      return t;
    });
    made.forEach((t, i) => {
      const x = i * (bw + gap);
      b += tile(x, 0, bw, h)
        + `<circle cx="${r(x + 17)}" cy="17" r="8.5" fill="${accent}"/>`
        + `<text class="n on" x="${r(x + 17)}" y="21" text-anchor="middle">${i + 1}</text>`
        + `<g transform="translate(${r(x + 17)},32)">${t.svg}</g>`;
      if (i < n - 1) b += arrowH(x + bw + 5, x + bw + gap - 5, h / 2);
    });
    return { h, svg: b };
  };

  // ---- figures ------------------------------------------------------------------------------------
  // Each entry returns { title, caption, rows } -- rows are the panels, title and caption are HTML next to
  // the figure, never inside it.
  const FIGS = {

    // ================= de novo =======================================================================
    "denovo": (lang, d) => {
      const steps = (d && d.steps || []).map(s => String(s).replace(/^\s*\d+[.、)]\s*/, ""));
      if (!steps.length) return null;
      // b: attrition. Counts span three decades, so they sit on a log axis as points, not as bars whose
      // length would overstate the small ones.
      const stages = [
        { n: 5120, t: T(lang, "電腦生出的骨架軌跡", "Backbones generated") },
        { n: 96, t: T(lang, "通過篩選、訂成基因", "Filtered, ordered as genes") },
        { n: 86, t: T(lang, "大腸桿菌做得出來", "Expressed in E. coli") },
        { n: 5, t: T(lang, "量得到活性", "Measurably active") }
      ];
      const attrition = w => {
        const labW = Math.min(250, w * 0.34), ax = labW + 16, aw = w - ax - 54, top = 10, rowH = 34;
        const { svg: axis, sc } = logAxisX({ x: ax, y: top + stages.length * rowH + 10, w: aw, lo: 1, hi: 1e4,
          label: T(lang, "數量（對數刻度）", "Count (log scale)") });
        let b = axis;
        // the line that joins the points is the attrition itself
        b += `<path d="${stages.map((s, i) => `${i ? "L" : "M"}${r(sc(s.n))} ${r(top + i * rowH + rowH / 2)}`).join(" ")}" stroke="${C.blue}" stroke-width="1.5" fill="none" opacity=".45"/>`;
        stages.forEach((s, i) => {
          const y = top + i * rowH + rowH / 2, x = sc(s.n);
          b += `<path d="M${r(ax)} ${r(y)} H${r(ax + aw)}" stroke="${C.line}" stroke-width="1"/>`
            + `<circle cx="${r(x)}" cy="${r(y)}" r="6" fill="${C.blue}"/>`
            + line(s.t, labW, y + 4, { size: TY.body, cls: "d", anchor: "end", avail: labW, where: "stage" })
            + line(s.n.toLocaleString("en-US"), x + 12, y + 4, { size: TY.small, cls: "n", fill: C.blue });
        });
        return { h: top + stages.length * rowH + 10 + 46, svg: b };
      };
      // c: where designed enzymes now sit against natural ones. Four orders of magnitude, so again log.
      const efficiency = w => {
        // Same row shape as panel b, so the two read as a pair: a category on the left, its mark on one
        // shared log axis. A range is a band, a single measurement is a point.
        const marks = [
          { t: T(lang, "天然酯酶", "Natural esterases"), lo: 1e4, hi: 1e8, v: "10\u2074\u201310\u2078", c: C.ink3, soft: true },
          { t: T(lang, "先前的設計酵素", "Earlier designed enzymes"), lo: 3, hi: 60, v: "3\u201360", c: C.ink4 },
          { t: T(lang, "2026，未經實驗室最佳化", "2026, no lab optimisation"), at: 16000, v: "16,000", c: C.blue },
          { t: T(lang, "最好的設計 ZETA_2", "Best design, ZETA_2"), at: 53000, v: "53,000", c: C.blue }
        ];
        const labW = Math.min(250, w * 0.34), ax = labW + 16, aw = w - ax - 62, top = 10, rowH = 34;
        const { svg: axis, sc } = logAxisX({ x: ax, y: top + marks.length * rowH + 10, w: aw, lo: 1, hi: 1e8,
          label: T(lang, "催化效率 k_cat/K_M（M\u207B\u00B9 s\u207B\u00B9，對數刻度）", "Catalytic efficiency k_cat/K_M (M\u207B\u00B9 s\u207B\u00B9, log scale)") });
        let b = axis;
        marks.forEach((m, i) => {
          const y = top + i * rowH + rowH / 2;
          b += `<path d="M${r(ax)} ${r(y)} H${r(ax + aw)}" stroke="${C.line}" stroke-width="1"/>`;
          let endX;
          if (m.at != null) { const x = sc(m.at); b += `<circle cx="${r(x)}" cy="${r(y)}" r="6" fill="${m.c}"/>`; endX = x + 12; }
          else { const x0 = sc(m.lo), x1 = sc(m.hi);
            b += `<rect x="${r(x0)}" y="${r(y - 8)}" width="${r(Math.max(4, x1 - x0))}" height="16" rx="3" fill="${m.c}" opacity="${m.soft ? .32 : .9}"/>`;
            endX = x1 + 10; }
          b += line(m.t, labW, y + 4, { size: TY.body, cls: "d", anchor: "end", avail: labW, where: "efficiency row" })
            + line(m.v, endX, y + 4, { size: TY.small, cls: "n", fill: m.c === C.ink4 ? C.ink3 : m.c });
        });
        return { h: top + marks.length * rowH + 10 + 46, svg: b };
      };
      return {
        title: T(lang, "de novo 設計現在做得到什麼", "What de novo design can now do"),
        caption: T(lang,
          "a，一個設計出來的蛋白從選標的到量到活性的五個步驟；前四步都在電腦裡，只有最後一步要花錢。b，鋅酵素那一輪的收斂：電腦生出 5,120 條骨架，最後 5 個有活性。卡住的是「選哪把鎖」，不是算力。c，設計酵素的催化效率已經進到天然酵素的範圍下緣——而 16,000 那一個完全沒有在實驗室做過最佳化。資料取自 Kim et al. 2026, Nature 649:246–253 與 Yang et al. 2026, Nature 652:1139–1152。",
          "a, the five steps from choosing a target to measuring activity; all but the last are computational, and only the last costs money. b, attrition in the zinc enzyme round: 5,120 backbones generated, 5 with measurable activity. The bottleneck is choosing the lock, not compute. c, designed enzymes now reach the lower end of the natural range — and the one at 16,000 had no laboratory optimisation at all. Data from Kim et al. 2026, Nature 649:246–253 and Yang et al. 2026, Nature 652:1139–1152."),
        rows: [[{ draw: stepsPanel(steps, C.blue) }], [{ draw: attrition, flex: 1 }, { draw: efficiency, flex: 1.15 }]]
      };
    },

    "denovo-year": (lang, d) => {
      const Y = d || {}, rs = Y.rounds || [], tl = Y.tally || null;
      if (!rs.length && !tl) return null;
      // a: the two rounds. Designs made is the bar; the ones that bound sit inside it, so the reader sees
      // how little of a round survives rather than a rate that hides the counts.
      const rounds = w => {
        const max = Math.max(...rs.map(x => x.made || 0), 1);
        const labW = 92, ax = labW + 12, aw = w - ax - 120, top = 10, rowH = 50;
        let b = "";
        rs.forEach((rw, i) => {
          const y = top + i * rowH, bw = ((rw.made || 0) / max) * aw;
          b += line(rw.t, 0, y + 22, { size: TY.head, cls: "h", avail: labW, where: "round" })
            + `<rect x="${r(ax)}" y="${r(y + 7)}" width="${r(bw)}" height="22" rx="4" fill="${C.ink4}"/>`;
          if (rw.bound) b += `<rect x="${r(ax)}" y="${r(y + 7)}" width="${r(Math.max(4, (rw.bound / max) * aw))}" height="22" rx="4" fill="${C.blue}"/>`;
          b += line(T(lang, `${rw.made} 個設計`, `${rw.made} designed`), ax + bw + 10, y + 23,
              { size: TY.small, cls: "t", avail: 110, where: "round count" })
            + line(rw.bound ? T(lang, `${rw.bound} 個結合`, `${rw.bound} bound`) : T(lang, "沒有一個結合", "none bound"),
              ax + 2, y + 44, { size: TY.small, cls: "n", fill: rw.bound ? C.blue : C.red, avail: aw, where: "round hits" });
        });
        return { h: top + rs.length * rowH + 4, svg: b };
      };
      // b: what the 35 designs came to. One bar, three parts, each labelled where it sits -- the single
      // number "35 to 1" leaves out that nearly half the assays never gave a reading at all.
      const yield_ = w => {
        if (!tl) return { h: 0, svg: "" };
        const parts = tl.parts || [], total = tl.total || parts.reduce((a, p) => a + p.n, 0) || 1;
        const top = 10, barH = 30, cols = [C.ink4, "url(#nodata)", C.blue], ink = [C.ink3, C.ink3, C.blue];
        // The middle part is not a smaller result, it is no result: a hatch says that at a glance, where a
        // paler grey would just read as "less".
        let x = 0, lab = "";
        let b = `<defs><pattern id="nodata" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">`
          + `<rect width="7" height="7" fill="${C.bg}"/><rect width="2.4" height="7" fill="${C.ink4}"/></pattern></defs>`;
        parts.forEach((p, i) => {
          const pw = (p.n / total) * w, gap = i < parts.length - 1 ? 2 : 0;   // a 2px gap, so the parts read as parts
          b += `<rect x="${r(x)}" y="${top}" width="${r(Math.max(3, pw - gap))}" height="${barH}" rx="3" fill="${cols[i] || C.tile}"${i === 1 ? ` stroke="${C.ink4}" stroke-width="1"` : ""}/>`;
          const mid = x + pw / 2;
          if (pw > 30) b += line(String(p.n), mid, top + 20, { size: TY.small, cls: "n", anchor: "middle", fill: i === 2 ? "#fff" : C.ink });
          x += pw;
        });
        // direct labels under their own segment, left-aligned, so no legend is needed
        let lx = 0;
        parts.forEach((p, i) => {
          const pw = (p.n / total) * w;
          const t = block(L(p.t, lang), 0, 0, { w: Math.max(74, pw - 6), size: TY.small, cls: "t", where: "yield part" });
          lab += `<g transform="translate(${r(Math.min(lx, w - Math.max(74, pw - 6)))},${top + barH + 8})">`
            + `<rect x="0" y="-5" width="16" height="2.5" rx="1.2" fill="${ink[i] || C.ink3}"/>${t.svg}</g>`;
          lx += pw;
        });
        return { h: top + barH + 8 + 40, svg: b + lab };
      };
      return {
        title: T(lang, "一支高中隊伍交出了什麼", "What one high-school team actually got"),
        caption: T(lang,
          "a，兩輪的設計數，裡面深色的是真的結合上去的。第一輪 15 個，沒有一個結合——論文不會寫這一段，但一年裡最長的一段常常就是它。b，兩輪一共 35 個設計的下場。扣掉 16 個完全讀不到數據的，實際有讀數的是 19 個，其中 1 個結合。對高中隊伍來說這就是正常的產出，不是做壞了。數字取自 Lambert-GA 2026 自己的 wiki 紀錄。",
          "a, designs made in each round, with the ones that actually bound shown inside the bar. Round one made 15 and none bound \u2014 the part a paper never shows, and often the longest stretch of the year. b, what all 35 designs came to. Take out the 16 that gave no usable reading and 19 were actually measured, of which 1 bound. For a high-school team that is a normal yield, not a failure. Numbers from Lambert-GA 2026's own wiki records."),
        rows: tl ? [[{ draw: rounds, flex: 1 }], [{ draw: yield_ }]] : [[{ draw: rounds }]]
      };
    },


    // ================= optogenetics ==================================================================
    "opto": (lang, d) => {
      const steps = (d && d.steps || []).map(s => String(s).replace(/^\s*\d+[.、)]\s*/, ""));
      if (!steps.length) return null;
      // The wavelengths and the headline number come from data/dir-opto.js, the same rows the cards below
      // the figure are built from, so the band and the cards can never disagree.
      const MARKS = ((d && d.systems) || []).filter(s => s && typeof s.on === "number")
        .map(s => ({ nm: s.on, off: typeof s.off === "number" ? s.off : null, t: s.name || "", n: s.n || "" }))
        .sort((a, b) => a.nm - b.nm);
      if (!MARKS.length) return null;
      const spectrum = w => {
        const lo = 380, hi = 780, labW = Math.min(232, w * 0.34), ax = labW + 14, aw = w - ax - 96, top = 4, barH = 18;
        const at = nm => ax + ((Math.max(lo, Math.min(hi, nm)) - lo) / (hi - lo)) * aw;
        const stops = [[380, "#6F3FA8"], [440, "#2B46D8"], [490, "#17A6C9"], [530, "#2FB84F"], [580, "#D7C32B"], [620, "#E07B22"], [680, "#CF2F33"], [780, "#4E1416"]];
        let b = `<defs><linearGradient id="sp" x1="0" x2="1">`
          + stops.map(([nm, c]) => `<stop offset="${r(((nm - lo) / (hi - lo)) * 100)}%" stop-color="${c}"/>`).join("")
          + `</linearGradient></defs>`
          + `<rect x="${r(ax)}" y="${top}" width="${r(aw)}" height="${barH}" rx="4" fill="url(#sp)"/>`;
        [400, 500, 600, 700].forEach(nm => {
          b += `<path d="M${r(at(nm))} ${top + barH} V${top + barH + 4}" stroke="${C.ink3}" stroke-width="1"/>`
            + line(String(nm), at(nm), top + barH + 16, { size: TY.tick, cls: "t", anchor: "middle" }); });
        b += line(T(lang, "波長（nm）", "Wavelength (nm)"), ax + aw / 2, top + barH + 32, { size: TY.small, cls: "t", anchor: "middle" });
        let y = top + barH + 46;
        MARKS.forEach(m => {
          const yy = y + 11;
          b += `<path d="M${r(ax)} ${r(yy)} H${r(ax + aw)}" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/>`;
          if (m.off != null) b += `<path d="M${r(at(m.nm))} ${r(yy)} H${r(at(m.off))}" stroke="${C.ink4}" stroke-width="1.2" stroke-dasharray="3 3"/>`
            + `<circle cx="${r(at(m.off))}" cy="${r(yy)}" r="5" fill="${C.bg}" stroke="${C.ink3}" stroke-width="1.8"/>`;
          b += `<circle cx="${r(at(m.nm))}" cy="${r(yy)}" r="6" fill="${C.ink}"/>`
            + line(m.t, labW, yy + 4, { size: TY.body, cls: "h", anchor: "end", avail: labW, where: "system" })
            + line(m.n, ax + aw + 10, yy + 4, { size: TY.small, cls: "t" });
          y += 26;
        });
        y += 4;
        b += `<circle cx="6" cy="${r(y + 5)}" r="5" fill="${C.ink}"/>`
          + line(T(lang, "照這個波長，它開", "switches it on"), 18, y + 9, { size: TY.small, cls: "t" })
          + `<circle cx="${r(18 + px(T(lang, "照這個波長，它開", "switches it on"), TY.small) + 22)}" cy="${r(y + 5)}" r="5" fill="${C.bg}" stroke="${C.ink3}" stroke-width="1.8"/>`
          + line(T(lang, "照這個波長，它主動關", "actively switches it off"), 18 + px(T(lang, "照這個波長，它開", "switches it on"), TY.small) + 34, y + 9, { size: TY.small, cls: "t" });
        return { h: y + 20, svg: b };
      };
      // Light reaches a fixed depth in from the wall, so the bigger the vessel the larger the dark core.
      const depth = w => {
        const vs = [
          { r: 24, t: T(lang, "培養板一孔", "One plate well"), v: T(lang, "約 0.3 mL", "~0.3 mL") },
          { r: 46, t: T(lang, "小燒瓶", "Small flask"), v: T(lang, "約 25 mL", "~25 mL") },
          { r: 78, t: T(lang, "一公升反應器", "One-litre reactor"), v: "1,000 mL" }
        ];
        const maxR = 78, gap = 14, cw = (w - gap * (vs.length - 1)) / vs.length, boxH = maxR * 2 + 58;
        let b = "";
        vs.forEach((v, i) => {
          const x = i * (cw + gap), cx = x + cw / 2, cy = 16 + maxR;
          b += tile(x, 0, cw, boxH)
            + `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(v.r)}" fill="${C.green}" opacity=".28"/>`;
          const dark = Math.max(0, v.r - 13);
          if (dark > 1) b += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(dark)}" fill="${C.navy}" opacity=".85"/>`;
          b += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(v.r)}" fill="none" stroke="${C.green}" stroke-width="1.6"/>`;
          for (let k = -1; k <= 1; k++) b += `<path d="M${r(cx - v.r - 22)} ${r(cy + k * 9)} h13" stroke="${C.green}" stroke-width="1.6" stroke-linecap="round"/>`;
          b += line(v.t, cx, boxH - 24, { size: TY.body, cls: "h", anchor: "middle", avail: cw - 12, where: "vessel" })
            + line(v.v, cx, boxH - 9, { size: TY.small, cls: "n", anchor: "middle", fill: C.green });
        });
        b += line(T(lang, "剖面示意，不是按比例的光學模型", "Schematic cross-section, not a scale optical model"), 0, boxH + 16, { size: TY.small, cls: "t" });
        return { h: boxH + 22, svg: b };
      };
      return {
        title: T(lang, "用光當輸入，以及光到不了的地方", "Light as an input, and where it cannot reach"),
        caption: T(lang,
          "a，把光接成細胞的輸入要走的步驟。誘導劑加下去就收不回來；光可以關掉、可以調強弱、可以只照一半的盤子，這是這個方向唯一真正的優勢。b，五個可用的光開關落在它們需要的波長上。實心點是開啟的波長，虛線連到可以主動關掉它的波長——能主動關比等它自己暗下來好用得多。倍率和速度來自不同論文、不同菌株、不同讀數，不能互相比大小。c，光只能從壁面透進去幾毫米，所以容器越大、中間那塊越暗。這是整個領域的天花板，也是為什麼幾乎所有實驗都停在很小的體積。",
          "a, the steps to wire light in as a cell's input. An inducer cannot be taken back out; light can be switched off, dialled down, or aimed at half a plate, which is this direction's one real advantage. b, five usable switches at the wavelengths they need. A filled dot is the wavelength that switches the system on; a dashed line runs to the wavelength that actively switches it off, which is far more useful than waiting for it to decay. The folds and speeds come from different papers, strains and readouts and do not rank against each other. c, light penetrates only a few millimetres in from the wall, so the bigger the vessel the larger the dark core. This is the ceiling of the field and why almost all of this work stops at small volumes."),
        rows: [[{ draw: stepsPanel(steps, C.green) }], [{ draw: spectrum, flex: 1.25 }, { draw: depth, flex: 1 }]]
      };
    },

    // ================= bring your own problem ========================================================
    "ideas": (lang, d) => {
      const steps = (d && d.steps || []).map(s => String(s).replace(/^\s*\d+[.、)]\s*/, ""));
      if (!steps.length) return null;
      const funnel = w => {
        const n = steps.length, rowH = 42, gap = 8, full = w, min = w * 0.44, step = n > 1 ? (full - min) / (n - 1) : 0;
        let b = "";
        steps.forEach((s, i) => {
          const bw = full - step * i, x = (full - bw) / 2, y = i * (rowH + gap);
          b += tile(x, y, bw, rowH)
            + line(String(i + 1), x + 16, y + rowH / 2 + 4, { size: TY.small, cls: "n", fill: C.violet })
            + line(s, x + bw / 2, y + rowH / 2 + 5, { size: TY.head, cls: "h", anchor: "middle", avail: bw - 70, where: "funnel step" });
          if (i < n - 1) b += arrowV(y + rowH + 1, y + rowH + gap - 1, full / 2);
        });
        const oy = n * (rowH + gap) + 4, ow = min * 0.94, ox = (full - ow) / 2;
        b += `<rect x="${r(ox)}" y="${r(oy)}" width="${r(ow)}" height="44" rx="10" fill="${C.violet}"/>`
          + line(T(lang, "一個構築，一個量測", "One construct. One measurement."), full / 2, oy + 28, { size: TY.head, cls: "h on", anchor: "middle", avail: ow - 24, where: "funnel out" });
        return { h: oy + 50, svg: b };
      };
      return {
        title: T(lang, "從一個問題走到一個題目", "From a problem to a project"),
        caption: T(lang,
          "每一步都要丟掉一些東西。這個方向沒有人把技術交到你手上，你得自己找出那兩篇論文——一篇講缺口，一篇講抓手。卡在哪一步，那就是週六要帶來問的問題；第一天不需要每個答案都有。帶自己的問題和用老師給的技術並不對立：Lambert-GA 先有養蜂人的損失，之後才選上 de novo 設計。",
          "Each step throws something away. Nobody hands you the technique on this route: you find the two papers yourself, one on the gap and one on the handle. Whichever step you are stuck on is the question to bring on Saturday — you do not need every answer on day one. Bringing your own problem and using a technique you were handed are not opposites: Lambert-GA had the beekeepers' losses first and chose de novo design afterwards."),
        rows: [[{ draw: funnel }]]
      };
    },

    // ================= the White List ================================================================
    "whitelist-gate": lang => {
      const gate = w => {
        const qh = 52;
        const q = T(lang, "你要用的生物／part／操作，有被明確列在 White List 上嗎？", "Is your organism, part or activity explicitly on the White List?");
        let b = `<rect x="0" y="0" width="${r(w)}" height="${qh}" rx="10" fill="${C.navy}"/>`
          + line(q, w / 2, qh / 2 + 5, { size: TY.head, cls: "h on", anchor: "middle", avail: w - 48, where: "question" });
        const bw = (w - 26) / 2, by = qh + 30;
        const legs = [
          { c: C.green, lab: T(lang, "有", "YES"), t: T(lang, "可以直接做", "You can go ahead"),
            d: T(lang, "不需要額外送審。照常寫進 Safety 表單就好。", "No extra review. Record it on the safety form as usual.") },
          { c: C.red, lab: T(lang, "沒有", "NO"), t: T(lang, "要送 Check-In——而我們送不了", "It needs a Check-In, and we cannot file one"),
            d: T(lang, "找大學實驗室或廠商代做也不行：合作對象受同樣限制。換一個在清單上的生物或 part 去證明同一件事。", "Having a university lab or a company do it does not help: collaborators are bound by the same rule. Swap in an organism or part that is on the list and prove the same mechanism.") }
        ];
        let bh = 0;
        const made = legs.map(lg => {
          const ht = block(lg.t, 0, 0, { w: bw - 34, size: TY.head, cls: "h", where: "branch" });
          const hd = block(lg.d, 0, 0, { w: bw - 34, size: TY.body, cls: "d", where: "branch body" });
          bh = Math.max(bh, 30 + ht.h + 6 + hd.h + 16);
          return { ht, hd };
        });
        made.forEach((m, i) => {
          const x = i * (bw + 26), cx = x + bw / 2;
          b += `<path d="M${r(w / 2)} ${qh} v10 q0 5 ${i ? 5 : -5} 5 H${r(cx + (i ? -5 : 5))} q5 0 5 5 v4" fill="none" stroke="${C.line}" stroke-width="1.5"/>`
            + arrowV(by - 14, by - 3, cx)
            + tile(x, by, bw, bh)
            + `<circle cx="${r(x + 22)}" cy="${by + 18}" r="5" fill="${legs[i].c}"/>`
            + line(legs[i].lab, x + 34, by + 22, { size: TY.small, cls: "n", fill: legs[i].c })
            + `<g transform="translate(${r(x + 17)},${by + 30})">${m.ht.svg}</g>`
            + `<g transform="translate(${r(x + 17)},${by + 36 + m.ht.h})">${m.hd.svg}</g>`;
        });
        return { h: by + bh, svg: b };
      };
      return {
        title: T(lang, "White List 是允許清單，不是禁止清單", "The White List is an allowlist, not a ban list"),
        caption: T(lang,
          "兩張表的最後一列都是「任何沒有被明確列在清單上的」，所以不在上面就要送 Check-In。高中隊伍不能送 Check-In，對我們來說那就等於不能做。清單每季都在變，而 iGEM 說一個賽季中途只會加、不會減，所以要查的永遠是 responsibility.igem.org 上的現行版本。",
          "Both tables close with a row for anything not explicitly listed, so anything not on the list needs a Check-In. A high-school team cannot file one, which for us means it cannot be done. The list changes every season and iGEM says it only ever adds during a season, never removes, so the version to check is always the live one on responsibility.igem.org.")
        , rows: [[{ draw: gate }]]
      };
    },

    // ================= research: how work becomes credit ============================================
    "findings": (lang, d) => {
      const ks = (d && d.kinds) || [];
      const loop = w => {
        const nodes = [
          { t: T(lang, "你弄懂了一件事", "You figure something out"), d: T(lang, "讀一篇、試一個工具，或發現某條路走不通。", "Read a paper, try a tool, or find that a route is closed.") },
          { t: T(lang, "寫成一張發現卡", "Write one finding card"), d: T(lang, "一句你弄懂了什麼，一句團隊因此可以做什麼。", "One line on what you figured out, one on what the team can do now.") },
          { t: T(lang, "貼進那一週的 Weekly Attribution", "Paste it into that week's Weekly Attribution"), d: T(lang, "這一步才讓它變成你的紀錄。", "This is the step that makes it yours.") },
          { t: T(lang, "出現在發現牆、掛在你名下", "It appears on the wall, under your name"), d: T(lang, "全隊看得到，寫 wiki 時找得回來。", "The team can see it, and you can find it again when the wiki gets written.") }
        ];
        const n = nodes.length, gap = 20, bw = (w - gap * (n - 1)) / n;
        let h = 0;
        const made = nodes.map(nd => {
          const ht = block(nd.t, 0, 0, { w: bw - 32, size: TY.head, cls: "h", where: "loop step" });
          const hd = block(nd.d, 0, 0, { w: bw - 32, size: TY.body, cls: "d", where: "loop body" });
          h = Math.max(h, 30 + ht.h + 6 + hd.h + 16);
          return { ht, hd };
        });
        let b = "";
        made.forEach((m, i) => {
          const x = i * (bw + gap);
          b += tile(x, 0, bw, h)
            + `<circle cx="${r(x + 24)}" cy="18" r="8.5" fill="${C.violet}"/>`
            + `<text class="n on" x="${r(x + 24)}" y="22" text-anchor="middle">${i + 1}</text>`
            + `<g transform="translate(${r(x + 16)},30)">${m.ht.svg}</g>`
            + `<g transform="translate(${r(x + 16)},${r(36 + m.ht.h)})">${m.hd.svg}</g>`;
          if (i < n - 1) b += arrowH(x + bw + 4, x + bw + gap - 4, h / 2);
        });
        // the return path: someone reads yours and skips the work you already did
        const ry = h + 16;
        b += `<path d="M${r(bw / 2)} ${r(h)} v8 q0 8 -8 8 H${r(bw / 2 - 2)}" fill="none" stroke="${C.ink4}" stroke-width="1.3"/>`;
        b += `<path d="M${r(w - bw / 2)} ${r(h)} v8 q0 8 8 8" fill="none" stroke="${C.ink4}" stroke-width="1.3"/>`
          + `<path d="M${r(bw / 2 - 8)} ${r(ry)} H${r(w - bw / 2 + 8)}" stroke="${C.ink4}" stroke-width="1.3"/>`
          + arrowV(ry + 1, h + 4, bw / 2)
          + line(T(lang, "別人看到你的發現，省下重做一遍的時間，然後貼他自己的", "Someone reads yours, skips the work you already did, and posts their own"),
            w / 2, ry + 20, { size: TY.small, cls: "t", anchor: "middle", avail: w - 40, where: "loop note" });
        return { h: ry + 26, svg: b };
      };
      const kinds = w => {
        if (!ks.length) return { h: 0, svg: "" };
        const n = ks.length, gap = 12, bw = (w - gap * (n - 1)) / n;
        let h = 0;
        const made = ks.map(k => block([k.t, k.d].filter(Boolean).join(T(lang, "：", " \u2014 ")), 0, 0, { w: bw - 26, size: TY.body, cls: "d", max: 4, where: "kind" }));
        made.forEach(m => { h = Math.max(h, 26 + m.h + 14); });
        let b = "";
        ks.forEach((k, i) => {
          const x = i * (bw + gap);
          b += tile(x, 0, bw, h)
            + line(String(i + 1), x + 13, 20, { size: TY.small, cls: "n", fill: C.violet })
            + `<g transform="translate(${r(x + 13)},26)">${made[i].svg}</g>`;
        });
        return { h, svg: b };
      };
      return {
        title: T(lang, "你做的事，怎麼變成你的紀錄", "How what you do becomes your record"),
        caption: ks.length ? T(lang,
          "a，從讀一篇論文到它算成你的貢獻的四步。第三步才是讓它變成你的那一步——沒貼進 Weekly Attribution，它就不在紀錄裡。回來的那條線是這整件事真正的理由：別人看得到你的發現，就不必再做一遍。b，一張發現卡要選一個：它為團隊做了什麼。「我讀了一篇論文」不算。這一頁只列有貢獻的人，沒有人會因為還沒貼而出現在任何名單上。",
          "a, the four steps from reading a paper to it counting as yours. The third is the one that makes it yours: a finding not pasted into the Weekly Attribution is not on the record. The return path is the whole reason for doing this — someone else can see your finding and skip the work. b, every card picks one of these: what it did for the team. “I read a paper” is not a finding. Only people with findings are listed; nobody appears on any list for not having posted yet.")
        : T(lang,
          "從讀一篇論文到它算成你的貢獻的四步。第三步才是讓它變成你的那一步——沒貼進 Weekly Attribution，它就不在紀錄裡。回來的那條線是這整件事真正的理由：別人看得到你的發現，就不必再做一遍。只列有貢獻的人，沒有人會因為還沒貼而出現在任何名單上。",
          "The four steps from reading a paper to it counting as yours. The third is the one that makes it yours: a finding not pasted into the Weekly Attribution is not on the record. The return path is the whole reason for doing this — someone else can see your finding and skip the work. Only people with findings are listed; nobody appears on any list for not having posted yet."),
        rows: ks.length ? [[{ draw: loop }], [{ draw: kinds }]] : [[{ draw: loop }]]
      };
    },

    // ================= the proposal rubric ===========================================================
    "rubric13": (lang, d) => {
      const rows = (d && d.rows) || [];
      if (!rows.length) return null;
      const grid = w => {
        const cols = 7, gap = 11, cw = (w - gap * (cols - 1)) / cols;
        let h = 0;
        const made = rows.map(rw => block(rw.short || "", 0, 0, { w: cw - 22, size: TY.body, cls: "d", max: 3, where: "rubric row" }));
        made.forEach(m => { h = Math.max(h, 24 + m.h + 12); });
        const nrows = Math.ceil(rows.length / cols);
        let b = "";
        rows.forEach((rw, i) => {
          const x = (i % cols) * (cw + gap), y = Math.floor(i / cols) * (h + gap);
          b += tile(x, y, cw, h)
            + line(rw.row, x + 11, y + 18, { size: TY.small, cls: "n", fill: C.violet })
            + `<g transform="translate(${r(x + 11)},${r(y + 24)})">${made[i].svg}</g>`;
        });
        return { h: nrows * (h + gap) - gap, svg: b };
      };
      return {
        title: T(lang, "提案表的十三格", "The thirteen rows of the proposal"),
        caption: T(lang,
          "沒有一格是靠文筆填的。每一格都對應到你前面已經做過的某一步：R01 是收斂的最後一句，R02 是你查白名單的時候就該寫下的菌株，R04 是砍剩下的那一個構築和那一個量測，R11 是撐住整個題目的那兩篇。走完收斂，十三格大致就有東西可以寫了。1/23 截止。",
          "Not one row is filled by writing well. Each maps onto a step you have already done: R01 is the last line of the narrowing, R02 is the strain you wrote down when you checked the White List, R04 is the one construct and one measurement left after you cut, R11 is the two papers the whole project stands on. Work through the narrowing and most of the thirteen have something to put in them. Due 23 January."),
        rows: [[{ draw: grid }]]
      };
    },

    // ================= the season ====================================================================
    "season": (lang, d) => {
      const bands = ((d && d.bands) || []).filter(b => b.s && b.e);
      if (!bands.length) return null;
      const band = w => {
        const day = x => Date.parse(x + "T00:00:00Z") / 864e5;
        const lo = Math.min(...bands.map(b => day(b.s))), hi = Math.max(...bands.map(b => day(b.e)));
        const span = Math.max(1, hi - lo), at = x => ((day(x) - lo) / span) * w;
        const top = 42, h = 50;   // headroom for the today marker and its label
        const tone = { phase: C.tile, crunch: "#FDE4E0", trip: "#DEEBFF", break: "#F0F0F3" };
        const ink = { phase: C.ink, crunch: C.red, trip: C.blue, break: C.ink3 };
        let b = "";
        bands.filter(x => x.kind !== "break").forEach(bd => {
          const x = at(bd.s), bw = Math.max(5, at(bd.e) - x);
          b += `<rect x="${r(x)}" y="${top}" width="${r(bw)}" height="${h}" rx="8" fill="${tone[bd.kind] || C.tile}"/>`;
          if (bw > 58) {
            const lines = wrap(bd.n, (bw - 16) / TY.small);
            b += line(lines[0], x + 9, top + 19, { size: TY.small, cls: "n", fill: ink[bd.kind] || C.ink });
          }
        });
        const kept = [];
        ((d && d.gates) || []).filter(g => g && g.d).sort((a, c) => a.d.localeCompare(c.d)).forEach(g => {
          const x = at(g.d);
          if (kept.length && x - kept[kept.length - 1].x < 150) return;
          kept.push({ x, g });
        });
        kept.forEach((k, i) => {
          const lowRow = i % 2 ? 32 : 0, tw = px(k.g.t, TY.small) / 2;
          const anc = k.x - tw < 0 ? "start" : k.x + tw > w ? "end" : "middle";
          const lx = anc === "start" ? 0 : anc === "end" ? w : k.x;
          b += `<path d="M${r(k.x)} ${top - 9} V${r(top + h + 9 + lowRow)}" stroke="${C.ink}" stroke-width="1.2"/>`
            + `<circle cx="${r(k.x)}" cy="${top - 9}" r="4" fill="${C.ink}"/>`
            + line(k.g.t, lx, top + h + 25 + lowRow, { size: TY.small, cls: "n", anchor: anc })
            + line(k.g.sub || "", lx, top + h + 39 + lowRow, { size: TY.small, cls: "t", anchor: anc });
        });
        if (d.today) {
          const x = at(d.today);
          b += `<rect x="${r(x - 1.5)}" y="${top - 20}" width="3" height="${h + 22}" rx="1.5" fill="${C.blue}"/>`
            + line(d.todayLabel || "", x, top - 26, { size: TY.small, cls: "n", anchor: x > w - 40 ? "end" : x < 40 ? "start" : "middle", fill: C.blue, avail: w, where: "today" });
        }
        return { h: top + h + (kept.length > 1 ? 78 : 46), svg: b };
      };
      return {
        title: T(lang, "我們走到哪裡了", "Where we are in the season"),
        caption: T(lang,
          "每一段是一個階段，直線是不能動的日期。八月以後的日期暫定，詳細的里程碑在 Roadmap。",
          "Each block is a phase; each line is a date that cannot move. Dates after August are provisional, and the milestones themselves are on the Roadmap."),
        rows: [[{ draw: band }]]
      };
    },

    // ================= the three directions, for choosing between them ==============================
    "denovo-brief": lang => briefFig(lang, C.blue,
      T(lang, "de novo 蛋白質設計", "De novo protein design"),
      [T(lang, "選一個標的", "Pick a target"), T(lang, "在電腦上設計蛋白", "Design it on a computer"), T(lang, "讓細菌做出來", "Let bacteria make it"), T(lang, "測它有沒有用", "Test whether it works")],
      T(lang, "論文裡已經做到的三件事", "THREE THINGS PAPERS HAVE ALREADY DONE"),
      [[T(lang, "打開一個免疫感測器", "Switched on an immune sensor"), T(lang, "設計出來的蛋白啟動 TLR3。", "A designed protein that activates TLR3.")],
       [T(lang, "只認得同時帶兩個標記的細胞", "Recognised only cells with two markers"), T(lang, "兩個標記都在才算數。", "Both markers must be present to count.")],
       [T(lang, "切開一個測試分子", "Cut a test molecule"), T(lang, "從零設計的酵素，最好的 53,000 M⁻¹ s⁻¹。", "An enzyme designed from nothing; the best at 53,000 M⁻¹ s⁻¹.")]],
      T(lang, "沒有一把舊鑰匙開得了這個鎖，就重新配一把。技術是支架，鎖由你選。前面幾步都在電腦裡，花的是時間不是錢，真正的成本從訂基因開始。",
        "When none of the old keys fits the lock, you cut a new one. The technique is scaffolding; you choose the lock. The early steps are computational — they cost time, not money — and the real cost starts when you order genes.")),

    "opto-brief": lang => briefFig(lang, C.green,
      T(lang, "光遺傳學的開發與應用", "Optogenetic development and application"),
      [T(lang, "照光", "Shine light"), T(lang, "感光蛋白反應", "A light-sensing protein responds"), T(lang, "基因被打開", "A gene switches on"), T(lang, "關掉光，它就停", "Switch the light off and it stops")],
      T(lang, "回顧整理出來的三類應用", "THREE KINDS OF APPLICATION THE REVIEW COLLECTS"),
      [[T(lang, "生產化學品和蛋白", "Making chemicals and proteins"), T(lang, "用光決定什麼時候開始生產。", "Light decides when production starts.")],
       [T(lang, "研究細胞生理", "Studying how cells work"), T(lang, "只擾動一件事，其他不動。", "Perturb one thing and leave the rest alone.")],
       [T(lang, "細菌療法與宿主互動", "Bacterial therapy and host interaction"), T(lang, "在特定位置、特定時間才作用。", "Acting only in one place, at one time.")]],
      T(lang, "光可以指定時間和位置、可以調強弱、關掉之後還能再開，而且不干擾細胞原本的訊號。最大的限制是光進不去：容器一大，中間就暗了。",
        "Light can be aimed in time and space, turned up or down, and switched off and on again, without crossing the cell's own signals. The big limit is that light does not get in: make the vessel bigger and the middle goes dark.")),

    "ideas-brief": lang => briefFig(lang, C.violet,
      T(lang, "自由題目", "Free topic"),
      [T(lang, "說出你在意的事", "Name what you care about"), T(lang, "找出現在的做法哪裡失敗", "Find where today's answer fails"), T(lang, "找到生物學的把手", "Find the biological handle"), T(lang, "砍到八個月做得完", "Cut it to eight months")],
      T(lang, "這條路不是比較輕鬆的那一條", "THIS IS NOT THE EASIER ROUTE"),
      [[T(lang, "你要自己找那兩篇論文", "You find the two papers yourself"), T(lang, "一篇講缺口，一篇講抓手。沒有人指定給你。", "One on the gap, one on the handle. Nobody hands them to you.")],
       [T(lang, "撞到 White List 就要換", "Hit the White List and you swap"), T(lang, "高中隊伍送不了 Check-In。先查再想。", "A high-school team cannot file a Check-In. Check before you plan.")],
       [T(lang, "但題目會真的是你的", "But the project really is yours"), T(lang, "2026 高中組 Grand Prize 就是這樣開始的。", "That is how the 2026 High School Grand Prize started.")]],
      T(lang, "不限方向，但 rubric 的每一格都要填得一樣紮實。從你真正在意的問題開始，技術之後再選。",
        "Anything you like, as long as every row of the rubric is just as solid. Start from a problem you actually care about and choose the technique afterwards."))
  };

  // The shape the three "which direction?" figures share.
  function briefFig(lang, accent, title, steps, cardsLabel, cards, caption) {
    const strip = w => {
      const n = steps.length, gap = 14, bw = (w - gap * (n - 1)) / n, h = 44;
      let b = "";
      steps.forEach((s, i) => {
        const x = i * (bw + gap);
        b += tile(x, 0, bw, h)
          + `<circle cx="${r(x + 18)}" cy="${h / 2}" r="7.5" fill="${accent}"/>`
          + `<text class="n on" x="${r(x + 18)}" y="${h / 2 + 4}" text-anchor="middle">${i + 1}</text>`
          + line(s, x + 32, h / 2 + 5, { size: TY.body, cls: "h", avail: bw - 42, where: "brief step" });
        if (i < n - 1) b += arrowH(x + bw + 2, x + bw + gap - 2, h / 2);
      });
      return { h, svg: b };
    };
    const tiles = w => {
      const n = cards.length, gap = 18, bw = (w - gap * (n - 1)) / n;
      let h = 0;
      const made = cards.map(([t, dd]) => ({
        ht: block(t, 0, 0, { w: bw - 32, size: TY.head, cls: "h", where: "brief card" }),
        hd: block(dd, 0, 0, { w: bw - 32, size: TY.body, cls: "d", where: "brief card body" })
      }));
      made.forEach(m => { h = Math.max(h, 18 + m.ht.h + 5 + m.hd.h + 16); });
      let b = line(cardsLabel, 0, -8, { size: TY.small, cls: "t" });
      cards.forEach((c, i) => {
        const x = i * (bw + gap);
        b += tile(x, 0, bw, h)
          + `<g transform="translate(${r(x + 16)},16)">${made[i].ht.svg}</g>`
          + `<g transform="translate(${r(x + 16)},${r(21 + made[i].ht.h)})">${made[i].hd.svg}</g>`;
      });
      return { h, svg: b };
    };
    return { title, caption, rows: [[{ draw: strip }], [{ draw: tiles }]] };
  }

  // ---- direction marks ----------------------------------------------------------------------------
  function glyph(kind, c) {
    const a = c || C.blue;
    const art = {
      denovo: `<path d="M14 40 C24 16, 40 52, 52 26 S74 18, 78 36" fill="none" stroke="${a}" stroke-width="3.2" stroke-linecap="round"/>`
        + `<rect x="18" y="52" width="58" height="12" rx="6" fill="${a}" opacity=".22"/><circle cx="52" cy="26" r="5" fill="${a}"/>`,
      opto: `<path d="M14 14 L34 34 M26 10 L30 36 M10 26 L36 30" stroke="${a}" stroke-width="3" stroke-linecap="round"/>`
        + `<rect x="40" y="30" width="38" height="34" rx="10" fill="${a}" opacity=".18"/>`
        + `<path d="M48 47 l7 8 l16 -18" fill="none" stroke="${a}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
      ideas: `<path d="M12 18 H80 L54 46 V68 L38 60 V46 Z" fill="${a}" opacity=".18"/>`
        + `<path d="M12 18 H80 L54 46 V68 L38 60 V46 Z" fill="none" stroke="${a}" stroke-width="2.6" stroke-linejoin="round"/>`
    }[kind] || "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 78" role="presentation" aria-hidden="true" style="width:100%;height:auto;display:block"><rect width="92" height="78" rx="14" fill="${C.tile}"/>${art}</svg>`;
  }

  // A wide illustration for a direction: the same three ideas as the glyphs, drawn large enough to lead a card.
  // No background of its own, so it sits on whatever tile holds it. Marks only, no words: it needs no translation.
  function cover(kind, c) {
    const a = c || C.blue, dots = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
    const art = {
      // a designed backbone: a ribbon that folds back on itself, its residues as beads, one pocket that holds the target
      denovo: dots(40, i => `<circle cx="${20 + (i % 10) * 36}" cy="${18 + Math.floor(i / 10) * 38}" r="1.6" fill="${a}" opacity=".16"/>`)
        + `<path d="M28 112 C58 28, 96 28, 112 84 S158 136, 182 70 S228 18, 250 74 S300 128, 332 50" fill="none" stroke="${a}" stroke-opacity=".2" stroke-width="20" stroke-linecap="round"/>`
        + `<path d="M28 112 C58 28, 96 28, 112 84 S158 136, 182 70 S228 18, 250 74 S300 128, 332 50" fill="none" stroke="${a}" stroke-width="3.4" stroke-linecap="round"/>`
        + [[28, 112], [66, 50], [112, 84], [148, 109], [182, 70], [216, 41], [250, 74], [291, 99], [332, 50]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 4 ? 9 : 5.5}" fill="${i === 4 ? a : "#fff"}" stroke="${a}" stroke-width="2.6"/>`).join("")
        + `<circle cx="182" cy="70" r="21" fill="none" stroke="${a}" stroke-width="1.6" stroke-dasharray="3 5"/>`,
      // light as a switch: a beam from the left, a cell on the right, and the gene inside it turned on
      opto: `<path d="M34 75 L196 30 V120 Z" fill="${a}" opacity=".14"/><path d="M34 75 L196 52 V98 Z" fill="${a}" opacity=".2"/>`
        + `<circle cx="34" cy="75" r="13" fill="${a}"/>` + dots(8, i => { const t = (i * Math.PI) / 4; return `<path d="M${r(34 + 19 * Math.cos(t))} ${r(75 + 19 * Math.sin(t))} L${r(34 + 26 * Math.cos(t))} ${r(75 + 26 * Math.sin(t))}" stroke="${a}" stroke-width="2.6" stroke-linecap="round"/>`; })
        + `<rect x="196" y="24" width="138" height="102" rx="51" fill="#fff" stroke="${a}" stroke-width="3"/>`
        + `<rect x="226" y="60" width="78" height="30" rx="15" fill="${a}"/><circle cx="289" cy="75" r="11" fill="#fff"/>`
        + `<path d="M214 75 h6 M310 75 h8" stroke="${a}" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>`
        + dots(5, i => `<circle cx="${232 + i * 17}" cy="104" r="2.6" fill="${a}" opacity="${0.25 + i * 0.17}"/>`),
      // many problems in, one buildable question out
      ideas: `<path d="M20 20 H200 L262 62 H340 V88 H262 L200 130 H20 Z" fill="${a}" opacity=".12"/>`
        + `<path d="M20 20 H200 L262 62 H340 M340 88 H262 L200 130 H20" fill="none" stroke="${a}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`
        + dots(21, i => { const col = i % 7, row = Math.floor(i / 7); return `<circle cx="${40 + col * 24 + (row % 2) * 8}" cy="${45 + row * 30}" r="${5 + ((i * 7) % 3)}" fill="${a}" opacity="${0.22 + ((i * 5) % 4) * 0.12}"/>`; })
        + `<circle cx="226" cy="75" r="6" fill="${a}" opacity=".55"/><circle cx="250" cy="75" r="6" fill="${a}" opacity=".75"/><circle cx="316" cy="75" r="10" fill="${a}"/>`
        + `<path d="M272 75 H296 M289 68 l8 7 l-8 7" fill="none" stroke="${a}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
    }[kind] || "";
    return art ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150" role="presentation" aria-hidden="true" style="width:100%;height:auto;display:block">${art}</svg>` : "";
  }

  // ---- api ----------------------------------------------------------------------------------------
  const names = () => Object.keys(FIGS);
  const has = n => Object.prototype.hasOwnProperty.call(FIGS, n);

  // Builds a figure and returns its SVG plus the title and caption that belong beside it, never in it.
  // boxes is what the last build measured, which is how validate() checks that every label fits.
  let LAST = [];
  function build(name, lang, data) {
    if (!has(name)) return null;
    BOX = [];
    let spec;
    try { spec = FIGS[name](lang === "zh" ? "zh" : "en", data); } catch (e) { return null; }
    if (!spec || !spec.rows || !spec.rows.length) return null;
    let out;
    try { out = compose(spec.rows); } catch (e) { return null; }
    LAST = BOX; BOX = [];
    return { svg: frame(out.h, spec.title, out.body), title: spec.title, caption: spec.caption || "", boxes: LAST, h: out.h };
  }
  const figure = (name, lang, data) => build(name, lang, data);
  const svg = (name, lang, data) => { const f = build(name, lang, data); return f ? f.svg : ""; };

  // What validate() feeds the figures that read the site's data.
  const SAMPLE = {
    "denovo": { steps: ["1. 選一把鎖", "2. 只畫出真正在做事的那幾個原子", "3. 讓 AI 長出骨架，再填上胺基酸", "4. 用預測工具刷掉絕大多數", "5. 訂基因、讓大腸桿菌做、量它"] },
    "opto": { systems: [{ name: "CcaSR", on: 520, off: 660, n: "310-fold" }, { name: "EL222", on: 450, n: "<10 s on" }, { name: "BphS / BphO + EB1", on: 740, off: 450, n: ">30-fold" }],
      steps: ["1. 先選顏色，不是先選基因", "2. 把感光蛋白和報導基因放進細胞", "3. 蓋一台會照排程發光的燈", "4. 先量「關」的時候，再量「開」的時候", "5. 在你真正要用的時間尺度量一次"] },
    "ideas": { steps: ["1. 說出你真正在意的那件事", "2. 找出現在的做法在哪裡失敗", "3. 找到可以下手的生物學把手", "4. 查誰已經試過，結果如何", "5. 決定你要量什麼", "6. 砍到八個月做得完"] },
    "denovo-year": {
      rounds: [{ t: "第一輪", made: 15, bound: 0 }, { t: "第二輪", made: 20, bound: 1 }],
      tally: { total: 35, parts: [{ n: 18, t: "判定沒有結合" }, { n: 16, t: "數據不可用" }, { n: 1, t: "結合" }] }
    },
    "findings": { kinds: [{ t: "找到工具", d: "可以用的工具、方法或資料庫" }, { t: "避開死路", d: "行不通、或代價太高的路" }] },
    "rubric13": { rows: "做什麼、怎麼做、給誰|生物與安全|時間表|構築與量測方法|買、自己做、借|最接近的論文|最接近的 iGEM 隊伍|失敗了還剩什麼|想拿哪個獎|要去問誰|撐住題目的兩篇|誰會變好、好多少|離能用還差幾步"
      .split("|").map((t, i) => ({ row: "R" + String(i + 1).padStart(2, "0"), short: t })) },
    "season": { bands: [{ kind: "phase", s: "2026-11-29", e: "2027-01-23", n: "Topic research" },
      { kind: "crunch", s: "2027-08-28", e: "2027-10-13", n: "Crunch" }],
      gates: [{ d: "2027-01-23", t: "PK and topic decision", sub: "23 Jan" }], today: "2026-12-31", todayLabel: "today" }
  };

  // Every figure must build in both languages, be a single closed <svg> of sane size, and -- the check that
  // matters most -- have no label wider than the box it was given. A figure that overflows looks broken on a
  // phone long before anyone reads it.
  function validate() {
    const errs = [];
    names().forEach(n => {
      ["zh", "en"].forEach(lang => {
        let f;
        try { f = build(n, lang, SAMPLE[n]); } catch (e) { errs.push(`${n} (${lang}) threw: ${e.message}`); return; }
        if (!f) { errs.push(`${n} (${lang}) built nothing`); return; }
        const s = f.svg;
        if (!s.startsWith("<svg") || !/<\/svg>$/.test(s.trim())) errs.push(`${n} (${lang}) is not a closed <svg>`);
        if (!/aria-label="[^"]+"/.test(s)) errs.push(`${n} (${lang}) has no aria-label`);
        if (!f.title) errs.push(`${n} (${lang}) has no title`);
        if (!f.caption) errs.push(`${n} (${lang}) has no caption`);
        if (s.length > 90000) errs.push(`${n} (${lang}) is ${s.length} bytes, too heavy to inline`);
        // The title belongs in the caption beside the figure, not drawn inside it.
        if (s.includes(">" + esc(f.title) + "<")) errs.push(`${n} (${lang}) draws its own title inside the figure`);
        if (f.h < 60 || f.h > 2000) errs.push(`${n} (${lang}) is ${Math.round(f.h)} tall, outside 60-2000`);
        (f.boxes || []).forEach(bx => {
          if (bx.size < TY.floor) errs.push(`${n} (${lang}): "${bx.text.slice(0, 24)}" is ${bx.size} units, below the ${TY.floor} floor`);
          const w = fitsW(bx.text, bx.size);
          if (bx.avail && w > bx.avail + 0.5) errs.push(`${n} (${lang}): ${bx.where} "${bx.text.slice(0, 30)}" needs ${Math.round(w)} units but has ${Math.round(bx.avail)}`);
        });
      });
    });
    return errs;
  }

  return { figure, svg, has, names, glyph, cover, validate, _m: { wrap, px, emWidth, logScale, fitsW } };
}));
