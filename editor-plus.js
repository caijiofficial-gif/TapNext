// TapNext editor extras: live preview, completion ring, save dot, copy link.
// Runs after editor.js and only READS the form, so saving is untouched.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $(".editor-container"), form = $("#form");
  if (!main || !form) return;
  // Same colors as profile.css: [page background, accent, text]
  const PRO = /[?&]type=professional/.test(location.search);
  const THEME = { "": ["#0B0B0D", "#CDCFD6", "#F2F1EC"], light: ["#F8F3F4", "#A94F68", "#29151B"], dark: ["#0D0D10", "#E4E4EC", "#F2F2F5"], navy: ["#0B1630", "#8FB0FF", "#EAF0FF"], pink: ["#0D0D10", "#E9B5C2", "#F7ECEF"], green: ["#0B1F14", "#8FD4A6", "#EAF8EF"] };
  const LINKS = [["phone", "CALL"], ["email", "MAIL"], ["ms", "MSG"], ["ig", "IG"], ["fb", "FB"], ["tt", "TT"], ["yt", "YT"], ["dc", "DC"], ["li", "IN"], ["web", "WEB"]];

  const pv = document.createElement("aside");
  pv.className = "pv"; pv.setAttribute("aria-label", "Live preview and progress");
  pv.innerHTML = `<div class="pv-top"><span class="pv-dot"></span>Live preview</div>
    <div class="pv-ph" id="pvPh"><div class="pv-av" id="pvAv">?</div><h3 id="pvName"></h3><p class="pv-sub" id="pvSub"></p><p id="pvLoc"></p><div class="pv-quick" id="pvQuick"></div><div class="pv-chips" id="pvChips"></div></div>
    <div class="pv-meter"><div class="pv-ring" id="pvRing"><b id="pvPct">0%</b></div><div><strong id="pvMsg"></strong><span id="pvTip"></span></div></div>`;
  main.appendChild(pv);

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
      ["Fill in a list section", rows], ["Add a photo, song or audio", !!($$(".gal-edit img").length || $$("[data-spot]").some(i => i.value.trim()) || $$(".audrow").length)]
    ];
    const done = checks.filter(x => x[1]).length, pct = done * 10, next = checks.find(x => !x[1]);
    $("#pvRing").style.setProperty("--p", pct); $("#pvPct").textContent = pct + "%";
    $("#pvMsg").textContent = pct === 100 ? "Profile complete" : pct >= 60 ? "Looking good" : "Getting started";
    $("#pvTip").textContent = next ? "Next: " + next[0].toLowerCase() : "Ready to publish";
  }

  function copyLink() {
    const p = $("#pubLink"); if (!p || $("#copyLink")) return;
    const b = document.createElement("button"); b.type = "button"; b.id = "copyLink"; b.className = "btn-sm"; b.textContent = "Copy link"; b.style.marginTop = "10px";
    b.onclick = async () => { const t = p.textContent; if (!/^Your link: /.test(t)) return; try { await navigator.clipboard.writeText(t.replace("Your link: ", "")); b.textContent = "Copied"; } catch { b.textContent = "Copy failed"; } setTimeout(() => b.textContent = "Copy link", 1500); };
    p.after(b);
  }

  const st = $("#status");
  if (st) new MutationObserver(() => { st.dataset.s = /Saving/.test(st.textContent) ? "saving" : "ok"; }).observe(st, { childList: true, characterData: true, subtree: true });

  let ready = false;
  const init = () => { if (ready || !$("#name")) return; ready = true; copyLink(); update(); };
  new MutationObserver(init).observe(form, { childList: true });
  init();
  form.addEventListener("input", update);
  form.addEventListener("click", () => setTimeout(update, 0));
  form.addEventListener("change", () => setTimeout(update, 60));
})();

// National ID, front and back: PRIVATE. Kept only in this browser; never uploaded and never part of the public profile.
(() => {
  const form = document.getElementById("form");
  if (!form || !window.indexedDB) return;
  let owner = "device";
  const db = new Promise((ok, no) => { const q = indexedDB.open("tn_private", 1); q.onupgradeneeded = () => q.result.createObjectStore("id"); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  const run = async (mode, fn) => { const d = await db; return new Promise((ok, no) => { const t = d.transaction("id", mode), q = fn(t.objectStore("id")); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
  const who = (async () => { try { const s = (await window.sb.auth.getSession()).data.session; if (s) owner = s.user.id; } catch (e) {} })();
  const shrink = async file => {
    const im = await createImageBitmap(file), s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = im.width * s; c.height = im.height * s; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", .85);
  };
  const view = src => {
    const o = document.createElement("button"); o.type = "button"; o.className = "idp-view"; o.setAttribute("aria-label", "Close photo");
    const im = document.createElement("img"); im.src = src; im.alt = ""; o.append(im); o.onclick = () => o.remove(); document.body.append(o);
  };
  function side(box, key, label) {
    const el = document.createElement("div"); el.className = "idp-side";
    el.innerHTML = `<b>${label}</b><button type="button" class="idp-pic" aria-label="View ${label.toLowerCase()} photo"></button>
      <div class="idp-acts"><label class="btn-sm">Add photo<input type="file" accept="image/*" hidden></label><button type="button" class="btn-sm" data-x>Remove</button></div>`;
    box.append(el);
    const pic = el.querySelector(".idp-pic"), rm = el.querySelector("[data-x]"), inp = el.querySelector("input"), msg = box.parentElement.querySelector(".idp-msg");
    const k = () => owner + ":" + key;
    let src = "";
    const draw = v => { src = v || ""; pic.innerHTML = ""; if (src) { const im = document.createElement("img"); im.src = src; im.alt = label; pic.append(im); } else pic.textContent = "No photo yet"; rm.hidden = !src; };
    draw("");
    who.then(() => run("readonly", s => s.get(k()))).then(draw).catch(() => {});
    pic.onclick = () => { if (src) view(src); };
    inp.onchange = async () => {
      const f = inp.files[0]; inp.value = ""; if (!f) return;
      try { await who; const v = await shrink(f); await run("readwrite", s => s.put(v, k())); draw(v); msg.textContent = label + " saved on this device."; }
      catch (e) { msg.textContent = "Couldn't save that photo. Try a JPG or PNG."; }
    };
    rm.onclick = async () => { try { await run("readwrite", s => s.delete(k())); draw(""); msg.textContent = label + " removed."; } catch (e) { msg.textContent = "Couldn't remove it. Try again."; } };
  }
  function add() {
    const sec = [...form.querySelectorAll(".form-section")].find(s => { const h = s.querySelector("h2"); return h && h.textContent.trim() === "Emergency info"; });
    if (!sec || sec.querySelector(".idp")) return;
    const w = document.createElement("div"); w.className = "idp";
    w.innerHTML = `<h3>National ID photos</h3><p>Only for you. They never appear on your public profile and are saved on this device only.</p><div class="idp-grid"></div><p class="idp-msg" role="status"></p>`;
    ["click", "input", "change"].forEach(ev => w.addEventListener(ev, e => e.stopPropagation()));   // keep the profile autosave out of this
    sec.append(w);
    const g = w.querySelector(".idp-grid"); side(g, "front", "Front"); side(g, "back", "Back");
  }
  new MutationObserver(add).observe(form, { childList: true });
  add();
})();

// Birthday date picker, and "Upload QR photo" (for example a hotspot QR screenshot).
(() => {
  const form = document.getElementById("form");
  if (!form) return;
  const fire = el => el.dispatchEvent(new Event("input", { bubbles: true }));   // the editor's normal autosave picks it up
  const pad = n => String(n).padStart(2, "0"), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function birthday() {
    const old = [...form.querySelectorAll("input[data-kv]:not([type=hidden])")].find(i => i.labels[0] && i.labels[0].textContent.trim() === "Birthday");
    if (!old) return;
    const pick = document.createElement("input"), saved = old.value, d = new Date(saved);
    pick.type = "date"; pick.id = old.id + "d"; pick.max = iso(new Date()); pick.min = "1900-01-01";
    if (saved && !isNaN(d)) pick.value = iso(d);
    old.labels[0].htmlFor = pick.id; old.type = "hidden"; old.after(pick);
    if (saved && !pick.value) { const h = document.createElement("p"); h.className = "hint"; h.textContent = "Saved as “" + saved + "”. Pick the date to replace it."; pick.after(h); }
    pick.onchange = () => {   // saved as readable text, e.g. October 26, 2008
      old.value = pick.value ? new Date(pick.value + "T00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "";
      fire(old);
    };
  }
  function qr() {
    form.querySelectorAll(".erow input[data-f]").forEach(i => {   // show uploaded photos as a thumbnail, not a long link
      if (i.type === "hidden" || !i.value.startsWith("data:image/")) return;
      const im = document.createElement("img"); im.src = i.value; im.alt = "Your QR photo"; im.className = "qr-thumb";
      i.type = "hidden"; i.after(im);
    });
    form.querySelectorAll("[data-add]").forEach(add => {
      if (add.textContent.trim() !== "Add QR code" || add.parentElement.querySelector(".qr-up")) return;
      const sec = add.closest("section"), up = document.createElement("label");
      up.className = "add-btn qr-up"; up.innerHTML = `Upload QR photo<input type="file" accept="image/*" hidden>`;
      add.after(up);
      up.firstElementChild.onchange = async e => {
        e.stopPropagation();
        const f = e.target.files[0]; e.target.value = ""; if (!f) return;
        const src = await resize(f, 800, .85);
        if (!src) return alert("Couldn't read that photo. Try a JPG or PNG.");
        const empty = () => [...sec.querySelectorAll(".erow")].find(r => !r.querySelectorAll("[data-f]")[1].value);
        if (!empty()) add.click();
        const row = empty(); if (!row) return alert("You can add up to 3 QR codes. Remove one first.");
        const [label, link] = row.querySelectorAll("[data-f]");
        if (!label.value) label.value = "My QR code";
        link.value = src; fire(link); qr();
      };
    });
  }
  const run = () => { birthday(); qr(); };
  new MutationObserver(run).observe(form, { childList: true, subtree: true });
  run();
})();
