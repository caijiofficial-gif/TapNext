// TapNext Personal design studio. Each category keeps its own look and section layout.
// Editor: the controls. Profile page: applies the saved design. Professional is never touched.
(() => {
  const onEditor = !!document.getElementById("form");
  if (typeof type === "undefined" || (onEditor && type !== "personal")) return;
  const local = location.protocol === "file:", TARGET = local ? "*" : window.origin, same = e => local || e.origin === window.origin;
  const q = new URLSearchParams(location.search), U = q.get("u"), preview = q.has("preview") || window.name === "tn-preview";
  const CATS = ["student", "gamer", "athlete"], NAME = { student: "Student", gamer: "Gamer", athlete: "Athlete" };
  const el = (tag, attrs = {}, ...kids) => { const n = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => k in n ? n[k] = v : n.setAttribute(k, v)); n.append(...kids); return n; };
  const button = (text, onclick, cls = "ds-btn") => el("button", { type: "button", textContent: text, onclick, className: cls });

  // ---------- design model ----------
  const FONTS = ["Figtree", "Bricolage Grotesque", "Poppins", "Space Grotesk", "Playfair Display", "JetBrains Mono", "System"];
  const theme = (primary, secondary, accent, bg, text, card, border, extra = {}) => ({ primary, secondary, accent, bg, text, card, border, button: primary, icon: primary,
    gradient: false, bg2: secondary, angle: 160, image: "", dim: 55, font: "Figtree", size: 100, radius: 18, shadow: 20, glow: 25, opacity: 100, blur: 0, ...extra });
  const PRESETS = {
    "Neon Lime": theme("#B6E83A", "#3F6B12", "#E4FF8A", "#0B0D09", "#F4F7EC", "#161A12", "#2C3420"),
    "Electric Purple": theme("#9D6BFF", "#4B1FA8", "#D2B8FF", "#0C0913", "#F3EEFF", "#17122A", "#31264F", { glow: 45 }),
    "Sky Blue": theme("#56C2FF", "#1565A8", "#B5E5FF", "#071018", "#EEF8FF", "#0F1C28", "#21384C"),
    "Midnight": theme("#7C9CFF", "#1C2A66", "#B8C6FF", "#05070F", "#E8ECFA", "#0E1324", "#1F2942", { gradient: true, bg2: "#111A3A" }),
    "Monochrome": theme("#F2F2F2", "#555555", "#CCCCCC", "#0A0A0A", "#F5F5F5", "#161616", "#333333", { glow: 0 }),
    "Minimal": theme("#222222", "#BBBBBB", "#555555", "#F7F6F2", "#181818", "#FFFFFF", "#E2E0D8", { glow: 0, shadow: 8, radius: 10 }),
    "Cyberpunk": theme("#FCEE0A", "#FF2A93", "#00F0FF", "#0D0221", "#F5F3FF", "#1B0B3A", "#FF2A93", { font: "Space Grotesk", radius: 4, glow: 60, gradient: true, bg2: "#2B0A3D" }),
    "Glass": theme("#FFFFFF", "#6E7FF3", "#BFD0FF", "#111A33", "#FFFFFF", "#FFFFFF", "#FFFFFF", { opacity: 12, blur: 18, radius: 24, gradient: true, bg2: "#3B2160", icon: "#FFFFFF", button: "#FFFFFF" })
  };
  const START = { athlete: "Neon Lime", gamer: "Electric Purple", student: "Sky Blue" };
  const hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d;
  const num = (v, lo, hi, d) => Number.isFinite(+v) && v !== "" && v !== null ? Math.min(hi, Math.max(lo, +v)) : d;
  const media = v => typeof SUPABASE_URL === "string" && String(v || "").startsWith(SUPABASE_URL + "/storage/v1/object/public/design/") && !/["\\()\s]/.test(v) ? v : "";
  function cleanStyle(s, base) {
    const o = { ...base };
    ["primary", "secondary", "accent", "bg", "text", "card", "border", "button", "icon", "bg2"].forEach(k => o[k] = hex(s?.[k], base[k]));
    [["angle", 0, 360], ["dim", 0, 90], ["size", 85, 125], ["radius", 0, 32], ["shadow", 0, 100], ["glow", 0, 100], ["opacity", 8, 100], ["blur", 0, 30]].forEach(([k, a, b]) => o[k] = num(s?.[k], a, b, base[k]));
    o.gradient = s ? !!s.gradient : base.gradient; o.font = FONTS.includes(s?.font) ? s.font : base.font; o.image = media(s?.image);
    return o;
  }
  function clean(d) {
    const out = { cats: {} };
    CATS.forEach(c => {
      const x = d?.cats?.[c] || {}, base = PRESETS[START[c]];
      out.cats[c] = {
        preset: PRESETS[x.preset] || x.preset === "Custom" ? x.preset : START[c],
        style: cleanStyle(x.style, base), custom: x.custom ? cleanStyle(x.custom, base) : null,
        order: Array.isArray(x.order) ? x.order.filter(k => typeof k === "string").slice(0, 60) : [],
        meta: x.meta && typeof x.meta === "object" ? x.meta : {},
        extra: (Array.isArray(x.extra) ? x.extra : []).slice(0, 8).map(e => ({ id: String(e.id || "").replace(/\W/g, ""), title: String(e.title || "").slice(0, 60), text: String(e.text || "").slice(0, 600), image: media(e.image), video: media(e.video) || (/^https?:\/\//i.test(e.video) ? String(e.video) : "") }))
      };
    });
    return out;
  }

  // ---------- apply to the profile page ----------
  const rgba = (h, a) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(",")},${a})`;
  const onColor = h => 0.299 * parseInt(h.slice(1, 3), 16) + 0.587 * parseInt(h.slice(3, 5), 16) + 0.114 * parseInt(h.slice(5, 7), 16) > 150 ? "#101014" : "#ffffff";
  function fontLink(name) {
    if (name === "System" || document.querySelector(`link[data-font="${name}"]`)) return;
    document.head.append(el("link", { rel: "stylesheet", href: `https://fonts.googleapis.com/css2?family=${name.replace(/ /g, "+")}:wght@400;700&display=swap`, "data-font": name }));
  }
  const BOXES = ".tp-stats,.tp-card,.tp-medal,details,.tp-links a,.tp-custom,.sp-card";
  const pageCss = `
#tp.ds{--shadow:0 8px 24px rgba(0,0,0,var(--sh));--gl:0 0 var(--gr) color-mix(in srgb,var(--ac) 45%,transparent);font-family:var(--font)}
#tp.ds :is(h1,h2,p,b,small,span,select,button,a,summary,blockquote){font-family:var(--font)}
#tp.ds main,#tp.ds .tp-id,#tp.ds .tp-loc{zoom:var(--zoom)}
#tp.ds :is(${BOXES}){background:var(--box);border-color:var(--line);border-radius:var(--rad);box-shadow:var(--shadow),var(--gl);backdrop-filter:blur(var(--blr));-webkit-backdrop-filter:blur(var(--blr));color:var(--ink)}
#tp.ds :is(.tp-tags span,.tp-video,.gal img,.tp-game){border-radius:var(--rad)}
#tp.ds :is(.tp-card,.tp-stats,summary,.tp-medal) svg{color:var(--icon)}
#tp.ds h2{border-left:3px solid var(--accent2);padding-left:10px}
#tp.ds .tp-nav .tp-plus,#tp.ds .tp-empty span{background:var(--btn);border-color:var(--btn);color:var(--on)}
#tp.ds .tp-hero{background:radial-gradient(circle at 75% 25%,color-mix(in srgb,var(--sec) 75%,transparent),transparent 60%),var(--p)}
#tp .tp-hl>*:not(h2){outline:2px solid var(--ac);outline-offset:-2px}
#tp.ds .tp-plain :is(${BOXES}){background:none;border-color:transparent;box-shadow:none}
.tp-custom{padding:14px 16px;border:1px solid var(--line);border-radius:18px;display:grid;gap:10px;overflow-wrap:anywhere;white-space:pre-line}
.tp-custom :is(img,video,iframe){width:100%;border-radius:12px;border:0}.tp-custom iframe{aspect-ratio:16/9}`;
  function customNode(e) {
    const box = el("div", { className: "tp-custom" });
    if (e.text) box.append(el("div", { textContent: e.text }));
    if (e.image) box.append(el("img", { src: e.image, alt: "" }));
    const yt = typeof ytId === "function" && ytId(e.video);
    if (yt) box.append(el("iframe", { src: `https://www.youtube-nocookie.com/embed/${yt}`, title: e.title || "Video", allowfullscreen: "", loading: "lazy" }));
    else if (media(e.video)) box.append(el("video", { src: e.video, controls: true, playsInline: true, preload: "metadata" }));
    else if (e.video) box.append(el("a", { href: e.video, target: "_blank", rel: "noopener", textContent: "Watch video" }));
    return box;
  }
  function apply(page, c, data) {
    const d = data.cats[c]; if (!d) return;
    const s = d.style, font = s.font === "System" ? "system-ui,sans-serif" : `'${s.font}',system-ui,sans-serif`;
    fontLink(s.font);
    page.classList.add("ds");
    const vars = { "--p": s.bg, "--p2": s.card, "--ink": s.text, "--dim": rgba(s.text, .65), "--line": rgba(s.border, s.opacity < 40 ? .28 : 1), "--ac": s.primary, "--sec": s.secondary, "--accent2": s.accent,
      "--btn": s.button, "--on": onColor(s.button), "--icon": s.icon, "--box": rgba(s.card, s.opacity / 100), "--rad": s.radius + "px", "--sh": s.shadow / 140, "--gr": s.glow / 3 + "px", "--blr": s.blur + "px", "--font": font, "--zoom": s.size / 100 };
    Object.entries(vars).forEach(([k, v]) => page.style.setProperty(k, v));
    const base = s.gradient ? `linear-gradient(${s.angle}deg,${s.bg},${s.bg2})` : s.bg;
    page.style.background = s.image ? `linear-gradient(${rgba(s.bg, s.dim / 100)},${rgba(s.bg, s.dim / 100)}),url("${s.image}") center/cover, ${s.bg}` : base;
    document.body.style.background = s.bg;

    const main = page.querySelector("main"); if (!main) return;
    main.querySelectorAll(".tp-sec[data-k^='c:']").forEach(n => n.remove());
    d.extra.forEach(e => {
      const sec = el("section", { className: "tp-sec" }); sec.dataset.k = "c:" + e.id;
      sec.append(el("h2", { textContent: e.title || "New section" }), customNode(e));
      main.append(sec);
    });
    const secs = [...main.querySelectorAll(":scope > .tp-sec")], at = k => { const i = d.order.indexOf(k); return i < 0 ? 999 : i; };
    const end = main.querySelector(".tp-community");
    secs.sort((a, b) => at(a.dataset.k) - at(b.dataset.k)).forEach(sec => {
      const m = d.meta[sec.dataset.k] || {};
      sec.hidden = !!m.hide; sec.style.display = m.hide ? "none" : "";
      sec.classList.toggle("tp-hl", m.look === "highlight"); sec.classList.toggle("tp-plain", m.look === "plain");
      let h = sec.querySelector(":scope > h2");
      if (h && h.dataset.orig === undefined) h.dataset.orig = h.textContent;
      if (m.title) { if (!h) { h = el("h2"); h.dataset.orig = ""; sec.prepend(h); } h.textContent = String(m.title).slice(0, 60); }
      else if (h && !sec.dataset.k.startsWith("c:")) { if (h.dataset.orig) h.textContent = h.dataset.orig; else h.remove(); }
      main.insertBefore(sec, end);
    });
  }

  if (!onEditor) {
    document.head.append(el("style", { textContent: pageCss }));
    let data = null, last = null;
    const run = () => { if (data && last && type === "personal" && document.body.classList.contains("tp-on")) apply(last.page, last.cat, data); };
    document.addEventListener("tp:draw", e => { last = e.detail; run(); });
    if (preview && window.parent !== window) {
      addEventListener("message", e => { if (same(e) && e.source === parent && e.data?.tnDesign) { data = clean(e.data.tnDesign); run(); } });
      return;
    }
    (async () => {
      try {
        if (U) { const r = await window.sb.rpc("shared_design", { p_slug: U }); if (r.error) throw r.error; data = clean(r.data); }
        else {
          const me = (await window.sb.auth.getSession()).data.session?.user.id;
          const r = me ? await window.sb.from("profile_designs").select("data").eq("owner_id", me).maybeSingle() : null;
          data = clean(r?.data?.data);
        }
        run();
      } catch (e) { console.error("Design not loaded", e); }
    })();
    return;
  }

  // ---------- editor ----------
  const form = document.getElementById("form");
  document.head.append(el("style", { textContent: `
#colorsSec{display:none!important}
.ds-box{margin:0 0 20px;padding:18px;border:1px solid #ffffff22;border-radius:18px;background:#111115;color:#fff;font-family:Figtree,system-ui,sans-serif}
.ds-box[hidden]{display:none}
body.ds-open .lp:not(.lp-full),body.ds-open .lp-open{display:none}
.ds-split{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:18px;align-items:start}
.ds-pv{position:sticky;top:80px;display:grid;gap:6px;justify-items:center;font-size:12px;color:#b9b9c2}
.ds-phone{overflow:hidden;border-radius:28px;border:1px solid #ffffff44;background:#0a0a0c}
.ds-phone iframe{width:390px;height:780px;border:0;transform-origin:0 0;display:block}
@media(max-width:799px){.ds-split{grid-template-columns:minmax(0,1fr)}.ds-pv{order:-1;z-index:5;background:#111115;padding:6px 0;top:70px}}
.ds-box h2{margin:0;font-size:18px;color:#fff}.ds-box h3{margin:18px 0 10px;font-size:14px}
.ds-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ds-btn{min-height:40px;padding:0 14px;border-radius:50px;border:1px solid #ffffff33;background:none;color:#fff;font:600 13px Figtree,sans-serif;cursor:pointer}
.ds-btn[aria-pressed=true]{background:#fff;color:#111}.ds-btn:disabled{opacity:.35}
.ds-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
.ds-box label.ds-f{display:grid;gap:6px;font-size:12px;color:#c9c9d1}
.ds-box input[type=color]{width:44px;height:40px;padding:2px;border:0;background:none;flex:none}
.ds-box :is(input[type=text],select,textarea){min-height:40px;min-width:0;width:100%;padding:8px 10px;border-radius:10px;border:1px solid #ffffff33;background:#0b0b0d;color:#fff;font:14px Figtree,sans-serif;margin:0}
.ds-box input[type=range]{width:100%;padding:0;border:0;background:none}
.ds-sec{display:grid;gap:8px;padding:10px;margin-bottom:8px;border:1px solid #ffffff22;border-radius:14px;background:#17171c}
.ds-grip{cursor:grab;touch-action:none;font-size:20px;padding:0 6px;user-select:none}` }));

  const state = { data: clean(null), me: null };
  let history = [], step = 0, saveTimer, histTimer, tab = "Theme", ready = false;
  const panel = el("section", { className: "ds-box" }), body = el("div"), note = el("p", { role: "status" });
  const undoB = button("↶ Undo", () => travel(-1)), redoB = button("↷ Redo", () => travel(1));
  const head = el("h2"), tabs = el("div", { className: "ds-row" });
  const TABS = ["Theme", "Colors", "Background", "Text & shape", "Sections"];
  tabs.style.margin = "12px 0"; note.style.cssText = "margin:12px 0 0;font-size:12px;color:#b9b9c2";
  // its own phone preview, right beside the controls, so every change is visible
  const phone = el("div", { className: "ds-phone" }), pv = el("div", { className: "ds-pv" }, el("small", { textContent: "Live view" }), phone);
  const controls = el("div", {}, body, el("div", { className: "ds-row", style: "margin-top:16px" }, undoB, redoB, button("Reset design", reset), button("Save changes", () => save())), note);
  panel.append(head, tabs, el("div", { className: "ds-split" }, controls, pv));
  let view = null;
  function fit() {
    const k = (matchMedia("(min-width:800px)").matches ? 280 : 180) / 390;
    Object.assign(phone.style, { width: 390 * k + "px", height: 780 * k + "px" });
    if (view) view.style.transform = `scale(${k})`;
  }
  addEventListener("resize", fit);
  form.before(panel);
  // only shown in the "Style & publish" group of the editor
  const groups = document.querySelector(".pr-groups");
  if (groups) {
    const only = () => {
      panel.hidden = groups.querySelector('[data-g="3"]')?.getAttribute("aria-pressed") !== "true";
      document.body.classList.toggle("ds-open", !panel.hidden);
      if (!panel.hidden && !view) {   // load it the first time it is needed
        view = el("iframe", { title: "Live view of your profile" });
        const frame = view;
        frame.name = "tn-preview";
  (location.protocol === "file:" ? Promise.reject() : fetch("profile.html")).then(r => { if (!r.ok) throw 0; return r.text(); })
    .then(t => { frame.srcdoc = t; }).catch(() => { frame.src = "profile.html?type=personal&preview=1"; });
        phone.append(view); fit();
      }
    };
    new MutationObserver(only).observe(groups, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
    only();
  }

  const cat = () => CATS.includes(category) ? category : "student";
  const cur = () => state.data.cats[cat()];
  const key = () => "tn_design_" + state.me;
  function send() {
    document.querySelector(".lp iframe")?.contentWindow.postMessage({ tnDesign: state.data }, TARGET);
    view?.contentWindow?.postMessage({ tnDesign: state.data }, TARGET);
  }
  function sendInfo() { if (view && document.getElementById("name")) view.contentWindow.postMessage({ tnPreview: collect() }, TARGET); }
  addEventListener("message", e => {
    if (!same(e)) return;
    if (view && e.source === view.contentWindow) {
      if (e.data?.tnReady) sendInfo();
      else if (e.data?.tnCat) document.querySelector(`.pr-tabs [data-c="${CSS.escape(e.data.tnCat)}"]`)?.click();
    }
    if (e.data?.tnReady || e.data?.tnCat) send();
  });
  let infoTimer;
  const later = () => { clearTimeout(infoTimer); infoTimer = setTimeout(sendInfo, 150); };
  new MutationObserver(later).observe(document.getElementById("status"), { childList: true, characterData: true, subtree: true });
  form.addEventListener("input", later);

  function change(redraw) {
    send();
    try { localStorage.setItem(key(), JSON.stringify({ at: Date.now(), data: state.data })); } catch {}
    note.textContent = "Saving design…";
    clearTimeout(saveTimer); saveTimer = setTimeout(save, 800);
    clearTimeout(histTimer); histTimer = setTimeout(record, 350);
    if (redraw) draw();
  }
  function record() {
    clearTimeout(histTimer); histTimer = 0;
    const now = JSON.stringify(state.data);
    if (now === history[step]) return;
    history = history.slice(0, step + 1); history.push(now); if (history.length > 40) history.shift();
    step = history.length - 1; arrows();
  }
  const arrows = () => { undoB.disabled = step <= 0; redoB.disabled = step >= history.length - 1; };
  function travel(n) {
    if (histTimer) record();
    if (!history[step + n]) return;
    step += n; state.data = clean(JSON.parse(history[step]));
    change(true); clearTimeout(histTimer); histTimer = 0; arrows();
  }
  async function save() {
    clearTimeout(saveTimer);
    if (!state.me || !ready) return;
    const { error } = await window.sb.from("profile_designs").upsert({ owner_id: state.me, data: state.data, updated_at: new Date().toISOString() });
    note.textContent = error ? `Design kept on this device only: ${error.message}` : "Design saved online";
  }
  function reset() {
    if (!confirm(`Reset the ${NAME[cat()]} design to ${START[cat()]}? Your profile information and sections stay.`)) return;
    const d = cur(); d.preset = START[cat()]; d.style = { ...PRESETS[START[cat()]] }; change(true);
  }
  function set(k, v, redraw) { const d = cur(); d.style[k] = v; d.preset = "Custom"; d.custom = { ...d.style }; change(redraw); }

  const field = (label, ...kids) => el("label", { className: "ds-f" }, label, ...kids);
  function color(label, k) {
    const pick = el("input", { type: "color", value: cur().style[k], "aria-label": label + " picker" });
    const text = el("input", { type: "text", value: cur().style[k], maxLength: 7, "aria-label": label + " HEX" });
    pick.oninput = () => { text.value = pick.value; set(k, pick.value); };
    text.onchange = () => { let v = text.value.trim(); if (v[0] !== "#") v = "#" + v; if (hex(v, "")) { pick.value = v; text.value = v; set(k, v); } else text.value = cur().style[k]; };
    const row = el("div", { className: "ds-row", style: "flex-wrap:nowrap" }, pick, text);
    return el("div", { className: "ds-f", style: "display:grid;gap:6px;font-size:12px;color:#c9c9d1" }, label, row);
  }
  function range(label, k, min, max, unit) {
    const out = el("span", { textContent: `${label}: ${cur().style[k]}${unit}` });
    const input = el("input", { type: "range", min, max, value: cur().style[k], "aria-label": label });
    input.oninput = () => { out.textContent = `${label}: ${input.value}${unit}`; set(k, +input.value); };
    return field(out, input);
  }
  async function upload(file, video) {
    if (!state.me) throw new Error("Sign in to upload");
    let blob = file, ext = "jpg";
    if (video) {
      if (file.size > 30 * 1024 * 1024) throw new Error("Video is over 30 MB");
      ext = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" }[file.type]; if (!ext) throw new Error("Use an MP4, WEBM or MOV video");
    } else {
      const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = el("canvas", { width: img.width * k, height: img.height * k });
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", .82));
    }
    const path = `${state.me}/${Date.now()}.${ext}`, store = window.sb.storage.from("design");
    const { error } = await store.upload(path, blob, { contentType: video ? file.type : "image/jpeg" });
    if (error) throw error;
    return store.getPublicUrl(path).data.publicUrl;
  }
  function uploader(label, video, done) {
    const input = el("input", { type: "file", accept: video ? "video/mp4,video/webm,video/quicktime" : "image/*", hidden: true });
    const b = button(label, () => input.click());
    input.onchange = async () => {
      const f = input.files[0]; if (!f) return;
      note.textContent = "Uploading…";
      try { done(await upload(f, video)); } catch (e) { note.textContent = "Upload failed: " + e.message; }
    };
    return el("span", {}, b, input);
  }

  // every section a category can show, with the form heading where its information is typed
  function sections(c) {
    const n = NAME[c];
    const list = [["quote", "Motto", n + " motto"], ["interests", "Interests", "Hobbies and interests"], ["stats", "Statistics", n + " stats"],
      ["achievements", "Achievements", { student: "Certificates and achievements", gamer: "Gaming achievements", athlete: "Records and results" }[c]],
      ...(c === "gamer" ? [["games", "Favorite games", "Favorite games"], ["status", "Status and recent activity", "Gaming profile"], ["team", "Team or clan", "Gaming profile"]] : []),
      ["links", c === "gamer" ? "Streaming and socials" : "Connect", "Links"], ["highlights", "Highlight videos", c === "gamer" ? "Gaming highlights" : "Videos"], ["goal", "Goal", n + " motto"],
      ...(c === "gamer" ? [] : [["skills", c === "athlete" ? "Athletic interests" : "Skills and technologies", c === "athlete" ? "Athletic interests" : "Talents and skills"]]),
      ...(c === "student" ? [["projects", "Projects and portfolio", "School projects and creative work"]] : []),
      ["gallery", "Gallery", "Gallery"], ["about", "About me", "Intro slides"], ["birthday", "Birthday and hometown", "About me"],
      ...[c === "student" ? "School" : c === "athlete" ? "Athlete profile" : null, "Payment accounts", "Music", "QR codes", "Voice or song", "Emergency info", "Featured highlights"].filter(x => x && x !== "Featured highlights").map(t => ["x:" + t, t, t]),
      ["today", "Today (my tools)", ""], ...state.data.cats[c].extra.map(e => ["c:" + e.id, e.title || "New section", ""])];
    const order = state.data.cats[c].order, at = k => { const i = order.indexOf(k); return i < 0 ? 999 : i; };
    return list.sort((a, b) => at(a[0]) - at(b[0]));
  }
  function editInfo(title) {
    const h = [...form.querySelectorAll(".form-section h2")].find(x => x.textContent.trim() === title);
    if (!h) return;
    const sec = h.closest(".form-section");
    if (sec.classList.contains("pr-off")) for (const b of document.querySelectorAll(".pr-groups button")) { b.click(); if (!sec.classList.contains("pr-off")) break; }
    if (sec.classList.contains("pr-shut")) h.click();
    sec.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function sectionList() {
    const c = cat(), d = cur(), list = el("div");
    const reorder = () => { d.order = [...list.children].map(x => x.dataset.k); change(true); };
    sections(c).forEach(([k, name, formTitle]) => {
      const m = d.meta[k] || {}, setMeta = (p, v, redraw) => { d.meta[k] = { ...d.meta[k], [p]: v }; change(redraw); };
      const row = el("div", { className: "ds-sec" }); row.dataset.k = k;
      const grip = el("span", { className: "ds-grip", textContent: "⠿", title: "Drag to move" });
      grip.onpointerdown = e => {
        e.preventDefault(); grip.setPointerCapture(e.pointerId);
        grip.onpointermove = ev => {
          const over = [...list.children].find(o => { const r = o.getBoundingClientRect(); return o !== row && ev.clientY > r.top && ev.clientY < r.bottom; });
          // move the other rows around the one being held, so the drag is not interrupted
          if (over) { if (row.compareDocumentPosition(over) & Node.DOCUMENT_POSITION_FOLLOWING) list.insertBefore(over, row); else row.after(over); }
          if (ev.clientY < 70) scrollBy(0, -14); else if (ev.clientY > innerHeight - 90) scrollBy(0, 14);
        };
        grip.onpointerup = grip.onpointercancel = () => { grip.onpointermove = grip.onpointerup = grip.onpointercancel = null; reorder(); };
      };
      const extra = k.startsWith("c:") && d.extra.find(x => "c:" + x.id === k);
      const title = el("input", { type: "text", value: extra ? extra.title : m.title || "", placeholder: name, maxLength: 60, "aria-label": name + " title" });
      title.oninput = () => { if (extra) { extra.title = title.value; change(); } else setMeta("title", title.value); };
      const show = el("input", { type: "checkbox", checked: !m.hide }); show.onchange = () => setMeta("hide", !show.checked);
      const look = el("select", { "aria-label": name + " appearance" }, ...[["", "Normal"], ["highlight", "Highlighted"], ["plain", "No box"]].map(([v, t]) => el("option", { value: v, textContent: t })));
      look.value = m.look || ""; look.onchange = () => setMeta("look", look.value); look.style.width = "auto";
      const move = dir => { const o = dir < 0 ? row.previousElementSibling : row.nextElementSibling; if (!o) return; dir < 0 ? o.before(row) : o.after(row); reorder(); };
      const controls = el("div", { className: "ds-row" }, el("label", { className: "ds-row", style: "font-size:13px" }, show, "Show"), look, button("↑", () => move(-1)), button("↓", () => move(1)));
      if (formTitle) controls.append(button("Edit info", () => editInfo(formTitle)));
      row.append(el("div", { className: "ds-row", style: "flex-wrap:nowrap" }, grip, title), controls);
      if (extra) {
        const text = el("textarea", { rows: 3, value: extra.text, maxLength: 600, placeholder: "Write something", "aria-label": "Section text" });
        text.oninput = () => { extra.text = text.value; change(); };
        const link = el("input", { type: "text", value: media(extra.video) ? "" : extra.video, placeholder: "Video link (YouTube and others)", "aria-label": "Video link" });
        link.onchange = () => { extra.video = link.value.trim(); change(); };
        const files = el("div", { className: "ds-row" }, uploader(extra.image ? "Change picture" : "Add picture", false, u => { extra.image = u; change(true); }), uploader(media(extra.video) ? "Change video" : "Upload video", true, u => { extra.video = u; change(true); }));
        if (extra.image) files.append(button("Remove picture", () => { extra.image = ""; change(true); }));
        if (extra.video) files.append(button("Remove video", () => { extra.video = ""; change(true); }));
        files.append(button("Delete section", () => { d.extra = d.extra.filter(x => x !== extra); delete d.meta[k]; change(true); }));
        row.append(text, link, files);
      }
      list.append(row);
    });
    const add = button("+ Add section", () => { if (d.extra.length >= 8) return note.textContent = "You can add up to 8 sections."; d.extra.push({ id: "s" + Date.now(), title: "", text: "", image: "", video: "" }); change(true); });
    return el("div", {}, el("p", { textContent: "Drag ⠿ to rearrange. Turn off Show to remove a section from your profile. Its information is kept.", style: "font-size:12px;color:#b9b9c2" }), list, add);
  }
  function draw() {
    const d = cur(), s = d.style;
    head.textContent = `Design studio · ${NAME[cat()]}`;
    tabs.replaceChildren(...TABS.map(t => { const b = button(t, () => { tab = t; draw(); }); b.setAttribute("aria-pressed", t === tab); return b; }));
    arrows();
    if (tab === "Theme") body.replaceChildren(el("div", { className: "ds-row" }, ...[...Object.keys(PRESETS), "Custom"].map(n => {
      const b = button(n === "Custom" ? "Custom Theme" : n, () => { d.preset = n; if (n !== "Custom") d.style = { ...PRESETS[n] }; else if (d.custom) d.style = { ...d.custom }; else d.custom = { ...d.style }; change(true); });
      b.setAttribute("aria-pressed", d.preset === n); return b;
    })));
    if (tab === "Colors") body.replaceChildren(el("div", { className: "ds-grid" }, ...[["Primary", "primary"], ["Secondary", "secondary"], ["Accent", "accent"], ["Background", "bg"], ["Text", "text"], ["Cards", "card"], ["Borders", "border"], ["Buttons", "button"], ["Icons", "icon"]].map(x => color(...x))));
    if (tab === "Background") {
      const grad = el("input", { type: "checkbox", checked: s.gradient }); grad.onchange = () => set("gradient", grad.checked);
      const files = el("div", { className: "ds-row", style: "margin-top:14px" }, uploader(s.image ? "Change background picture" : "Add background picture", false, u => set("image", u, true)));
      if (s.image) files.append(button("Remove picture", () => set("image", "", true)));
      body.replaceChildren(el("div", { className: "ds-grid" }, el("label", { className: "ds-row" }, grad, "Use gradient"), color("Background", "bg"), color("Gradient end", "bg2"), range("Gradient angle", "angle", 0, 360, "°"), range("Darken picture", "dim", 0, 90, "%")), files);
    }
    if (tab === "Text & shape") {
      const font = el("select", {}, ...FONTS.map(f => el("option", { value: f, textContent: f }))); font.value = s.font; font.onchange = () => set("font", font.value);
      body.replaceChildren(el("div", { className: "ds-grid" }, field("Font", font), range("Font size", "size", 85, 125, "%"), range("Corner radius", "radius", 0, 32, "px"), range("Shadow", "shadow", 0, 100, ""), range("Glow", "glow", 0, 100, ""), range("Card opacity", "opacity", 8, 100, "%"), range("Blur", "blur", 0, 30, "px")));
    }
    if (tab === "Sections") body.replaceChildren(sectionList());
    send();
  }

  let shown = "";
  new MutationObserver(() => { const c = cat(); if (ready && c !== shown) { shown = c; draw(); } }).observe(document.body, { attributes: true, attributeFilter: ["data-cat"] });
  (async () => {
    try { state.me = (await window.sb.auth.getSession()).data.session?.user.id || null; } catch {}
    if (!state.me) { body.textContent = "Sign in to design your profile."; return; }
    let local = null, problem = "";
    try { local = JSON.parse(localStorage.getItem(key())); } catch {}
    const { data: row, error } = await window.sb.from("profile_designs").select("data,updated_at").eq("owner_id", state.me).maybeSingle();
    if (error) problem = "Could not load your online design. Did you run design.sql? " + error.message;
    const newer = local && (!row || local.at > Date.parse(row.updated_at) + 2000);
    state.data = clean(newer ? local.data : row?.data);
    // wait for the editor to know which category is open
    for (let i = 0; i < 50 && !document.getElementById("name"); i++) await new Promise(r => setTimeout(r, 100));
    ready = true; shown = cat(); history = [JSON.stringify(state.data)]; step = 0; draw();
    note.textContent = problem || "Changes save automatically";
    if (newer && !error) save();
  })();
  addEventListener("pagehide", () => { if (saveTimer) save(); });
})();
