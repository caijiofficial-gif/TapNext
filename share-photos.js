// Share up to 3 photos. Editor: add and remove. Profile page: view and save to the phone.
(async () => {
  const q = new URLSearchParams(location.search);
  if (!window.sb || q.has("preview") || window.name === "tn-preview") return;   // not inside the editor's live preview
  const BUCKET = "shared", SLOTS = [1, 2, 3], U = q.get("u");
  const editing = !!document.getElementById("form");
  const store = () => window.sb.storage.from(BUCKET);
  const url = p => `${store().getPublicUrl(p.path).data.publicUrl}?v=${Date.parse(p.updated_at) || 0}`;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const button = (cls, text) => { const b = el("button", cls, text); b.type = "button"; return b; };

  const css = el("style");
  css.textContent = `
.sp-box{margin:20px 0;padding:18px;border:1px solid #ffffff22;border-radius:18px;background:#111115;color:#fff;font-family:Figtree,system-ui,sans-serif}
.sp-box h2,.sp-sheet h2{margin:0 0 6px;font-size:18px;color:#fff}
.sp-box p,.sp-sheet p{margin:0 0 14px;font-size:13px;color:#b9b9c2}
.sp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.sp-slot{position:relative;aspect-ratio:1;border-radius:14px;overflow:hidden;border:1px dashed #ffffff44;display:grid;place-items:center;background:none;color:#fff;font-size:28px;padding:0;cursor:pointer}
.sp-slot img{width:100%;height:100%;object-fit:cover}
.sp-slot button{position:absolute;top:6px;right:6px;width:32px;height:32px;border-radius:50%;border:0;background:#000b;color:#fff;font-size:18px;cursor:pointer}
.sp-card{display:flex;align-items:center;gap:14px;width:100%;margin:0 0 12px;padding:14px 16px;border:1px solid var(--line,#ffffff1f);border-radius:18px;background:var(--p2,#17171c);color:var(--ink,#fff);font-family:Figtree,system-ui,sans-serif;text-align:left;cursor:pointer}
#tp .sp-card{margin:0}
.sp-card:hover,.sp-card:focus-visible{border-color:var(--ac,#fff)}
.sp-thumbs{display:flex;flex:none}
.sp-thumbs img{width:48px;height:48px;object-fit:cover;border-radius:12px;border:2px solid var(--p2,#17171c)}
.sp-thumbs img+img{margin-left:-20px}
.sp-card b{display:block;font-size:15px}.sp-card small{display:block;margin-top:2px;font-size:12px;opacity:.65}
.sp-card i{margin-left:auto;width:9px;height:9px;flex:none;border-top:2px solid;border-right:2px solid;transform:rotate(45deg);opacity:.6}
.sp-sheet{position:fixed;inset:0;z-index:55;overflow-y:auto;background:#09090bf5;color:#fff;font-family:Figtree,system-ui,sans-serif;padding:24px 16px 40px}
.sp-sheet>div{max-width:430px;margin:0 auto;display:grid;gap:12px}
.sp-sheet img{width:100%;border-radius:16px}
.sp-btn{width:100%;min-height:50px;border-radius:50px;border:1px solid #fff5;background:none;color:#fff;font:700 15px Figtree,system-ui,sans-serif;cursor:pointer}
.sp-main{background:#fff;color:#111}
.sp-btn:disabled{opacity:.5}
[hidden].sp-sheet{display:none}`;
  document.head.append(css);

  let me = null;
  try { me = (await window.sb.auth.getSession()).data.session?.user.id || null; } catch {}
  async function mine() {
    const { data, error } = await store().list(me);
    if (error) throw error;
    return data.filter(f => /^[123]\.jpg$/.test(f.name)).map(f => ({ path: `${me}/${f.name}`, updated_at: f.updated_at }));
  }

  // ---------- editor ----------
  if (editing) {
    const box = el("section", "sp-box");
    box.append(el("h2", "", "Share photos"), el("p", "", "Add 1 to 3 photos. Anyone who taps your card or has your link can see and save them, so don't add private photos."));
    const grid = el("div", "sp-grid"), note = el("p");
    note.setAttribute("role", "status"); note.style.margin = "12px 0 0";
    const pick = el("input"); pick.type = "file"; pick.accept = "image/*"; pick.multiple = true; pick.hidden = true;
    box.append(grid, note, pick);
    document.getElementById("form").after(box);
    // its own tab, apart from Student, Gamer and Athlete, because the photos are shared by all of them
    const cats = document.querySelector(".pr-tabs");
    if (cats) {
      const row = el("div", "sp-navrow"), own = el("nav", "sp-own"), tab = button("", "Share photos");
      own.setAttribute("aria-label", "Share photos"); tab.setAttribute("aria-pressed", "false"); own.append(tab);
      cats.before(row); row.append(cats, own);
      const open = on => { document.body.classList.toggle("sp-page", on); tab.setAttribute("aria-pressed", on); };
      tab.onclick = () => open(true);
      cats.addEventListener("click", e => { if (e.target.closest("button")) open(false); });
      css.textContent += `
.sp-navrow{order:-2;position:sticky;top:8px;z-index:25;display:flex;flex-wrap:wrap;gap:12px;margin:0 0 20px}
.sp-navrow .pr-tabs{position:static;flex:1 1 300px;margin:0}
.sp-own{display:flex;flex:1 0 auto;max-width:100%;padding:6px;border-radius:50px;background:rgba(10,10,12,.88);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(14px)}
.sp-own button{flex:1;min-height:48px;padding:0 22px;border:0;border-radius:50px;background:none;color:#B9B9C2;font:700 14px Figtree,system-ui,sans-serif;cursor:pointer}
.sp-own button[aria-pressed=true]{background:#fff;color:#111}
body:not(.sp-page) .editor-container>.sp-box{display:none}
body.sp-page .editor-container>:not(.editor-heading,.sp-navrow,.sp-box),body.sp-page .lp-open{display:none!important}
body.sp-page .editor-container>.sp-box{margin-top:0;align-self:start}
body.sp-page .pr-tabs button[aria-pressed=true]{color:#B9B9C2;border-color:transparent;background:none}`;
    }
    if (!me) { note.textContent = "Sign in to add photos."; return; }

    let photos = [], busy = false;
    const draw = () => grid.replaceChildren(...SLOTS.map(n => {
      const p = photos.find(x => x.path.endsWith(`/${n}.jpg`));
      if (!p) { const b = button("sp-slot", "+"); b.setAttribute("aria-label", "Add photo"); b.onclick = () => !busy && pick.click(); return b; }
      const slot = el("div", "sp-slot"), img = el("img"), x = button("", "×");
      img.src = url(p); img.alt = `Shared photo ${n}`; x.setAttribute("aria-label", `Remove photo ${n}`);
      x.onclick = async () => {
        if (busy || !confirm("Remove this photo?")) return;
        busy = true; note.textContent = "Removing…";
        const { error } = await store().remove([p.path]);
        await refresh(error ? "Could not remove. Try again." : "Photo removed");
        busy = false;
      };
      slot.append(img, x); return slot;
    }));
    async function refresh(message) {
      try { photos = await mine(); note.textContent = message || ""; }
      catch { note.textContent = "Could not load photos. Did you run share-photos.sql?"; }
      draw();
    }
    // make phone photos smaller before upload
    function shrink(file) {
      return new Promise((ok, no) => {
        const img = new Image(), src = URL.createObjectURL(file);
        img.onerror = () => { URL.revokeObjectURL(src); no(new Error("unreadable")); };
        img.onload = () => {
          const k = Math.min(1, 2000 / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(src);
          c.toBlob(b => b ? ok(b) : no(new Error("unreadable")), "image/jpeg", .88);
        };
        img.src = src;
      });
    }
    pick.onchange = async () => {
      const files = [...pick.files]; pick.value = "";
      const free = SLOTS.filter(n => !photos.some(p => p.path.endsWith(`/${n}.jpg`)));
      if (!files.length) return;
      busy = true;
      let done = 0, failed = "";
      for (const file of files.slice(0, free.length)) {
        note.textContent = "Uploading…";
        try {
          const { error } = await store().upload(`${me}/${free[done]}.jpg`, await shrink(file), { contentType: "image/jpeg", upsert: true });
          if (error) throw error;
          done++;
        } catch (e) { console.error(e); failed = e.message === "unreadable" ? "this browser cannot open that file" : e.message || "unknown error"; }
      }
      await refresh(failed ? `Upload failed: ${failed}` : files.length > free.length ? "Only 3 photos allowed, so the extra ones were skipped." : "Saved");
      busy = false;
    };
    await refresh();
    return;
  }

  // ---------- profile page ----------
  let photos = [];
  try {
    if (U) { const { data, error } = await window.sb.rpc("shared_photos", { p_slug: U }); if (error) throw error; photos = data || []; }
    else if (me) photos = await mine();
  } catch { return; }
  if (!photos.length) return;

  const sheet = el("div", "sp-sheet"), inner = el("div"), card = button("sp-card");
  const thumbs = el("span", "sp-thumbs"), label = el("span");
  photos.forEach(p => { const t = el("img"); t.src = url(p); t.alt = ""; thumbs.append(t); });
  label.append(el("b", "", "Shared photos"), el("small", "", `${photos.length} ${photos.length > 1 ? "photos" : "photo"} · View and save`));
  card.append(thumbs, label, el("i"));
  sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", "Shared photos");
  inner.append(el("h2", "", "Photos for you"), el("p", "", "Save them to your phone."));
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const files = [], saves = [];
  function download(file) {
    const a = el("a"), src = URL.createObjectURL(file);
    a.href = src; a.download = file.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(src), 4000);
  }
  async function save(list) {
    // iPhone: the share menu has "Save Image". Others: download straight to the phone.
    if (ios && navigator.canShare && navigator.canShare({ files: list })) {
      try { await navigator.share({ files: list }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    list.forEach((f, i) => setTimeout(() => download(f), i * 600));
  }
  const all = button("sp-btn sp-main", "Loading photos…"); all.disabled = true;
  photos.forEach((p, i) => {
    const img = el("img"), b = button("sp-btn", "Save this photo");
    img.src = url(p); img.alt = `Shared photo ${i + 1}`; b.disabled = true;
    b.onclick = () => save([files[i]]);
    saves.push(b); inner.append(img, b);
  });
  const close = button("sp-btn", "View profile");
  inner.children[1].after(all); inner.append(close); sheet.append(inner);
  const show = on => { sheet.hidden = !on; document.body.style.overflow = on ? "hidden" : ""; };
  card.onclick = () => show(true); close.onclick = () => show(false);
  addEventListener("keydown", e => { if (e.key === "Escape") show(false); });
  document.body.append(sheet);
  // Sits at the top of the profile details. The app-style page redraws itself, so put it back when that happens.
  function place() {
    const main = document.body.classList.contains("tp-on") && document.querySelector("#tp main");
    if (main) { if (card.parentElement !== main) main.prepend(card); return; }
    const acc = document.getElementById("acc");
    if (acc && card.nextElementSibling !== acc) acc.before(card);
  }
  new MutationObserver(place).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  place();
  show(!!U);   // a tapped card opens the photos right away

  // load the files first, so the save buttons respond on the first tap
  await Promise.all(photos.map(async (p, i) => {
    try {
      const r = await fetch(url(p)); if (!r.ok) return;
      files[i] = new File([await r.blob()], `tapnext-photo-${i + 1}.jpg`, { type: "image/jpeg" });
      saves[i].disabled = false;
    } catch {}
  }));
  const ready = files.filter(Boolean);
  all.textContent = ready.length ? (ready.length > 1 ? `Save all ${ready.length} photos` : "Save photo") : "Could not load. Check your internet.";
  all.disabled = !ready.length; all.onclick = () => save(ready);
})();
