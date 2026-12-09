// Landing page: curved wall of covers, live score, scroll reveals. Covers come from covers/list.js.
(() => {
  const $ = id => document.getElementById(id);
  const covers = window.COVERS || [];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const picture = c => { const img = new Image(); img.src = c.file; img.alt = ""; img.draggable = false; return img; };

  // scroll reveals
  if ("IntersectionObserver" in window) {
    document.documentElement.classList.add("js");
    const seen = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
    }), { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(el => seen.observe(el));
  }

  if (!covers.length) return;

  // album of the day: the same pick for everyone on a given date, changing at local midnight
  // IMPORTANT (MERGE): picked in the browser from covers/list.js, by the visitor's local date.
  // Adding or reordering covers changes which album each date gets. See ../CLAUDE.md, "Voting".
  const today = new Date();
  const dayNumber = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 864e5);
  const pick = back => covers[(dayNumber - back) % covers.length];
  const best = pick(0);
  $("dayCover").src = best.file;
  $("dayCover").alt = `${best.album} cover`;
  $("dayAlbum").textContent = best.album;
  $("dayArtist").textContent = best.artist;
  $("dayDate").textContent = today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  for (let back = 1; back <= 5; back++) {
    const c = pick(back), item = document.createElement("li"), name = document.createElement("b"), who = document.createElement("span");
    name.textContent = c.album;
    who.textContent = c.artist;
    item.append(picture(c), name, who);
    $("past").append(item);
  }
  // voting needs an account: remember the choice and send the visitor to sign in
  // IMPORTANT (MERGE): only the choice is remembered, in this browser tab. Nothing is stored in the database.
  // See ../CLAUDE.md, "Voting".
  document.querySelectorAll(".vote").forEach(button => button.addEventListener("click", () => {
    try { sessionStorage.setItem("pendingVote", JSON.stringify({ file: best.file, vote: button.dataset.vote })); } catch (_) {}
    location.href = "app.html#me";
  }));

  document.querySelectorAll(".fan").forEach(fan => {
    for (let i = 0; i < 5; i++) {
      const img = picture(covers[(Number(fan.dataset.fan) + i) % covers.length]);
      img.style.setProperty("--i", i);
      fan.append(img);
    }
  });
  document.querySelectorAll(".row").forEach((row, r) => {
    const half = covers.slice(r * 10, r * 10 + 10);
    [...half, ...half].forEach(c => row.append(picture(c)));   // doubled so the loop is seamless
  });

  // curved wall
  const arc = $("arc"), world = document.createElement("div"), N = covers.length;
  world.className = "world";
  arc.append(world);
  const cards = covers.map((c, i) => {
    const card = document.createElement("div");
    card.className = "cover";
    card.dataset.i = i;
    card.append(picture(c));
    world.append(card);
    return card;
  });

  let pos = 0, target = null, speed = 0, paused = still, drag = null, shown = -1, last = performance.now(), visible = true, hover = false;

  // average colour of each cover picks the purple, magenta or blue light behind the wall
  const tints = [];
  cards.forEach((card, i) => {
    const img = card.firstChild;
    const read = () => {
      const c = document.createElement("canvas"); c.width = c.height = 12;
      const x = c.getContext("2d"); x.drawImage(img, 0, 0, 12, 12);
      const d = x.getImageData(0, 0, 12, 12).data;
      let r = 0, g = 0, b = 0;
      for (let p = 0; p < d.length; p += 4) {
        const w = Math.max(d[p], d[p+1], d[p+2]) - Math.min(d[p], d[p+1], d[p+2]) + 8;   // favour colourful pixels
        r += d[p] * w; g += d[p+1] * w; b += d[p+2] * w;
      }
      tints[i] = r >= g && r >= b ? "232,63,191" : b >= g ? "76,125,255" : "168,85,247";
      if (i === shown) document.body.style.setProperty("--tint", tints[i]);
    };
    img.complete && img.naturalWidth ? read() : img.addEventListener("load", read, { once: true });
  });

  const wrap = v => ((v % N) + N + N / 2) % N - N / 2;
  const toggle = $("spinToggle");

  function draw() {
    const w = cards[0].offsetWidth, radius = w * 3, step = 1.1 / 3;   // radians between cards
    cards.forEach((card, i) => {
      const t = wrap(i - pos), a = t * step, away = Math.abs(a);
      card.style.visibility = away > 1.35 ? "hidden" : "visible";
      card.style.transform = `translateZ(${radius}px) rotateY(${-a}rad) translateZ(${-radius}px)`;
      card.style.setProperty("--shine", `${50 - Math.sin(a) * 70}%`);
    });
    const front = ((Math.round(pos) % N) + N) % N;
    if (front !== shown) {
      shown = front;
      const b = document.createElement("b");
      b.textContent = covers[front].album;
      $("now").replaceChildren(b, covers[front].artist);
      if (tints[front]) document.body.style.setProperty("--tint", tints[front]);
    }
  }

  function frame(time) {
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    if (!drag) {
      if (target !== null) {
        pos += (target - pos) * (still ? 1 : Math.min(1, dt * 7));
        if (Math.abs(target - pos) < 0.002) { pos = target; target = null; speed = 0; }
      } else {
        speed += ((paused || hover ? 0 : 0.28) - speed) * Math.min(1, dt * 2);
        pos += speed * dt;
      }
    }
    if (visible) draw();
    requestAnimationFrame(frame);
  }

  const go = to => { target = to; speed = 0; };
  const nudge = by => go(Math.round(target ?? pos) + by);
  $("prev").onclick = () => nudge(-1);
  $("next").onclick = () => nudge(1);
  arc.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    nudge(e.key === "ArrowLeft" ? -1 : 1);
  });
  arc.addEventListener("pointerdown", e => {
    drag = { x: e.clientX, moved: 0, card: e.target.closest(".cover") };
    target = null; speed = 0;
    arc.setPointerCapture(e.pointerId);
  });
  arc.addEventListener("pointermove", e => {
    if (!drag) { hover = e.pointerType === "mouse" && !!e.target.closest(".cover"); return; }
    const by = (drag.x - e.clientX) / (cards[0].offsetWidth * 1.05);
    drag.x = e.clientX;
    drag.moved += Math.abs(by);
    pos += by;
    speed = still ? 0 : Math.max(-6, Math.min(6, by * 45));
  });
  arc.addEventListener("pointerup", () => {
    if (drag && drag.moved < 0.04 && drag.card) go(pos + wrap(Number(drag.card.dataset.i) - pos));
    drag = null;
  });
  arc.addEventListener("pointercancel", () => { drag = null; });
  arc.addEventListener("pointerleave", () => { hover = false; });

  toggle.hidden = still;
  toggle.onclick = () => {
    paused = !paused;
    target = null;
    toggle.textContent = paused ? "Play" : "Pause";
    $("rows").classList.toggle("still", paused);
  };
  if ("IntersectionObserver" in window) new IntersectionObserver(list => { visible = list[list.length - 1].isIntersecting; }).observe(arc);
  requestAnimationFrame(frame);
})();
