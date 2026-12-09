// App side of the extras: the score calculator, and the "sign in to vote" prompt from the landing page.
(() => {
  const lab = document.getElementById("lab");
  if (lab) {
    const score = () => {
      let total = 0;
      lab.querySelectorAll("input[type=range]").forEach(input => {
        input.previousElementSibling.value = input.value;
        total += Number(input.value);
      });
      if (lab.querySelector("input[type=checkbox]").checked) total += 1;
      document.getElementById("sum").textContent = total;
      document.getElementById("dial").style.setProperty("--p", Math.min(1, total / 66));
    };
    lab.addEventListener("input", score);
    score();
  }

  // IMPORTANT (MERGE): "signed in" is inferred from the sign-in form being hidden. See ../CLAUDE.md, "Voting".
  const auth = document.getElementById("auth");
  let pending = null;
  try { pending = JSON.parse(sessionStorage.getItem("pendingVote")); } catch (_) {}
  const cover = pending && (window.COVERS || []).find(c => c.file === pending.file);
  if (!auth || !cover) return;

  const card = document.createElement("div"), art = new Image(), text = document.createElement("div"),
        title = document.createElement("strong"), note = document.createElement("span"), close = document.createElement("button");
  card.className = "card vote-prompt";
  art.src = cover.file;
  art.alt = "";
  close.type = "button";
  close.textContent = "Dismiss";
  text.append(title, note);
  card.append(art, text, close);
  auth.before(card);
  const thumb = pending.vote === "down" ? "thumbs down" : "thumbs up";

  const update = () => {
    card.hidden = location.hash !== "#me";
    if (!auth.hidden) {
      title.textContent = `Sign in to give ${cover.album} a ${thumb}`;
      note.textContent = `${cover.artist} · album of the day`;
    } else {
      // IMPORTANT (MERGE): votes are NOT saved yet. Replace this message with a real write to the
      // database once the votes table exists, then clear "pendingVote". See ../CLAUDE.md, "Voting".
      title.textContent = `Your ${thumb} for ${cover.album} was not saved`;
      note.textContent = "You are signed in, but voting is not connected to the database yet.";
    }
  };
  new MutationObserver(update).observe(auth, { attributes: true, attributeFilter: ["hidden"] });
  addEventListener("hashchange", update);
  close.onclick = () => { sessionStorage.removeItem("pendingVote"); card.remove(); };
  update();
})();
