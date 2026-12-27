// Live preview in the personal editor: the real profile page in a frame, fed with what is on the form right now.
(() => {
  const pv = document.querySelector(".editor-container .pv");
  if (!pv || typeof type === "undefined" || type !== "personal") return;
  const SIZES = { Phone: [390, 780], Tablet: [820, 1100], Desktop: [1280, 800] };
  let size = "Phone", ready = false, timer;
  const box = document.createElement("div");
  box.className = "lp";
  box.innerHTML = `<div class="lp-bar">${Object.keys(SIZES).map(n => `<button type="button" data-size="${n}">${n}</button>`).join("")}<button type="button" data-full>Full screen</button></div>
    <div class="lp-stage"><iframe name="tn-preview" title="Live preview of your profile"></iframe></div>`;
  const open = document.createElement("button");
  open.type = "button"; open.className = "lp-open"; open.textContent = "Live preview";
  pv.prepend(box); document.body.append(open); document.body.classList.add("lp-on");
  const frame = box.querySelector("iframe"), stage = box.querySelector(".lp-stage"), full = box.querySelector("[data-full]");
  (location.protocol === "file:" ? Promise.reject() : fetch("profile.html")).then(r => { if (!r.ok) throw 0; return r.text(); })
    .then(t => { frame.srcdoc = t.replace(/<head>/i, `<head><script>addEventListener("error",e=>{(window.tnErrors=window.tnErrors||[]).push(e.message?e.message+" ("+String(e.filename).split("/").pop()+":"+e.lineno+")":"could not load "+String(e.target.src||e.target.href).split("/").pop())},true);addEventListener("unhandledrejection",e=>{(window.tnErrors=window.tnErrors||[]).push(String(e.reason&&e.reason.message||e.reason))})<\/script>`); }).catch(() => { frame.src = "profile.html?type=personal&preview=1"; });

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
  // A line under the preview that says what is happening, so a problem can be seen without the developer tools
  const form = document.getElementById("form");
  form.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(send, 200); });
  const info = document.createElement("p");
  info.setAttribute("role", "status");
  info.style.cssText = "margin:10px 0 0;font:12px/1.6 monospace;color:#b9b9c2;white-space:pre-wrap;overflow-wrap:anywhere;text-align:left";
  info.textContent = "Live view: starting…";
  box.append(info);
  const started = Date.now();
  let files = "";
  (async () => {
    for (const f of ["prime-view.js", "design.js", "share-photos.js"]) {
      try { const t = await (await fetch(f, { cache: "no-store" })).text(); files += `\n${f}: ${t.includes("tn-preview") ? "new" : "OLD, upload it again"}`; }
      catch { files += `\n${f}: could not check`; }
    }
  })();
  setInterval(() => {
    let d = null, w = null;
    try { w = frame.contentWindow; d = w.document; } catch {}
    const tp = d && d.querySelector("#tp:not([hidden])"), name = document.getElementById("name");
    const shown = tp && tp.querySelector("h1") ? tp.querySelector("h1").textContent : "";
    if (ready && tp && name && shown === (name.value.trim() || "Your name")) { info.textContent = "Live view: working ✓"; return; }
    if (Date.now() - started < 8000) return;
    info.textContent = ["Live view: NOT working. Screenshot this.", `connected: ${ready ? "yes" : "no"}`, `profile drawn: ${tp ? "yes" : "no"}`, `name in preview: ${shown || "-"}`,
      `frame: ${d ? (w.name || "no name") + " " + w.location.href.slice(0, 40) : "blocked"}`,
      `error: ${(w && d && w.tnErrors || []).slice(0, 3).join(" | ") || "none seen"}`,
      `page says: ${d && d.body ? d.body.innerText.trim().slice(0, 80) : "-"}`].join("\n") + files;
  }, 1000);
  new ResizeObserver(fit).observe(stage);
  addEventListener("resize", fit);
})();
