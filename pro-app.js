// TapNext Professional studio: edit, preview, publish, leads and numbers.
(async () => {
  const P = TNPro, $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.entries(props).forEach(([k, v]) => k in n ? n[k] = v : n.setAttribute(k, v)); n.append(...kids.filter(Boolean)); return n; };
  const btn = (text, onclick, cls = "btn") => el("button", { type: "button", className: cls, textContent: text, onclick });
  const status = (m, err) => { $("status").textContent = m; $("status").className = err ? "err" : ""; };
  const NEXT = encodeURIComponent("pro.html");

  if (!window.sb) return status("Supabase is not set up in config.js", true);
  const session = (await sb.auth.getSession()).data.session;
  if (!session) return location.replace("login.html?next=" + NEXT);
  const me = session.user.id;
  const subs = await sb.from("subscriptions").select("plan,paid_until");
  if (!subs.error && !subs.data.some(s => s.plan === "professional")) return location.replace(subs.data.length ? "editor.html?type=personal" : "activate.html");
  const active = (subs.data || []).some(s => s.plan === "professional" && new Date(s.paid_until) > new Date());
  const got = await sb.from("profiles").select("id,slug,published,data").eq("owner_id", me).eq("type", "professional").maybeSingle();
  if (got.error) return status("Could not load your profile: " + got.error.message, true);   // never save over a profile that failed to load
  let row = got.data || { slug: "", published: false, data: {} };
  const empty = x => !x || (!x.pro && (!x.name || x.name === "Your name") && !x.sub && !x.photo && !x.phone && !x.email);
  let old = null, restored = false;
  try { old = JSON.parse(localStorage.getItem("nfc_profile_professional")); } catch {}
  restored = empty(row.data) && !empty(old);
  const d = { name: "", sub: "", loc: "", phone: "", email: "", photo: "", sections: [], ...(restored ? old : row.data) };
  if (d.name === "Your name") d.name = "";
  d.pro = d.pro || P.fromOld(d);
  const p = d.pro;
  let slug = row.slug || "", published = row.published, cards = ((await sb.from("cards").select("public_id,profile_id,card_type")).data || []).filter(c => c.card_type !== "personal");

  // ---------- undo, redo ----------
  const snap = () => JSON.stringify({ ...d, quick: undefined });
  let hist = [snap()], pos = 0, rec;
  function record() { const s = snap(); if (s === hist[pos]) return; hist = [...hist.slice(0, pos + 1), s].slice(-40); pos = hist.length - 1; }
  function restore(s) { const { pro, ...rest } = JSON.parse(s); Object.assign(d, rest); Object.keys(p).forEach(k => delete p[k]); Object.assign(p, pro); changed(true, false); draw(); }
  const travel = step => { clearTimeout(rec); record(); if (hist[pos + step]) restore(hist[pos += step]); };
  $("undo").onclick = () => travel(-1); $("redo").onclick = () => travel(1);
  $("publish").textContent = "Save and go live";
  $("publish").onclick = async () => {
    if (!active) { page = "Share"; draw(); return status("You need an active Professional plan to go live.", true); }
    if (!slug) slug = ((d.name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 20).replace(/-+$/, "") || "card") + "-" + Math.random().toString(36).slice(2, 6);
    published = true; p.noTap = false;
    const ok = await save();
    page = "Share"; draw();
    if (!ok) return;
    status("Your profile is live");
    const mine = cards.filter(c => c.profile_id === row.id).map(c => c.public_id);
    if (mine.length && window.tnWriteCard) await tnWriteCard(mine);
  };

  // ---------- save ----------
  let timer, dirty = false, saving = Promise.resolve();
  function changed(redraw = true, keep = true) { if (keep) { clearTimeout(rec); rec = setTimeout(record, 600); } dirty = true; status("Saving…"); clearTimeout(timer); timer = setTimeout(save, 700); if (redraw) preview(); }
  const save = () => (saving = saving.then(write, write));
  async function write() {
    clearTimeout(timer);
    const valid = !slug || /^[a-z0-9][a-z0-9-]{2,29}$/.test(slug);
    let link = valid ? slug : row.slug || "", problem = valid ? "" : "Link name needs 3 to 30 letters, numbers or dashes.";
    dirty = false;
    d.quick = [d.phone && ["phone", "tel:" + d.phone.replace(/\s+/g, "")], d.email && ["mail", "mailto:" + d.email]].filter(Boolean);
    const put = () => sb.from("profiles").upsert({ owner_id: me, type: "professional", slug: link || null, published: !!(published && active && link), data: d }, { onConflict: "owner_id,type" }).select("id").single();
    let res = await put();
    if (res.error?.code === "23505") { problem = "That link name is taken."; link = row.slug || ""; res = await put(); }
    if (res.error) {
      dirty = true;
      status(res.error.code === "23514" ? "Profile is too large. Remove a few pictures." : "Not saved: " + res.error.message, true);
      return false;
    }
    row.id = res.data.id; row.slug = link;
    // Saving links any empty card to this profile, unless the owner switched that off
    if (!p.noTap && cards.some(c => !c.profile_id)) {
      const r = await sb.from("cards").update({ profile_id: row.id }).eq("owner_id", me).is("profile_id", null).or("card_type.is.null,card_type.eq.professional");
      if (r.error) { status("Saved, but your card wasn't linked: " + r.error.message, true); return false; }
      cards = cards.map(c => c.profile_id ? c : { ...c, profile_id: row.id });
    }
    if (problem) { status(problem + " Your other changes are saved.", true); return false; }
    status("All changes saved"); return true;
  }
  addEventListener("beforeunload", e => { if (dirty) { save(); e.preventDefault(); } });

  // ---------- preview (drawn right here, no frame) ----------
  let device = innerWidth < 900 ? "phone" : "desktop";
  $("device").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x.dataset.d === device));
  // Point the preview at whatever is being edited in the side panel
  let spot = "", jump = false;
  const SPOTS = { name: "h1", sub: ".sub", company: ".meta", loc: ".meta", photo: ".av", cover: ".cover", phone: ".contacts", email: ".contacts", website: ".contacts", ...Object.fromEntries(P.SOCIAL.map(([k]) => [k, ".contacts"])) };
  function mark() {
    const screen = $("screen"), root = screen.shadowRoot, t = spot && root.querySelector(spot);
    root.querySelectorAll("[style*=outline]").forEach(x => x.style.outline = "");
    if (!t) return;
    t.style.outline = "2px solid var(--ac)"; t.style.outlineOffset = "3px";
    if (!jump) return;
    jump = false;
    const a = t.getBoundingClientRect(), s = screen.getBoundingClientRect();
    if (a.top < s.top || a.bottom > s.bottom) screen.scrollBy({ top: (a.top - s.top) / (s.width / screen.offsetWidth) - 40, behavior: "smooth" });
  }
  function point(e) {
    const block = e.target.closest(".block"), key = (e.target.closest("[data-k]") || e.target.closest("label")?.querySelector("[data-k]"))?.dataset.k;
    const next = block ? `section[data-id="${block.dataset.id}"]` : SPOTS[key];
    if (!next || next === spot) return;
    spot = next; jump = true; preview();
  }
  $("panel").addEventListener("click", point, true); $("panel").addEventListener("focusin", point);

  function preview() {
    const screen = $("screen"), y = screen.scrollTop;
    P.render(screen, d, { preview: true, focus: spot }); screen.shadowRoot.querySelector(".page").inert = true;   // look, don't type
    screen.scrollTop = y; mark();
    const filled = [d.name, d.sub, d.photo, d.phone || d.email, d.loc, p.cover, p.blocks.some(b => b.type === "about" && b.text), p.blocks.some(b => b.type === "services" && b.items.length), p.blocks.some(b => b.type === "work" && b.items.length), Object.values(p.social || {}).some(Boolean)];
    const pct = filled.filter(Boolean).length * 10;
    $("meter").style.setProperty("--p", pct + "%"); $("meter").querySelector("i").style.setProperty("--p", pct + "%"); $("meter").querySelector("small").textContent = pct + "% complete";
    fit();
  }
  function fit() {
    const box = $("frame"), aside = box.parentElement;
    if (!aside.clientWidth) return;
    const [w, h] = device === "phone" ? [390, 780] : device === "tablet" ? [820, 1100] : [1200, 800];
    const k = Math.min(1, (aside.clientWidth - 36) / w, (aside.clientHeight - 130) / h);
    box.className = "frame " + device;
    const border = 2;
    Object.assign(box.style, { width: w * k + border + "px", height: h * k + border + "px" });
    Object.assign($("screen").style, { width: w + "px", height: h + "px", transform: `scale(${k})` });
  }
  addEventListener("resize", () => { fit(); });
  $("device").onclick = e => { const b = e.target.closest("[data-d]"); if (!b) return; device = b.dataset.d; $("device").querySelectorAll("[data-d]").forEach(x => x.setAttribute("aria-pressed", x === b)); fit(); };
  $("view").onclick = async () => { if (await save()) location.href = "card.html"; };

  // ---------- pictures ----------
  async function picture(file, max) {
    const image = await createImageBitmap(file), k = Math.min(1, max / Math.max(image.width, image.height));
    const c = el("canvas", { width: image.width * k, height: image.height * k }), g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(image, 0, 0, c.width, c.height);
    const blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", .8));
    try {
      const path = `${me}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`, store = sb.storage.from("pictures");
      const up = await store.upload(path, blob, { contentType: "image/jpeg" });
      if (!up.error) return store.getPublicUrl(path).data.publicUrl;
    } catch {}
    return c.toDataURL("image/jpeg", .65);   // kept inside the profile if Storage isn't available
  }
  function imageField(label, obj, key, max) {
    const input = el("input", { type: "file", accept: "image/*", hidden: true });
    input.onchange = async () => {
      const f = input.files[0]; if (!f) return;
      status("Adding picture…");
      try { obj[key] = await picture(f, max); changed(); draw(); } catch { status("Couldn't read that picture. Try a JPG or PNG.", true); }
    };
    return el("div", { className: "row", style: "margin-bottom:10px", "data-k": key },
      P.img(obj[key]) ? el("img", { className: "thumb", src: obj[key], alt: "" }) : el("span", { className: "thumb" }),
      btn((obj[key] ? "Change " : "Add ") + label, () => input.click(), "btn small"), obj[key] ? btn("Remove", () => { obj[key] = ""; changed(); draw(); }, "btn small") : null, input);
  }
  function field(obj, key, label, kind) {
    const input = kind === "area" ? el("textarea", { rows: 3 }) : el("input", { type: kind || "text" });
    input.dataset.k = (obj.id || "") + key; input.value = obj[key] || ""; input.maxLength = kind === "area" ? 1200 : 200;
    input.oninput = () => { obj[key] = input.value; changed(); };
    return el("label", { className: "f" }, label, input);
  }
  const card = (name, ...kids) => box(el("h2", { textContent: name }), ...kids);
  const title = (h, hint) => [el("h1", { textContent: h }), el("p", { className: "hint", textContent: hint })];
  const box = (...kids) => el("section", { className: "box" }, ...kids);

  // ---------- pages ----------
  const open = new Set();
  const PAGES = {
    Profile: () => [...title("Your profile", "The first thing people see after tapping your card."),
      card("Photos", el("div", { className: "two" }, imageField("photo", d, "photo", 700), imageField("cover", p, "cover", 1400))),
      card("About you", el("div", { className: "two" }, field(d, "name", "Full name"), field(d, "sub", "Job title"), field(p, "company", "Company"), field(d, "loc", "Location"), field(d, "phone", "Phone", "tel"), field(d, "email", "Email", "email"), field(p, "website", "Website"))),
      card("Social links", el("div", { className: "two" }, ...P.SOCIAL.map(([k, n]) => field(p.social || (p.social = {}), k, n + " (name or link)"))))],

    Content: () => {
      const list = el("div");
      const reorder = () => { p.blocks = [...list.children].map(n => p.blocks.find(b => b.id === n.dataset.id)); changed(); };
      p.blocks.forEach((b, i) => {
        const def = P.BLOCKS[b.type]; if (!def) return;
        const grip = el("button", { type: "button", className: "grip", textContent: "⠿", title: "Drag, or use arrow keys", "aria-label": "Reorder " + b.title }), card = box();
        card.classList.add("block"); card.classList.toggle("off", b.hide); card.dataset.id = b.id;
        grip.onpointerdown = e => {
          if (b.lock) return; e.preventDefault(); grip.setPointerCapture(e.pointerId);
          grip.onpointermove = ev => {
            const over = [...list.children].find(o => { const r = o.getBoundingClientRect(); return o !== card && ev.clientY > r.top && ev.clientY < r.bottom; });
            if (over) { if (card.compareDocumentPosition(over) & Node.DOCUMENT_POSITION_FOLLOWING) list.insertBefore(over, card); else card.after(over); }
            const v = $("panel").getBoundingClientRect(); if (ev.clientY < v.top + 60) $("panel").scrollTop -= 14; else if (ev.clientY > v.bottom - 60) $("panel").scrollTop += 14;
          };
          grip.onpointerup = grip.onpointercancel = () => { grip.onpointermove = grip.onpointerup = grip.onpointercancel = null; reorder(); draw(); };
        };
        const name = el("input", { type: "text", value: b.title, maxLength: 60, "aria-label": "Block title" });
        name.dataset.k = b.id + "title"; name.oninput = () => { b.title = name.value; changed(); };
        const move = step => { const j = i + step; if (b.lock || j < 0 || j >= p.blocks.length) return; [p.blocks[i], p.blocks[j]] = [p.blocks[j], p.blocks[i]]; changed(); draw(); };
        grip.onkeydown = e => { const step = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (step) { e.preventDefault(); move(step); $("panel").querySelector(`[data-id="${b.id}"] .grip`)?.focus(); } };
        card.append(el("div", { className: "head" }, grip, name,
          btn(b.lock ? "Unlock" : "Lock", () => { b.lock = !b.lock; changed(); draw(); }, "btn small"),
          btn("Copy", () => { if (b.type === "contact") return status("Only one contact form is allowed", true); p.blocks.splice(i + 1, 0, { ...structuredClone(b), id: P.block(b.type).id, lock: false }); changed(); draw(); }, "btn small"),
          btn(b.hide ? "Show" : "Hide", () => { b.hide = !b.hide; changed(); draw(); }, "btn small"),
          btn(open.has(b.id) ? "Close" : "Edit", () => { open.has(b.id) ? open.delete(b.id) : open.add(b.id); draw(); }, "btn small")));
        if (open.has(b.id)) {
          const inside = el("div", { style: "margin-top:12px" });
          if (def.text) inside.append(field(b, "text", def.text[0], def.text[1]));
          (def.extra || []).forEach(([k, label]) => inside.append(field(b, k, label)));
          (def.fields ? b.items : []).forEach((item, n) => inside.append(el("div", { className: "item" },
            ...def.fields.map(([k, label, kind]) => kind === "image" ? imageField("picture", item, k, 1000) : field(item, k, label, kind)),
            btn("Remove", () => { b.items.splice(n, 1); changed(); draw(); }, "btn small"))));
          if (def.fields) inside.append(el("div", { style: "margin-top:10px" }, btn("+ Add " + def.add, () => { if (b.items.length >= 12) return status("You can add up to 12 here", true); b.items.push({}); changed(); draw(); })));
          const look = el("select", {}, ...[["", "Automatic"], ["card", "Card"], ["open", "Open, no box"], ["accent", "Accent color"]].map(([v, t]) => el("option", { value: v, textContent: t })));
          look.value = b.style || ""; look.onchange = () => { b.style = look.value; changed(); };
          inside.append(el("label", { className: "f", style: "margin-top:12px" }, "Section layout", look));
          inside.append(el("div", { style: "margin-top:12px" }, btn("Delete block", () => { if (b.lock) return status("Unlock this section first", true); if (!confirm(`Delete "${b.title}" and what's in it?`)) return; p.blocks = p.blocks.filter(x => x !== b); changed(); draw(); }, "btn small")));
          card.append(inside);
        }
        if (b.lock) card.querySelectorAll("input, textarea, select, :scope > div:not(.head) button").forEach(x => x.disabled = true);
        list.append(card);
      });
      const pick = el("select", { "aria-label": "Block type" }, ...Object.entries(P.BLOCKS).map(([k, v]) => el("option", { value: k, textContent: v.name })));
      return [...title("Content", "Add blocks, drag to reorder, and hide what you don't need. Empty blocks don't show."), list,
        box(el("div", { className: "row" }, el("div", { style: "flex:1 1 180px" }, pick), btn("+ Add block", () => { if (pick.value === "contact" && p.blocks.some(x => x.type === "contact")) return status("You already have a contact form", true); const b = P.block(pick.value); p.blocks.push(b); spot = `section[data-id="${b.id}"]`; jump = true; open.add(b.id); changed(); draw(); }, "solid")))];
    },

    Design: () => {
      const tpl = el("div", { className: "cards" }, ...Object.entries(P.TEMPLATES).map(([k, t]) => {
        const b = btn("", () => { p.template = k; p.accent = ""; changed(); draw(); }, "tpl");
        b.append(el("i", { style: `background:linear-gradient(135deg,${t.bg} 60%,${t.accent} 60%);border:1px solid ${t.line}` }), t.name); b.setAttribute("aria-pressed", p.template === k); return b;
      }));
      const color = el("input", { type: "color", value: p.accent || P.TEMPLATES[p.template]?.accent || "#1F4E5F", "aria-label": "Accent color" });
      color.oninput = () => { p.accent = color.value; changed(); };
      const select = (key, label, options) => { const s = el("select", {}, ...options.map(([v, n]) => el("option", { value: v, textContent: n }))); s.value = p[key]; s.onchange = () => { p[key] = s.value; changed(); }; return el("label", { className: "f" }, label, s); };
      const presets = el("div", { className: "presets" }, ...[["Boardroom", "executive", "Manrope", "square"], ["Gallery", "studio", "Playfair Display", "soft"], ["After hours", "noir", "Playfair Display", "soft"], ["Launch", "cobalt", "Space Grotesk", "round"]].map(([n, template, font, shape]) => {
        const b = btn(n, () => { Object.assign(p, { template, font, shape, accent: "" }); changed(); draw(); }, "preset"), t = P.TEMPLATES[template];
        b.style.cssText = `background:${t.bg};color:${t.ink};font-family:'${font}'`; b.setAttribute("aria-pressed", p.template === template && p.font === font && p.shape === shape); return b; }));
      return [...title("Design", "Start from a preset, then adjust. This changes your profile, not the editor."), presets, box(tpl),
        box(el("label", { className: "f" }, "Accent color", el("div", { className: "row" }, color, btn("Use template color", () => { p.accent = ""; changed(); draw(); }, "btn small"))),
          el("div", { className: "two" }, select("font", "Font", Object.keys(P.FONTS).map(f => [f, f])), select("shape", "Corners", [["round", "Round"], ["soft", "Soft"], ["square", "Square"]])))];
    },

    Library: () => [...title("Library", "Add a ready-made set of sections. They stay hidden from visitors until you fill them."),
      ...[["Services and packages", ["services", "packages", "faq"]], ["Portfolio", ["cases", "work", "gallery"]], ["Booking", ["booking", "events"]], ["Social proof", ["testimonials", "clients", "awards", "certificates"]]].map(([n, types]) =>
        box(el("h2", { textContent: n }), el("p", { className: "hint", textContent: types.map(t => P.BLOCKS[t].name).join(", ") }), btn("Add set", () => { const add = types.filter(t => !p.blocks.some(b => b.type === t)); p.blocks.push(...add.map(t => P.block(t))); changed(); page = "Content"; draw(); status(add.length + " sections added"); })))],

    History: () => {
      const key = "tn_versions_" + me; let v = []; try { v = JSON.parse(localStorage.getItem(key)) || []; } catch {}
      const keep = list => { try { localStorage.setItem(key, JSON.stringify(list)); draw(); } catch { status("No room to save another version in this browser", true); } };
      return [...title("Versions", "Save a copy before big changes. Versions stay in this browser only."),
        btn("Save this version", () => keep([{ at: Date.now(), data: JSON.stringify(d) }, ...v].slice(0, 8)), "solid"),
        ...v.map(x => box(el("div", { className: "row" }, new Date(x.at).toLocaleString(), btn("Restore", () => { if (confirm("Replace your current profile with this version?")) { record(); restore(x.data); record(); } }, "btn small"))))];
    },

    SEO: () => {
      const out = el("div", { className: "serp" });
      const show = () => { const t = p.seoTitle || [d.name, d.sub].filter(Boolean).join(", "), x = p.seoDesc || "";
        out.replaceChildren(el("b", { textContent: t || "Your name" }), el("p", { textContent: x || "Add a description." }),
          el("small", { textContent: [[t.length >= 15 && t.length <= 60, "Title is 15 to 60 characters"], [x.length >= 50 && x.length <= 160, "Description is 50 to 160 characters"], [d.photo, "Photo added"], [slug, "Link name chosen"]].map(([ok, n]) => (ok ? "✓ " : "○ ") + n).join("\n") })); };
      const a = field(p, "seoTitle", "Page title"), c = field(p, "seoDesc", "Description", "area"); [a, c].forEach(n => n.addEventListener("input", show));
      const hide = el("input", { type: "checkbox", checked: !!p.noindex }); hide.onchange = () => { p.noindex = hide.checked; changed(); };
      show(); return [...title("Search", "How your profile is titled and described."), a, c, el("label", { className: "row" }, hide, "Ask search engines not to list me"), box(out)];
    },

    Share: () => {
      const link = () => new URL("card.html?u=" + slug, location.href).href;
      const out = el("p", { className: "hint", style: "margin:0;overflow-wrap:anywhere" }), qr = el("div");
      const show = () => {
        const ok = /^[a-z0-9][a-z0-9-]{2,29}$/.test(slug);
        out.textContent = ok ? link() : "3 to 30 small letters, numbers or dashes.";
        qr.replaceChildren();
        if (ok && window.qrcode) { const q = qrcode(0, "M"); q.addData(link()); q.make(); const src = q.createDataURL(8, 16); qr.append(el("img", { src, alt: "QR code of your profile", width: 200 }), el("br"), el("a", { href: src, download: "tapnext-qr.gif", className: "btn", textContent: "Download QR" })); }
      };
      const name = el("input", { type: "text", value: slug, maxLength: 30, placeholder: "e.g. maya-santos", autocapitalize: "off" });
      name.oninput = () => { slug = name.value.trim().toLowerCase(); show(); changed(); };
      const pub = el("input", { type: "checkbox", checked: published && active, disabled: !active });
      pub.onchange = () => { if (pub.checked && !slug) { pub.checked = false; return status("Choose a link name first", true); } published = pub.checked; changed(); };
      const tap = el("input", { type: "checkbox", checked: !!row.id && cards.some(c => c.profile_id === row.id) });
      tap.onchange = async () => {
        p.noTap = !tap.checked;
        if (!(await save())) return;
        let q = sb.from("cards").update({ profile_id: tap.checked ? row.id : null }).eq("owner_id", me).or("card_type.is.null,card_type.eq.professional");
        if (!tap.checked) q = q.eq("profile_id", row.id);
        const { error } = await q;
        if (error) { tap.checked = !tap.checked; return status("Couldn't update your card: " + error.message, true); }
        cards = cards.map(c => ({ ...c, profile_id: tap.checked ? row.id : null })); status(tap.checked ? "Your card now opens this profile" : "Card unlinked");
      };
      show();
      return [...title("Share", "Publish your profile and point your card to it."),
        box(el("label", { className: "f" }, "Link name", name), out, el("div", { style: "margin-top:10px" }, btn("Copy link", async e => { try { await navigator.clipboard.writeText(link()); status("Link copied"); } catch { status("Copy failed", true); } }))),
        box(el("label", { className: "row" }, pub, "Make my profile public"), active ? null : el("p", { className: "hint" }, "You need an active Professional plan to publish. ", el("a", { href: "subscribe.html?plan=professional", textContent: "See plans" })),
          cards.length ? el("label", { className: "row", style: "margin-top:10px" }, tap, "Open this profile when my card is tapped") : null),
        box(qr)];
    },

    Contacts: () => {
      const holder = box("Loading…");
      (async () => {
        if (!row.id) return holder.replaceChildren("Save your profile first.");
        const r = await sb.from("connections").select("id,name,email,mobile,company,message,created_at").eq("profile_id", row.id).order("created_at", { ascending: false }).limit(1000);
        if (r.error) return holder.replaceChildren("Couldn't load your contacts. Check your connection and try again.");
        if (!r.data.length) return holder.replaceChildren("No contacts yet. They appear here when visitors use your contact form.");
        const csv = () => {
          const cell = v => `"${String(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`, keys = ["name", "email", "mobile", "company", "message", "created_at"];
          const a = el("a", { href: URL.createObjectURL(new Blob(["\ufeff" + [keys.join(","), ...r.data.map(x => keys.map(k => cell(x[k])).join(","))].join("\r\n")], { type: "text/csv" })), download: "tapnext-contacts.csv" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        };
        holder.replaceChildren(btn("Download CSV", csv), ...r.data.map(x => el("div", { className: "lead-item" }, el("b", { textContent: x.name }), el("div", { textContent: [x.company, x.email, x.mobile].filter(Boolean).join(" · ") }), x.message ? el("div", { textContent: x.message }) : null,
          el("div", { className: "row" }, el("small", { textContent: new Date(x.created_at).toLocaleString() }), btn("Delete", async () => { if (!confirm("Delete this contact?")) return; const res = await sb.from("connections").delete().eq("id", x.id); if (res.error) status(res.error.message, true); else draw(); }, "btn small")))));
      })();
      return [...title("Contacts", "People who sent you their details."), holder];
    },

    Numbers: () => {
      const holder = el("div", { className: "two" }, box("Loading…"));
      (async () => {
        if (!row.id) return holder.replaceChildren(box("Save your profile first."));
        const kinds = [["view", "Profile views"], ["save", "Contact saves"], ["share", "Shares"]];
        const r = await Promise.all(kinds.map(([k]) => sb.from("profile_events").select("id", { count: "exact", head: true }).eq("profile_id", row.id).eq("kind", k)));
        const c = await sb.from("connections").select("id", { count: "exact", head: true }).eq("profile_id", row.id), views = r[0].count || 0;
        if (!c.error) { kinds.push(["", "Inquiries"], ["", "Inquiries per 100 views"]); r.push(c, { count: views ? Math.round((c.count || 0) / views * 100) : 0 }); }
        holder.replaceChildren(...(r.some(x => x.error) ? [box("Couldn't load your numbers. Check your connection and try again.")] : kinds.map(([, n], i) => box(el("span", { className: "big", textContent: r[i].count || 0 }), n))));
      })();
      return [...title("Numbers", "How often people use your profile."), holder];
    }
  };
  const baseDesign = PAGES.Design;
  PAGES.Design = () => {
    const pick = (key, label, options) => { const s = el("select", {}, ...options.map(([v, n]) => el("option", { value: v, textContent: n }))); s.value = p[key] || ""; s.onchange = () => { p[key] = s.value; changed(); draw(); }; return el("label", { className: "f" }, label, s); };
    const swatches = el("div", { className: "row" }, ...["#8b5cf6", "#2f4bdb", "#0f766e", "#b4532a", "#9f1239", "#b88a3b", "#334155"].map(c => { const b = btn("", () => { p.accent = c; changed(); draw(); }, "swatch"); b.style.background = c; b.setAttribute("aria-label", "Accent " + c); return b; }));
    return [...baseDesign(), box(el("h2", { textContent: "Palette" }), swatches),
      box(el("h2", { textContent: "Background and effects" }), pick("bg", "Background", [["", "Gradient"], ["solid", "Solid"], ["image", "Photo"]]), p.bg === "image" ? imageField("background", p, "bgImage", 1400) : null, pick("fx", "Cards", [["", "Soft glass"], ["flat", "Flat"], ["glow", "Accent glow"]]))];
  };
  let page = "Profile", shown = page;
  function draw() {
    if (page !== shown) { shown = page; spot = ""; preview(); }
    const y = $("panel").scrollTop;
    $("rail").replaceChildren(...Object.keys(PAGES).map(n => { const b = btn("", () => { page = n; draw(); $("panel").scrollTop = 0; }, ""); b.textContent = n; b.dataset.p = n; b.setAttribute("aria-pressed", n === page); return b; }));
    $("panel").replaceChildren(...PAGES[page]()); $("studio").replaceChildren(...PAGES.Design());
    $("panel").scrollTop = y;
  }
  draw(); preview(); status("All changes saved");
  if (restored) changed();   // save the restored details online
})();
