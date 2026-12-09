// Prismatic headline: letters near the pointer lift, split into colour fringes and light up. Click for a shockwave.
(() => {
  const title = document.getElementById("heroTitle");
  if (!title) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const letters = [];
  title.setAttribute("aria-label", title.textContent.replace(/\s+/g, " ").trim());

  [...title.querySelectorAll(":scope > span, :scope > em")].forEach(line => {
    const prism = line.tagName === "EM", words = line.textContent.trim().split(/\s+/);
    const row = document.createElement("span");
    row.className = "line";
    row.setAttribute("aria-hidden", "true");
    words.forEach((word, w) => {
      const box = document.createElement("span");
      box.className = "word";
      for (const ch of word) {
        const el = document.createElement("span");
        el.className = "ch";
        el.textContent = ch;
        box.append(el);
        letters.push({ el, prism, f: 0 });
      }
      row.append(box);
      if (w < words.length - 1) row.append(" ");
    });
    line.replaceWith(row);
  });


  // resting colours: near-white for the first line, a slowly flowing purple-magenta-blue for the second;
  // letters near the pointer light up in brighter shades of the same three
  const INK = [244, 243, 247];
  const DEEP = [[182, 108, 255], [244, 84, 200], [108, 148, 255]];
  const LIT = [[205, 150, 255], [255, 125, 220], [140, 180, 255]];
  const flow = (t, set = DEEP) => {
    const x = (((t % 1) + 1) % 1) * set.length, i = Math.floor(x), k = x - i;
    return set[i].map((v, c) => v + (set[(i + 1) % set.length][c] - v) * k);
  };

  let pointer = null, wave = null, visible = true, last = performance.now();
  const at = e => ({ x: e.clientX, y: e.clientY });
  title.addEventListener("pointermove", e => { pointer = at(e); });
  title.addEventListener("pointerdown", e => { pointer = at(e); wave = { ...at(e), start: performance.now() }; });
  title.addEventListener("pointerleave", () => { pointer = null; });
  title.addEventListener("pointercancel", () => { pointer = null; });
  title.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") pointer = null; });

  function frame(time) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    if (!visible) return;
    const box = title.getBoundingClientRect();
    const size = parseFloat(getComputedStyle(title).fontSize), reach = size * 1.7;
    const clock = still ? 0 : time / 1000;
    const age = wave ? (time - wave.start) / 1000 : 0, front = age * 1100;
    if (wave && age > 1.4) wave = null;


    // read every position first, then write, so the browser lays out only once
    const spots = letters.map(({ el }) => ({
      x: box.left + el.offsetLeft + el.offsetWidth / 2,
      y: box.top + el.offsetTop + el.offsetHeight / 2
    }));

    letters.forEach((l, i) => {
      const { x, y } = spots[i];
      let want = 0, dx = 0, dy = 0;
      if (pointer) {
        dx = x - pointer.x; dy = y - pointer.y;
        const near = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
        want = near * near * (3 - 2 * near);
      }
      if (wave) {
        const gap = Math.abs(Math.hypot(x - wave.x, y - wave.y) - front);
        const hit = Math.max(0, 1 - gap / 120) * (1 - age / 1.4);
        if (hit > want) { want = hit; dx = x - wave.x; dy = y - wave.y; }
      }
      l.f += (want - l.f) * Math.min(1, dt * (want > l.f ? 18 : 5));
      const f = l.f < 0.002 ? 0 : l.f;
      const base = l.prism ? flow((x - box.left) / box.width * 1 - clock / 8) : INK;
      const lit = flow(((x - box.left) * 0.55 + clock * 110) / 360, LIT);
      const colour = base.map((v, c) => Math.round(v + (lit[c] - v) * Math.min(1, f * 2.8)));
      l.el.style.color = `rgb(${colour})`;
      if (!f || still) {
        l.el.style.transform = "";
        l.el.style.textShadow = "";
        return;
      }
      const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, split = f * size * 0.075;
      l.el.style.transform = `translate(${ux * f * size * 0.04}px, ${-f * size * 0.17}px) rotate(${ux * f * 7}deg) scale(${1 + f * 0.14})`;
      l.el.style.textShadow =
        `${ux * split}px ${uy * split}px 0 rgba(76,125,255,${f * 0.75}),` +
        `${-ux * split}px ${-uy * split}px 0 rgba(232,63,191,${f * 0.7}),` +
        `0 ${split * 2}px ${split * 4}px rgba(168,85,247,${f * 0.4})`;
    });
  }

  if ("IntersectionObserver" in window) new IntersectionObserver(list => { visible = list[list.length - 1].isIntersecting; }).observe(title);
  requestAnimationFrame(frame);
})();
