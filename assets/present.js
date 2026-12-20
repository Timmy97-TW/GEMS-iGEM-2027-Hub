// Projector mode, for a page shown to a room: bigger type, a slim bar in place of the nav, no footer, stronger greys.
// On:  ?present in the address, the small screen button in the nav, or the P key.   Off: Esc, P, or the button in the bar.
// It stays on from page to page in the same tab (sessionStorage) and rides on internal links, as ?lang and ?now do.
// Loaded by every page, in <head>, with assets/present.css. It reads no data and edits no page script: when the mode is off
// the only thing it adds is the button in the nav.
// How it works: the whole body is zoomed so that the page is laid out as if the screen were BASE px wide (1280 wide → 1.5×,
// 1920 wide → 2.25×). Text the pages set under MIN px is raised to MIN, so nothing is under 18 px on a 1280 projector.
(() => {
  "use strict";
  const KEY = "gems27.present", BASE = 1280 / 1.5, MIN = 12;
  const D = document.documentElement;
  const en = () => (D.lang || "").toLowerCase().startsWith("en");
  const tx = (zh, e) => (en() ? e : zh);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = v => { try { v ? sessionStorage.setItem(KEY, "1") : sessionStorage.removeItem(KEY); } catch (e) {} };
  const wanted = () => {
    const q = new URLSearchParams(location.search);
    if (q.has("present")) return !/^(0|off|false|no)$/i.test(q.get("present"));
    try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  };
  let on = false, menu = false;

  // ---- the address and the links ----
  const tag = href => {
    const m = /^([\w-]+\.html|\.\/|)(\?[^#]*)?(#.*)?$/.exec(href);
    if (!m || (!m[1] && !m[2])) return href;                       // not a page of this site, or only a #hash
    const q = (m[2] || "").slice(1).split("&").filter(x => x && !/^present(=|$)/.test(x));
    if (on) q.push("present");
    return m[1] + (q.length ? "?" + q.join("&") : "") + (m[3] || "");
  };
  const carry = () => document.querySelectorAll("a[href]").forEach(a => { const h = a.getAttribute("href"), t = tag(h); if (t !== h) a.setAttribute("href", t); });
  const address = () => {
    const t = tag((location.search || "?") + location.hash) || location.pathname;
    if (t !== location.search + location.hash) { try { history.replaceState(history.state, "", t === "?" ? location.pathname : t); } catch (e) {} }
  };

  // ---- size ----
  const size = () => {
    if (!on) { D.style.removeProperty("--pz"); return; }
    D.style.setProperty("--pz", String(Math.max(1, Math.round((innerWidth / BASE) * 1000) / 1000)));
  };
  // Text the page sets smaller than MIN is raised to MIN. Done from here because the sizes live in a dozen stylesheets.
  const lift = () => {
    if (!document.body) return;
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement;
      if (!el || seen.has(el) || !n.nodeValue.trim() || el.hasAttribute("data-plift") || el.namespaceURI !== "http://www.w3.org/1999/xhtml") continue;
      seen.add(el);
      if (/^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(el.tagName)) continue;
      if (parseFloat(getComputedStyle(el).fontSize) < MIN - 0.01) { el.setAttribute("data-plift", el.style.getPropertyValue("font-size") || ""); el.style.setProperty("font-size", MIN + "px", "important"); }
    }
  };
  const unlift = () => document.querySelectorAll("[data-plift]").forEach(el => { const was = el.getAttribute("data-plift"); el.removeAttribute("data-plift"); was ? el.style.setProperty("font-size", was) : el.style.removeProperty("font-size"); });

  // ---- what the mode adds to the page ----
  const SCREEN = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="10" rx="1.6"/><path d="M10 13.5v3M6.5 16.5h7"/></svg>';
  const title = () => {
    const cur = document.querySelector("#nav .nav__links [aria-current]"), t = document.title.split(" · ");
    return (cur && cur.textContent.trim()) || (t.length > 1 ? t[0] : tx("今天", "Today"));
  };
  const pages = () => {
    const seen = new Set(), out = [];
    document.querySelectorAll("#nav .nav__links a[href], #foot nav a[href]").forEach(a => {
      const h = a.getAttribute("href"), f = (/^([\w-]+\.html)/.exec(h) || [])[1];
      if (!f || seen.has(f)) return;
      seen.add(f); out.push(`<a href="${esc(h)}"${a.getAttribute("aria-current") ? ' aria-current="page"' : ""}>${esc(a.textContent.trim().replace(/\s*[↗→]\s*$/, ""))}</a>`);
    });
    return out.join("");
  };
  const toggle = () => {          // the small button in the nav; hub.js redraws the nav, so it is put back when missing
    const act = document.querySelector("#nav .nav__act");
    if (!act || act.querySelector(".ptog")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "ptog"; b.setAttribute("data-present", "");
    b.innerHTML = SCREEN;
    act.insertBefore(b, act.querySelector(".lang"));
  };
  const label = () => { const b = document.querySelector(".ptog"), t = tx("投影模式（P）", "Projector mode (P)"); if (b && b.title !== t) { b.title = t; b.setAttribute("aria-label", t); } };
  const bar = () => {
    let el = document.getElementById("pbar");
    if (!on) { if (el) el.remove(); return; }
    if (!document.body) return;
    if (!el) { el = document.createElement("div"); el.id = "pbar"; el.className = "pbar"; document.body.insertBefore(el, document.body.firstChild); }
    const html = `<div class="pbar__in">
      <button type="button" class="pbar__b" data-pmenu aria-expanded="${menu}" aria-controls="pbar-menu"><span aria-hidden="true">☰</span>${tx("頁面", "Pages")}</button>
      <b class="pbar__t">${esc(title())}</b>
      <div class="pbar__lang" role="group" aria-label="Language"><button type="button" data-plang="zh" aria-pressed="${!en()}">中</button><button type="button" data-plang="en" aria-pressed="${en()}">EN</button></div>
      <button type="button" class="pbar__b pbar__x" data-present>${SCREEN}${tx("結束投影", "Leave projector mode")}<kbd>Esc</kbd></button></div>
      <nav id="pbar-menu" class="pbar__menu" aria-label="${tx("頁面", "Pages")}"${menu ? "" : " hidden"}>${menu ? pages() : ""}</nav>`;
    if (el.__html !== html) { el.innerHTML = html; el.__html = html; }
  };

  const apply = () => {
    D.classList.toggle("present", on);
    size(); toggle(); label(); bar(); carry();
    if (on) lift();
  };
  // Runs after every change the pages make. It writes only what differs, so the changes it makes itself end the loop.
  // Not requestAnimationFrame: that waits for ever in a tab that is not in front.
  const queue = () => { if (on) address(); apply(); };
  const set = v => {
    if (v === on) return;
    on = v; menu = false; store(on);
    if (!on) unlift();
    address(); apply();
  };

  // ---- start ----
  on = wanted();
  if (new URLSearchParams(location.search).has("present")) store(on);   // ?present=0 turns it off for the pages that follow too
  if (on) { D.classList.add("present"); size(); }
  const ready = () => {
    if (on) address();
    apply();
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
    const t = document.querySelector("title"); if (t) new MutationObserver(queue).observe(t, { childList: true });
    new MutationObserver(queue).observe(D, { attributes: true, attributeFilter: ["lang"] });
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", ready) : ready();
  addEventListener("resize", () => { size(); });
  addEventListener("pageshow", () => { const w = wanted(); if (w !== on) set(w); });

  document.addEventListener("click", e => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    if (t.closest("[data-present]")) { e.preventDefault(); set(!on); return; }
    if (t.closest("[data-pmenu]")) { menu = !menu; bar(); carry(); return; }
    const l = t.closest("[data-plang]");
    if (l) { const b = document.querySelector(`#nav .lang [data-lang="${l.getAttribute("data-plang")}"]`); if (b) b.click(); return; }
    if (menu && !t.closest("#pbar")) { menu = false; bar(); }
  });
  // Capture phase, so this sees the search and the detail sheet still open before hub.js closes them on the same Esc.
  addEventListener("keydown", e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const a = document.activeElement, typing = !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
    if (e.key === "Escape" && on) {
      if (menu) { menu = false; bar(); return; }
      if (typing || document.querySelector("#pal.is-open, #sheet.is-open, .bd-dr.is-open, dialog[open]")) return;
      set(false);
    } else if ((e.key === "p" || e.key === "P") && !typing && !document.querySelector("#pal.is-open")) { e.preventDefault(); set(!on); }
  }, true);

  window.HubPresent = { on: () => on, set: v => set(!!v) };
})();
