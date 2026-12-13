/* Auremont Studio: the motion layer. One system, see DESIGN.md.
   Runs deferred. Everything starts visible; html.au-motion (set in the head only when motion is allowed)
   is what lets a heading or a picture wait for its reveal. */
(() => {
  const html = document.documentElement;
  const motion = html.classList.contains("au-motion");
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- intro: a 2.4 s title sequence, once a session (DESIGN.md, Motion).
     0-400 mark, 300-1100 name, 600-1500 counters and line, 1500-1900 words out, 1900-2400 curtain */
  const EASE_OUT = "cubic-bezier(.23, 1, .32, 1)", EASE_MOVE = "cubic-bezier(.77, 0, .175, 1)";
  const intro = document.querySelector(".au-intro");
  let ready = Promise.resolve();
  if (intro && html.classList.contains("au-loading")) {
    ready = new Promise(done => {
      const $ = s => intro.querySelector(s);
      const mark = $(".au-intro__mark"), peak = mark.querySelector("path"), block = $(".au-intro__block");
      const frame = $(".au-intro__frame"), tc = $(".au-intro__tc"), line = $(".au-intro__line");
      const lockY = html.style.overflow;
      html.style.overflow = "hidden";
      const anims = [];
      const run = (el, kf, o) => { const a = el.animate(kf, { fill: "forwards", easing: EASE_OUT, ...o }); anims.push(a); return a; };
      run(mark, [{ transform: "scale(.6)", clipPath: "inset(50% round 6px)" }, { transform: "scale(1)", clipPath: "inset(0% round 6px)" }], { duration: 260 });
      run(peak, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 240, delay: 160, easing: EASE_MOVE });
      intro.querySelectorAll(".au-intro__word span").forEach((s, i) =>
        run(s, [{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], { duration: 560, delay: 300 + i * 35 }));
      run($(".au-intro__sub"), [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 400, delay: 700 });
      run(frame, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 600 });
      run(tc, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 600 });
      run(line, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 900, delay: 600, easing: EASE_MOVE });
      run(block, [{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-40%)", opacity: 0 }], { duration: 400, delay: 1500, easing: EASE_MOVE });
      // the counters: 48 frames at 24 fps, 600-1500 ms
      const t0 = performance.now();
      let counting = true;
      const count = now => {
        const k = Math.min(1, Math.max(0, (now - t0 - 600) / 900)), f = Math.round(k * 48);
        frame.textContent = "f " + String(f + (f ? 0 : 1)).padStart(3, "0");
        tc.textContent = `00:${String(Math.floor(f / 24)).padStart(2, "0")}:${String(f % 24).padStart(2, "0")}`;
        if (counting && k < 1) requestAnimationFrame(count);
      };
      requestAnimationFrame(count);

      let exited = false;
      const exit = () => {
        if (exited) return;
        exited = true; counting = false;
        clearTimeout(timer);
        off.forEach(([t, f]) => removeEventListener(t, f, true));
        intro.classList.add("is-exit");
        for (const a of anims) if (a.playState !== "finished") a.finish();
        const top = intro.querySelector(".au-intro__half--top"), bot = intro.querySelector(".au-intro__half--bot");
        const o = { duration: 500, easing: EASE_MOVE, fill: "forwards" };
        top.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], o);
        const last = bot.animate([{ transform: "translateY(0)" }, { transform: "translateY(100%)" }], o);
        setTimeout(done, 80);                       // the hero starts 80 ms into the curtain
        last.finished.then(() => { html.classList.remove("au-loading"); html.style.overflow = lockY; intro.remove(); });
      };
      const timer = setTimeout(exit, 1900);
      const skip = e => { if (e.type === "keydown" && e.key === "Tab") return; exit(); };
      const off = [["pointerdown", skip], ["keydown", skip], ["wheel", skip], ["touchmove", skip]];
      off.forEach(([t, f]) => addEventListener(t, f, { capture: true, passive: true }));
      intro.querySelector(".au-intro__skip").addEventListener("click", exit);
    });
  } else if (intro) intro.remove();

  /* ---------- split a heading into lines, reveal once, then give it back its plain markup */
  function split(el) {
    if (el.dataset.auSplit) return;
    el.dataset.auSplit = "1";
    const original = el.innerHTML;
    const words = [];
    const walk = (node, wrapper) => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          for (const part of n.textContent.split(/(\s+)/)) {
            if (!part) continue;
            if (/^\s+$/.test(part)) { words.push(document.createTextNode(" ")); continue; }
            const w = wrapper ? wrapper.cloneNode(false) : document.createElement("span");
            w.textContent = part;
            if (!wrapper) w.className = "au-w";
            words.push(w);
          }
        } else if (n.nodeType === 1) {
          if (n.tagName === "BR") { words.push(n.cloneNode()); continue; }
          walk(n, n.cloneNode(false));
        }
      }
    };
    walk(el, null);
    el.textContent = "";
    words.forEach(w => el.append(w));
    // group the words by the line they sit on
    const lines = [];
    let top = null;
    for (const w of words) {
      if (w.nodeType !== 1 || w.tagName === "BR") { if (lines.length) lines[lines.length - 1].push(w); continue; }
      const y = w.offsetTop;
      if (top === null || Math.abs(y - top) > 4) { lines.push([]); top = y; }
      lines[lines.length - 1].push(w);
    }
    el.textContent = "";
    lines.forEach((ws, i) => {
      const l = document.createElement("span"); l.className = "au-l";
      const inner = document.createElement("span"); inner.style.setProperty("--n", i);
      while (ws.length && ws[ws.length - 1].nodeType === 3) ws.pop();
      ws.forEach(w => inner.append(w));
      l.append(inner); el.append(l);
    });
    el.classList.add("au-split");
    el._auRestore = () => { el.innerHTML = original; el.classList.remove("au-split"); };
    el._auLines = lines.length;
  }

  const show = el => {
    el.classList.add("is-in");
    el._auShown = performance.now();
    if (el._auRestore) setTimeout(el._auRestore, 760 + el._auLines * 70);
  };

  if (motion) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); show(e.target); }
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });

    const heads = [...document.querySelectorAll("main > section:not(.hero) .section-head h2, [data-split]")];
    const media = [...document.querySelectorAll(".au-reveal")];
    const rise = [...document.querySelectorAll(".au-rise")];
    const hero = document.querySelector(".hero[data-enter]");
    const heroLines = hero ? [...hero.querySelectorAll("h1")] : [];
    document.fonts.ready.then(() => {
      heroLines.forEach(h => { if (!h.querySelector(".au-l")) split(h); else h.classList.add("au-split"); });
      heads.forEach(split);
      ready.then(() => {
        heroLines.forEach(show);
        hero && hero.querySelectorAll(".au-rise").forEach(show);
      });
      heads.forEach(h => io.observe(h));
      media.forEach(m => io.observe(m));
      rise.filter(r => !hero || !hero.contains(r)).forEach(r => io.observe(r));
    });
    // never leave anything hidden: after 4 s every reveal has run
    setTimeout(() => document.querySelectorAll(".au-split:not(.is-in), .au-reveal:not(.is-in), .au-rise:not(.is-in)").forEach(show), 4000);
  }

  /* ---------- counts: a figure that leads a fact counts up from 0 once it comes into view (900 ms) */
  if (motion) {
    const figs = [...document.querySelectorAll(".au-facts dd, .au-data dd")]
      .map(el => ({ el, m: el.textContent.trim().match(/^(\d+)(.*)$/s) })).filter(f => f.m);
    const hero = document.querySelector(".hero[data-enter]");
    const run = ({ el, m }) => {
      const n = +m[1], rest = m[2], t0 = performance.now(), dur = 900;
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.firstChild.textContent = Math.round(e * n) + rest;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    for (const f of figs) {
      f.el.setAttribute("aria-label", f.el.textContent.trim());
      f.el.textContent = "0" + f.m[2];
    }
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      const f = figs.find(x => x.el === e.target);
      if (hero && hero.contains(f.el)) ready.then(() => setTimeout(() => run(f), 300)); else run(f);
    }), { rootMargin: "0px 0px -10% 0px" });
    figs.forEach(f => co.observe(f.el));
  }

  /* ---------- case study: previous and next project, from assets/site/projects.js */
  const nx = document.querySelector(".au-next[data-current]");
  if (nx && window.AU_PROJECTS) {
    const all = window.AU_PROJECTS, cases = all.filter(p => p.href);
    const i = cases.findIndex(p => p.href === nx.dataset.current);
    const prev = nx.querySelector(".au-next__link--prev"), next = nx.querySelector(".au-next__link--next");
    const set = (a, p, dir) => { a.href = "../" + p.href; a.hidden = false; a.querySelector(".au-next__dir").textContent = dir; a.querySelector(".au-next__title").textContent = p.short || p.title; };
    if (i >= 0 && cases.length > 1) {
      if (cases.length > 2) set(prev, cases[(i - 1 + cases.length) % cases.length], "Previous project");
      set(next, cases[(i + 1) % cases.length], "Next project");
    } else next.querySelector(".au-next__title").textContent = "All projects";
  }

  /* ---------- cursor: a dot that grows into "View" over a project */
  if (motion && fine) {
    const c = document.createElement("div");
    c.className = "au-cursor"; c.setAttribute("aria-hidden", "true");
    c.innerHTML = "<span>View</span>";
    document.body.append(c);
    let x = -200, y = -200, tx = -200, ty = -200, raf = 0;
    const draw = () => {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      c.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(draw) : 0;
    };
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      c.classList.add("is-on");
      const t = e.target.closest("[data-cursor]");
      c.classList.toggle("is-view", !!t);
      if (t) c.firstChild.textContent = t.dataset.cursor;
      if (!raf) raf = requestAnimationFrame(draw);
    }, { passive: true });
    document.addEventListener("pointerleave", () => c.classList.remove("is-on"));
  }

  /* ---------- magnetic primary buttons */
  if (motion && fine) {
    for (const b of document.querySelectorAll(".btn--primary, [data-magnet]")) {
      b.addEventListener("pointermove", e => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        b.style.transition = "translate 120ms linear, transform 200ms var(--ease-out), background-color 160ms ease";
        b.style.translate = `${(dx * 8).toFixed(1)}px ${(dy * 6).toFixed(1)}px`;
      });
      b.addEventListener("pointerleave", () => {
        b.style.transition = "translate 500ms var(--ease-out), transform 200ms var(--ease-out), background-color 160ms ease";
        b.style.translate = "0 0";
      });
    }
  }

  /* ---------- a film inside a card plays on hover or focus and pauses on leave */
  for (const card of document.querySelectorAll("[data-hover-video]")) {
    const v = card.querySelector("video");
    if (!v) continue;
    const on = () => { if (!motion) return; if (!v.src) v.src = v.dataset.src; v.play().then(() => card.classList.add("is-playing")).catch(() => {}); };
    const off = () => { v.pause(); card.classList.remove("is-playing"); };
    if (fine) { card.addEventListener("pointerenter", on); card.addEventListener("pointerleave", off); }
    card.addEventListener("focus", on); card.addEventListener("blur", off);
  }

  /* ---------- travel: a nav link or in-page anchor glides to its section (750-950 ms),
     the lime line follows the section in view. Any wheel, touch or key stops the glide. */
  const navEl = document.querySelector("header.nav");
  const navH = () => (navEl ? navEl.offsetHeight : 0);
  const bez = (x1, y1, x2, y2) => t => {           // cubic-bezier, solved for x by Newton steps
    let x = t;
    for (let i = 0; i < 6; i++) {
      const cx = 3 * x1 * x * (1 - x) ** 2 + 3 * x2 * x * x * (1 - x) + x ** 3 - t;
      const d = 3 * x1 * (1 - x) ** 2 + 6 * (x2 - x1) * x * (1 - x) + 3 * (1 - x2) * x * x;
      if (Math.abs(d) < 1e-6) break;
      x -= cx / d;
    }
    x = Math.min(1, Math.max(0, x));
    return 3 * y1 * x * (1 - x) ** 2 + 3 * y2 * x * x * (1 - x) + x ** 3;
  };
  const moveEase = bez(.77, 0, .175, 1);
  const headOf = el => el.matches("h1, h2") ? el : (el.querySelector("h2") || el.querySelector("h1") || el);
  const landY = el => {
    const h = headOf(el);
    const y = scrollY + h.getBoundingClientRect().top - navH() - 32;
    return Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
  };
  let glide = null;
  const stop = () => { if (glide) { cancelAnimationFrame(glide.raf); glide = null; } };
  ["wheel", "touchstart", "keydown"].forEach(t => addEventListener(t, stop, { passive: true }));

  const land = (target, hash, push) => {
    const h = headOf(target);
    if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
    h.focus({ preventScroll: true });
    if (push) history.pushState(null, "", hash); else history.replaceState(null, "", hash);
    // replay the heading's line reveal if it had already run before this trip
    if (motion && h._auShown && glide0 && h._auShown < glide0 && !h.classList.contains("au-split")) {
      delete h.dataset.auSplit; h.classList.remove("is-in");
      split(h); void h.offsetWidth;
      requestAnimationFrame(() => show(h));
    }
  };
  let glide0 = 0;
  const travel = (target, hash, push = true) => {
    stop();
    glide0 = performance.now();
    if (!motion) { scrollTo(0, landY(target)); land(target, hash, push); return; }
    const from = scrollY, to = landY(target), dist = Math.abs(to - from);
    const dur = 750 + 200 * Math.min(1, dist / 3000);
    const t0 = performance.now();
    glide = { raf: 0 };
    const step = now => {
      if (!glide) return;
      const k = Math.min(1, (now - t0) / dur);
      scrollTo(0, from + (to - from) * moveEase(k));
      if (k < 1) glide.raf = requestAnimationFrame(step);
      else { glide = null; land(target, hash, push); }
    };
    glide.raf = requestAnimationFrame(step);
  };

  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download") || a.classList.contains("skip-link")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.hash || url.hash === "#") return;
    const samePage = url.pathname.replace(/index\.html$/, "") === location.pathname.replace(/index\.html$/, "") && url.search === location.search;
    if (samePage) {
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      const menuOpen = navEl && navEl.classList.contains("is-open");
      setTimeout(() => travel(target, url.hash), menuOpen ? 200 : 0);
    } else if (motion) {
      // another page: arrive at its top, let the page transition play, then glide down
      e.preventDefault();
      try { sessionStorage.setItem("au-travel", url.hash); } catch {}
      location.href = url.pathname + url.search;
    }
  }, true);

  // arriving from another page with a section to reach
  let pending = null;
  try { pending = sessionStorage.getItem("au-travel"); sessionStorage.removeItem("au-travel"); } catch {}
  if (pending) {
    const target = document.getElementById(decodeURIComponent(pending.slice(1)));
    if (target) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      scrollTo(0, 0);
      ready.then(() => setTimeout(() => travel(target, pending, false), 650));
    }
  }

  // the lime line under the nav
  const links = navEl ? navEl.querySelector(".nav__links") : null;
  if (links) {
    const bar = document.createElement("span");
    bar.className = "au-navline"; bar.setAttribute("aria-hidden", "true");
    links.append(bar); links.classList.add("has-line");
    const navLinks = [...links.querySelectorAll(".nav__link")];
    const current = navLinks.find(l => l.getAttribute("aria-current") === "page") || null;
    let here = null;
    const place = l => {
      navLinks.forEach(n => n.classList.toggle("is-here", n === l && n !== current));
      if (!l) { bar.classList.remove("is-on"); return; }
      const lr = l.getBoundingClientRect(), pr = links.getBoundingClientRect();
      const inset = parseFloat(getComputedStyle(l).paddingLeft) || 0;
      const x = lr.left - pr.left + links.scrollLeft + inset, w = Math.max(1, lr.width - inset * 2);
      if (!bar.classList.contains("is-on")) { bar.style.transition = "none"; }
      bar.style.transform = `translateX(${x}px) scaleX(${w / 100})`;
      void bar.offsetWidth; bar.style.transition = "";
      bar.classList.add("is-on");
    };
    const byId = new Map();
    for (const l of navLinks) {
      const u = new URL(l.href, location.href);
      if (u.hash && u.pathname.replace(/index\.html$/, "") === location.pathname.replace(/index\.html$/, "")) {
        const s = document.getElementById(u.hash.slice(1));
        if (s) byId.set(s, l);
      }
    }
    const seen = new Set();
    if (byId.size) {
      const so = new IntersectionObserver(entries => {
        for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
        const best = [...byId.keys()].find(s => seen.has(s));
        here = best ? byId.get(best) : current;
        place(here);
      }, { rootMargin: "-45% 0px -50% 0px" });
      byId.forEach((_, s) => so.observe(s));
    }
    here = current;
    document.fonts.ready.then(() => place(here));
    addEventListener("resize", () => place(here), { passive: true });
  }

  /* ---------- marquee pause */
  for (const b of document.querySelectorAll(".au-pause[data-for]")) {
    const m = document.getElementById(b.dataset.for);
    if (!m) continue;
    const label = b.querySelector("span"), icon = b.querySelector("svg");
    b.addEventListener("click", () => {
      const p = m.classList.toggle("is-paused");
      b.setAttribute("aria-pressed", String(p));
      label.textContent = p ? "Play" : "Pause";
      icon.innerHTML = p ? '<path d="M4 2.5v11l9-5.5z" fill="currentColor"/>' : '<path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor"/>';
    });
  }

  /* ---------- copy buttons */
  for (const b of document.querySelectorAll("[data-copy]")) b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = "Select and copy"; }
    setTimeout(() => { b.textContent = "Copy"; }, 1800);
  });
})();
