// As the pointer approaches a button, its edge lights up. Styles are in theme.css.
(() => {
  const REACH = 150;   // px from the button's edge where the colour starts
  let x = -1e4, y = -1e4, queued = false;
  function update() {
    queued = false;
    const items = [...document.querySelectorAll(".btn, button:not(.toggle)")];
    const rects = items.map(el => el.getBoundingClientRect());
    items.forEach((el, i) => {
      const r = rects[i];
      const gap = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      const near = r.width && !el.disabled ? Math.max(0, 1 - gap / REACH) : 0;
      if (near > 0) {
        el.dataset.near = "";
        el.style.setProperty("--near", near.toFixed(3));
        el.style.setProperty("--mx", `${x - r.left}px`);
        el.style.setProperty("--my", `${y - r.top}px`);
      } else if ("near" in el.dataset) {
        delete el.dataset.near;
        ["--near", "--mx", "--my"].forEach(p => el.style.removeProperty(p));
      }
    });
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  const move = e => { x = e.clientX; y = e.clientY; queue(); };
  const clear = () => { x = y = -1e4; queue(); };
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", move, { passive: true });
  addEventListener("pointerup", e => { if (e.pointerType !== "mouse") clear(); });
  addEventListener("pointercancel", clear);
  addEventListener("scroll", queue, { passive: true });
  document.documentElement.addEventListener("pointerleave", clear);
})();
