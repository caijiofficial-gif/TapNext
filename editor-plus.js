// TapNext editor extras: live preview, completion ring, jump bar, save dot, copy link.
// Runs after editor.js and only READS the form, so saving is untouched.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $(".editor-container"), form = $("#form");
  if (!main || !form) return;
  const THEME = { "": ["#0D0D10", "#F2A9BD", "#F4F4F6"], light: ["#F8F3F4", "#A94F68", "#29151B"], dark: ["#0D0D10", "#E4E4EC", "#F2F2F5"], navy: ["#122042", "#8FB0FF", "#EAF0FF"], pink: ["#2A1019", "#F2A9BD", "#F7ECEF"], green: ["#11301E", "#8FD4A6", "#EAF8EF"] };
  const LINKS = [["phone", "CALL"], ["email", "MAIL"], ["ms", "MSG"], ["ig", "IG"], ["fb", "FB"], ["tt", "TT"], ["yt", "YT"], ["dc", "DC"], ["li", "IN"], ["web", "WEB"]];

  const pv = document.createElement("aside");
  pv.className = "pv"; pv.setAttribute("aria-label", "Live preview and progress");
  pv.innerHTML = `<div class="pv-top"><span class="pv-dot"></span>Live preview</div>
    <div class="pv-ph" id="pvPh"><div class="pv-av" id="pvAv">?</div><h3 id="pvName"></h3><p class="pv-sub" id="pvSub"></p><p id="pvLoc"></p><div class="pv-quick" id="pvQuick"></div><div class="pv-chips" id="pvChips"></div></div>
    <button type="button" class="pv-view" id="pvView">View profile <span aria-hidden="true">→</span></button>
    <div class="pv-meter"><div class="pv-ring" id="pvRing"><b id="pvPct">0%</b></div><div><strong id="pvMsg"></strong><span id="pvTip"></span></div></div>`;
  main.appendChild(pv);
  // Same action as the bottom button: save first, then open the profile
  $("#pvView").onclick = () => $("#view").click();

  const val = id => ($("#" + id) ? $("#" + id).value.trim() : "");
  function update() {
    if (!$("#name")) return;
    const photo = $("#pPrev") && !$("#pPrev").hidden ? $("#pPrev").src : "";
    const th = $("[data-th][aria-checked=true]"), c = THEME[th ? th.dataset.th : ""] || THEME[""];
    const ac = $("[data-ac][aria-checked=true]"), cu = $(".pk.custom[aria-checked=true] input");
    const accent = (ac && ac.dataset.ac) || (cu && cu.value) || c[1];
    const ph = $("#pvPh"); ph.style.setProperty("--pb", c[0]); ph.style.setProperty("--pa", accent); ph.style.setProperty("--pt", c[2]);
    const name = val("name");
    $("#pvName").textContent = name || "Your name";
    $("#pvSub").textContent = val("sub"); $("#pvLoc").textContent = val("loc");
    $("#pvAv").innerHTML = photo ? `<img src="${photo}" alt="">` : "";
    if (!photo) $("#pvAv").textContent = (name[0] || "?").toUpperCase();
    $("#pvQuick").innerHTML = LINKS.filter(([k]) => val(k)).map(([, t]) => `<span>${t}</span>`).join("");
    const chips = $$("[data-chips]").flatMap(i => i.value.split(",").map(x => x.trim()).filter(Boolean)).slice(0, 6);
    $("#pvChips").innerHTML = chips.map(t => `<span></span>`).join("");
    $$("#pvChips span").forEach((s, i) => s.textContent = chips[i]);

    const rows = $$(".form-section:not([hidden]) [data-f]").some(i => i.value.trim());
    const checks = [
      ["Add a photo", !!photo], ["Add your name", !!name], ["Write a headline", !!val("sub")], ["Add your location", !!val("loc")],
      ["Add a phone or email", !!(val("phone") || val("email"))], ["Add a social link", LINKS.slice(2).some(([k]) => val(k))],
      ["Write an intro slide", $$("textarea[id^=sl]").some(t => t.value.trim())], ["Add your interests or skills", chips.length > 0],
      ["Fill in a list section", rows], ["Add a photo, song or audio", !!($$(".gal-edit img").length || ($("[data-spot]") && $("[data-spot]").value.trim()) || $$(".audrow").length)]
    ];
    const done = checks.filter(x => x[1]).length, pct = done * 10, next = checks.find(x => !x[1]);
    $("#pvRing").style.setProperty("--p", pct); $("#pvPct").textContent = pct + "%";
    $("#pvMsg").textContent = pct === 100 ? "Profile complete" : pct >= 60 ? "Looking good" : "Getting started";
    $("#pvTip").textContent = next ? "Next: " + next[0].toLowerCase() : "Ready to publish";
  }

  function jump() {
    let j = $(".jump"); if (!j) { j = document.createElement("nav"); j.className = "jump"; j.setAttribute("aria-label", "Jump to section"); $("#tabs").after(j); }
    secs = $$(".form-section", form).filter(s => !s.hidden && $("h2", s));
    j.innerHTML = secs.map((s, i) => `<button type="button" data-i="${i}">${$("h2", s).textContent}</button>`).join("");
    j.onclick = e => { const b = e.target.closest("button"); if (b) secs[+b.dataset.i].scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" }); };
    // a normal mouse wheel also slides the bar sideways
    j.onwheel = e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && j.scrollWidth > j.clientWidth) { e.preventDefault(); j.scrollLeft += e.deltaY; } };
    spy(true);
  }

  let secs = [], current = -1, ticking = false;
  function spy(force) {
    const j = $(".jump"); if (!j || !secs.length) return;
    let n = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < 180) n = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) n = secs.length - 1;
    if (n === current && !force) return;
    current = n;
    $$("button", j).forEach((b, i) => { b.classList.toggle("on", i === n); b.setAttribute("aria-current", i === n); });
    const b = $$("button", j)[n];
    if (b) j.scrollTo({ left: b.offsetLeft - j.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
  }
  addEventListener("scroll", () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; spy(); }); }, { passive: true });

  function copyLink() {
    const p = $("#pubLink"); if (!p || $("#copyLink")) return;
    const b = document.createElement("button"); b.type = "button"; b.id = "copyLink"; b.className = "btn-sm"; b.textContent = "Copy link"; b.style.marginTop = "10px";
    b.onclick = async () => { const t = p.textContent; if (!/^Your link: /.test(t)) return; try { await navigator.clipboard.writeText(t.replace("Your link: ", "")); b.textContent = "Copied"; } catch { b.textContent = "Copy failed"; } setTimeout(() => b.textContent = "Copy link", 1500); };
    p.after(b);
  }

  const st = $("#status");
  if (st) new MutationObserver(() => { st.dataset.s = /Saving/.test(st.textContent) ? "saving" : "ok"; }).observe(st, { childList: true, characterData: true, subtree: true });

  let ready = false;
  const init = () => { if (ready || !$("#name")) return; ready = true; jump(); copyLink(); update(); };
  new MutationObserver(init).observe(form, { childList: true });
  init();
  form.addEventListener("input", update);
  form.addEventListener("click", () => setTimeout(() => { update(); if (ready) jump(); }, 0));
  form.addEventListener("change", () => setTimeout(update, 60));
})();
