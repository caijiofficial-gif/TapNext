// Live preview in the personal editor: the real profile page in a frame, fed with what is on the form right now.
(() => {
  const pv = document.querySelector(".editor-container .pv");
  if (!pv || typeof type === "undefined" || type !== "personal") return;
  const SIZES = { Phone: [390, 780], Tablet: [820, 1100], Desktop: [1280, 800] };
  let size = "Phone", ready = false, timer;
  const box = document.createElement("div");
  box.className = "lp";
  box.innerHTML = `<div class="lp-bar">${Object.keys(SIZES).map(n => `<button type="button" data-size="${n}">${n}</button>`).join("")}<button type="button" data-full>Full screen</button></div>
    <div class="lp-stage"><iframe title="Live preview of your profile"></iframe></div>`;
  const open = document.createElement("button");
  open.type = "button"; open.className = "lp-open"; open.textContent = "Live preview";
  pv.prepend(box); document.body.append(open); document.body.classList.add("lp-on");
  const frame = box.querySelector("iframe"), stage = box.querySelector(".lp-stage"), full = box.querySelector("[data-full]");
  frame.name = "tn-preview";
  (location.protocol === "file:" ? Promise.reject() : fetch("profile.html")).then(r => { if (!r.ok) throw 0; return r.text(); })
    .then(t => { frame.srcdoc = t; }).catch(() => { frame.src = "profile.html?type=personal&preview=1"; });

  function fit() {
    const [w, h] = SIZES[size], wide = stage.clientWidth, isFull = box.classList.contains("lp-full");
    if (!wide) return;
    const k = Math.min(1, wide / w, (innerHeight - (isFull ? 90 : 340)) / h);
    Object.assign(frame.style, { width: w + "px", height: h + "px", transform: `scale(${k})`, left: (wide - w * k) / 2 + "px" });
    stage.style.height = h * k + "px";
    frame.className = size === "Desktop" ? "" : "lp-device";
    box.querySelectorAll("[data-size]").forEach(b => b.setAttribute("aria-pressed", b.dataset.size === size));
  }
  function send() {
    if (ready && document.getElementById("name")) frame.contentWindow.postMessage({ tnPreview: collect() }, location.protocol === "file:" ? "*" : location.origin);
  }
  function setFull(on) {
    box.classList.toggle("lp-full", on); document.body.classList.toggle("lp-showing", on);
    full.textContent = on ? "Close" : "Full screen"; fit();
  }
  box.querySelector(".lp-bar").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.size) { size = b.dataset.size; fit(); }
    else setFull(!box.classList.contains("lp-full"));
  };
  open.onclick = () => setFull(true);
  addEventListener("keydown", e => { if (e.key === "Escape") setFull(false); });
  addEventListener("message", e => {
    const same = e.origin === location.origin || location.protocol === "file:";
    if (same && e.source === frame.contentWindow && e.data && e.data.tnReady) { ready = true; send(); }
    else if (same && e.source === frame.contentWindow && e.data && e.data.tnCat)
      document.querySelector(`.pr-tabs [data-c="${CSS.escape(e.data.tnCat)}"]`)?.click();
  });
  // every edit (typing, taps, finished photo uploads) sets the save status, so follow that
  new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(send, 150); }).observe(document.getElementById("status"), { childList: true, characterData: true, subtree: true });
  new ResizeObserver(fit).observe(stage);
  addEventListener("resize", fit);
})();
