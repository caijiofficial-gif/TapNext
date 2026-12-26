// TapNext Professional Mode layout. Load AFTER profile.js. Personal mode is left alone.
// Uses profile.js globals: cur, type, U, render, body, bookingHTML, esc, safeHref, okUrl, hasData, sendRequest, LBL.
(() => {
  const original = window.render;
  if (typeof original !== "function") return;
  let root = null, pid = null, counted = false;
  const NAMES = { x: "X", gh: "GitHub", tg: "Telegram" };
  // Published profile id, needed to send contacts and count visits
  const idReady = (async () => {
    if (!U || !window.sb) return;
    try { const { data } = await sb.from("profiles").select("id").eq("slug", U).eq("published", true).maybeSingle(); pid = data && data.id; } catch (e) {}
  })();
  const track = async kind => { await idReady; if (pid) try { await sb.from("profile_events").insert({ profile_id: pid, kind }); } catch (e) {} };
  const link = () => location.href.split("#")[0];

  const imgOk = u => /^(https?:\/\/|data:image\/(jpeg|png|webp);base64,)/i.test(String(u || ""));
  const pic = (src, label) => `<div class="tnp-img">${imgOk(src) ? `<img src="${esc(src)}" alt="${esc(label)}" loading="lazy">` : esc(label)}</div>`;

  // Featured items: the "Featured work" entries first, then Projects / Services / Portfolio / Products
  function workItems(d, secs, used) {
    const out = [];
    secs.filter(s => s[2] === "work").forEach(s => {
      s[3].forEach(([title, cat, image, text, price, url]) => out.push({ title, cat: cat || "Projects", image, text, price, url }));
      used.add(s);
    });
    secs.forEach(s => {
      const [, title, kind, data] = s;
      if (kind === "list" && /project|service/i.test(title)) {
        const c = /service/i.test(title) ? "Services" : "Projects";
        data.forEach(([t, x]) => { const price = /₱|\$|php/i.test(x || ""); out.push({ cat: c, title: t, price: price ? x : "", text: price ? "" : x }); });
      } else if (kind === "gal") {
        const list = Array.isArray(data) ? data : Array.from({ length: data }, () => "");
        list.forEach((src, i) => out.push({ cat: "Portfolio", title: `Portfolio piece ${i + 1}`, image: src }));
      } else if (kind === "products") {
        data.forEach(([t, x]) => out.push({ cat: "Products", title: t, price: x }));
      } else return;
      used.add(s);
    });
    return out;
  }

  function build() {
    const d = cur.d, used = new Set();
    const secs = d.sections.filter(s => s[4] !== 1 && hasData(s[2], s[3]));
    const take = re => secs.filter(s => !used.has(s) && s[2] === "list" && re.test(s[1])).flatMap(s => (used.add(s), s[3]));
    const work = workItems(d, secs, used);
    const exp = take(/experience|employment/i), ach = take(/achiev|certif|award/i), edu = take(/education|school/i);
    const quotes = take(/testimonial|review/i).map(([n, q]) => [q, n]).filter(x => x[0]);
    const about = secs.find(s => s[2] === "kv" && /about/i.test(s[1])); if (about) used.add(about);
    const skills = secs.find(s => s[2] === "chips" && /skill/i.test(s[1])); if (skills) used.add(skills);
    const booking = secs.find(s => s[2] === "booking"); if (booking) used.add(booking);
    const nums = take(/^numbers$/i).slice(0, 4), steps = take(/^how i work$/i), faq = take(/^faq$/i);
    const links = (d.quick || []).map(([k, h]) => [k, safeHref(h)]);
    const linkBtns = links.map(([k, h]) => `<a class="tnp-btn alt" href="${esc(h)}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ""}>${esc(LBL[k] || NAMES[k] || k)}</a>`).join("");

    const rows = list => `<div class="tnp-rows">${list.map(([a, b]) => `<div class="tnp-row"><h3>${esc(a)}</h3><span>${esc(b || "")}</span></div>`).join("")}</div>`;
    // Section pictures, placed in the profile section their editor section feeds
    const PLACE = { About: "about", Services: "work", Projects: "work", Products: "work", "How I work": "process" };   // only these show a section picture
    const off = new Set(d.sections.filter(s => s[4] === 1).map(s => s[1])), pics = {};
    Object.entries(d.pics || {}).forEach(([title, src]) => { if (PLACE[title] && imgOk(src) && !off.has(title)) (pics[PLACE[title]] ||= []).push([title, src]); });
    const gallery = id => pics[id] ? `<div class="tnp-pics">${pics[id].map(([t, src]) => `<img src="${esc(src)}" alt="${esc(t)}" loading="lazy">`).join("")}</div>` : "";
    const parts = [];
    const add = (id, label, html, heading = label) => parts.push({ id, label, html: `<section class="tnp-sec" id="tnp-${id}"><div class="tnp-wrap"><h2>${heading}</h2>${gallery(id)}${html}</div></section>` });

    const slides = (d.slides || []).filter(Boolean);
    if (slides.length || about || skills) add("about", "About",
      `<div class="tnp-about">${slides.map(s => `<p>${esc(s)}</p>`).join("")}</div>` +
      (about ? `<div class="tnp-facts">${about[3].filter(x => x[1]).map(([l, v]) => `<div><small>${esc(l)}</small>${esc(v)}</div>`).join("")}</div>` : "") +
      (skills ? `<div class="tnp-tags">${skills[3].map(s => `<span>${esc(s)}</span>`).join("")}</div>` : ""));

    const cats = [...new Set(work.map(w => w.cat))];
    if (work.length) add("work", "Featured Work",
      (cats.length > 1 ? `<div class="tnp-filters" role="group" aria-label="Filter work">${["All", ...cats].map((c, i) => `<button type="button" data-filter="${esc(c)}" aria-pressed="${!i}">${esc(c)}</button>`).join("")}</div>` : "") +
      (work.length > 3 ? `<input type="search" class="tnp-search" placeholder="Search work" aria-label="Search work">` : "") + `<p class="tnp-none" hidden>Nothing matches.</p><div class="tnp-grid">${work.map((w, i) => `<article class="tnp-card" data-cat="${esc(w.cat)}">${pic(w.image, w.title)}<small>${esc(w.cat)}</small><h3>${esc(w.title)}</h3>${w.text ? `<p>${esc(w.text)}</p>` : ""}${w.price ? `<p class="tnp-price">${esc(w.price)}</p>` : ""}<div class="tnp-actions"><button type="button" class="tnp-link" data-view="${i}">View Details</button><button type="button" class="tnp-btn" data-touch="${i}">Get in Touch</button></div></article>`).join("")}</div>`);

    if (steps.length) add("process", "How I work", `<ol class="tnp-steps">${steps.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b || "")}</p></li>`).join("")}</ol>`);
    if (exp.length) add("experience", "Experience", rows(exp));
    if (ach.length) add("achievements", "Achievements", rows(ach));
    if (edu.length) add("education", "Education", rows(edu));
    if (quotes.length) add("testimonials", "Testimonials", `<div class="tnp-quotes">${quotes.map(([q, n]) => `<blockquote>${esc(q)}<footer>${esc(n || "")}</footer></blockquote>`).join("")}</div>`);

    if (faq.length) add("faq", "FAQ", `<div class="tnp-rows">${faq.map(([q, a]) => `<details class="tnp-faq"><summary>${esc(q)}</summary><p>${esc(a || "")}</p></details>`).join("")}</div>`, "Common questions");

    // Everything else (payments, video, audio, QR and so on) stays available under Contact
    const extras = secs.filter(s => !used.has(s) && !["featured", "cta"].includes(s[2]));
    const ctas = secs.filter(s => s[2] === "cta").flatMap(s => s[3]).filter(x => okUrl(x[1])).map(([t, u]) => `<a class="tnp-btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("");
    add("contact", "Contact",
      `<div class="tnp-actions">${ctas}${linkBtns}<button type="button" class="tnp-btn" data-vcard>Save Contact</button></div>` +
      `<form class="tnp-extra tnp-form" novalidate><h3>Share your contact</h3><p>${esc(d.name)} will receive what you type here.</p>
        <input name="name" placeholder="Your name" aria-label="Your name" maxlength="80" autocomplete="name">
        <input name="email" type="email" placeholder="Email" aria-label="Email" maxlength="120" autocomplete="email">
        <input name="mobile" type="tel" placeholder="Mobile number" aria-label="Mobile number" maxlength="30" autocomplete="tel">
        <input name="company" placeholder="Company (optional)" aria-label="Company" maxlength="80" autocomplete="organization">
        <textarea name="message" rows="3" placeholder="Message (optional)" aria-label="Message" maxlength="300"></textarea>
        <label><input type="checkbox" name="consent"> I agree to share these details with ${esc(d.name)}.</label>
        <button class="tnp-btn">Send</button><p class="tnp-msg" role="status">${U ? "" : "Preview only. Sending works on your public link."}</p></form>` +
      (booking ? `<div class="tnp-extra"><h3>${esc(booking[1])}</h3>${bookingHTML(booking[3])}</div>` : "") +
      extras.map(s => `<div class="tnp-extra"><h3>${esc(s[1])}</h3>${body(s[2], s[3])}</div>`).join(""), "Get in touch");

    // a section that only has a picture still shows
    const DEF = [["about", "About"], ["work", "Featured Work"], ["process", "How I work"], ["experience", "Experience"], ["achievements", "Achievements"], ["education", "Education"], ["testimonials", "Testimonials"], ["faq", "FAQ"], ["contact", "Contact"]];
    DEF.forEach(([id, label]) => { if (pics[id] && !parts.some(p => p.id === id)) add(id, label, ""); });
    const order = Array.isArray(d.order) && d.order.length ? d.order : DEF.map(x => x[0]), pos = p => { const i = order.indexOf(p.id); return i < 0 ? 99 : i; };
    parts.sort((a, b) => pos(a) - pos(b));
    root.dataset.design = ["noir", "ivory"].includes(d.design) ? d.design : "classic";
    document.body.dataset.design = root.dataset.design;
    const hasBg = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(d.bg || "");
    root.classList.toggle("has-photo", hasBg);
    if (hasBg) {
      root.style.setProperty("--photo", `url("${d.bg}")`);
      root.style.setProperty("--fade", 40 + Math.min(80, Math.max(0, +d.bgDim || 0)) * 0.6 + "%");
    }

    const initial = esc((d.name || "?").trim().charAt(0).toUpperCase());
    root.innerHTML = `
      <header class="tnp-wrap tnp-top"><a class="tnp-logo" href="index.html">TapNext.</a><div>
        ${U ? `<a class="tnp-link" href="login.html?next=${encodeURIComponent("editor.html?type=professional")}">Sign in to edit</a>`
            : `<button type="button" class="tnp-link" data-personal>Personal</button><a class="tnp-link" href="editor.html?type=professional">Edit profile</a>`}</div></header>
      ${cur.sample && !U ? `<p class="tnp-wrap" style="font-size:13px;padding-bottom:8px">This is a sample profile.</p>` : ""}
      <div class="tnp-wrap tnp-hero">
        <figure class="tnp-photo">${imgOk(d.photo) ? `<img src="${esc(d.photo)}" alt="${esc(d.name)}">` : `<span class="tnp-initial" aria-hidden="true">${initial}</span>`}<figcaption><h1>${esc(d.name)}</h1></figcaption></figure>
        <div><h2>${esc(d.sub || "")}</h2>${slides[0] ? `<p class="tnp-lead">${esc(slides[0])}</p>` : ""}${d.loc ? `<p class="tnp-loc">${esc(d.loc)}</p>` : ""}
          <div class="tnp-actions"><a class="tnp-btn" href="#tnp-contact">Get in Touch</a><button type="button" class="tnp-btn alt" data-vcard>Save Contact</button><button type="button" class="tnp-btn alt" data-share>Share</button></div></div>
      </div>
      ${nums.length ? `<div class="tnp-wrap tnp-nums">${nums.map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l || "")}</span></div>`).join("")}</div>` : ""}
      <nav class="tnp-nav" aria-label="Profile sections"><div class="tnp-wrap">${parts.map((p, i) => `<a href="#tnp-${p.id}" aria-current="${!i}">${p.label}</a>`).join("")}</div></nav>
      <main>${parts.map(p => p.html).join("")}</main>
      <p class="tnp-foot">Made with TapNext</p>
      <div class="tnp-bar"><a class="tnp-btn" href="#tnp-contact">Contact</a><button type="button" class="tnp-btn alt" data-vcard>Save</button><button type="button" class="tnp-btn alt" data-share>Share</button></div>
      <dialog class="tnp-dialog" aria-label="Work details"></dialog>`;
    root._work = work;
    root.querySelector(".tnp-form").addEventListener("submit", send);
    const q = root.querySelector(".tnp-search"); if (q) q.addEventListener("input", filter);
    spy();
  }

  function filter() {
    const cat = (root.querySelector('[data-filter][aria-pressed="true"]') || {}).dataset?.filter || "All";
    const q = (root.querySelector(".tnp-search")?.value || "").trim().toLowerCase();
    let shown = 0;
    root.querySelectorAll(".tnp-card").forEach(c => { c.hidden = (cat !== "All" && c.dataset.cat !== cat) || !c.textContent.toLowerCase().includes(q); if (!c.hidden) shown++; });
    root.querySelector(".tnp-none").hidden = shown > 0;
  }

  async function send(e) {
    e.preventDefault();
    const f = e.target, msg = f.querySelector(".tnp-msg"), v = n => f.elements[n].value.trim(), say = t => msg.textContent = t;
    if (!v("name") || !(v("email") || v("mobile"))) return say("Add your name and an email or mobile number.");
    if (v("email") && !f.elements.email.checkValidity()) return say("Check the email address.");
    if (!f.elements.consent.checked) return say("Tick the box to agree first.");
    await idReady;
    if (!pid) return say("Sending works on a published profile link.");
    const b = f.querySelector("button"); b.disabled = true; say("Sending…");
    let error; try { ({ error } = await sb.from("connections").insert({ profile_id: pid, name: v("name"), email: v("email"), mobile: v("mobile"), company: v("company"), message: v("message"), consent: true })); } catch (x) { error = x; }
    b.disabled = false;
    if (error) return say("Couldn't send. Please try again.");
    f.reset(); say("Sent. Thank you!");
  }

  function share() {
    const dlg = root.querySelector(".tnp-dialog");
    const draw = () => { const img = qrImg(link()); dlg.innerHTML = `<h2>Share this profile</h2>${img ? `<img class="tnp-qr" src="${img}" alt="QR code for this profile">` : ""}<p class="tnp-url">${esc(link())}</p><div class="tnp-actions"><button type="button" class="tnp-btn" data-copylink>Copy link</button>${navigator.share ? '<button type="button" class="tnp-btn alt" data-native>Share via…</button>' : ""}<button type="button" class="tnp-btn alt" data-close>Close</button></div>`; };
    draw(); if (!dlg.open) dlg.showModal(); track("share");
  }

  // Underline the section in view and keep its tab visible on small screens
  function spy() {
    if (!root || !root.isConnected) return;
    const nav = root.querySelector(".tnp-nav"), links = [...root.querySelectorAll(".tnp-nav a")];
    if (!links.length) return;
    let on = links[0];
    links.forEach(a => { const s = root.querySelector(a.getAttribute("href")); if (s.getBoundingClientRect().top <= 120) on = a; });
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) on = links[links.length - 1];
    if (on.getAttribute("aria-current") === "true" && nav._on === on) return;
    nav._on = on;
    links.forEach(a => a.setAttribute("aria-current", a === on));
    const bar = nav.firstElementChild, r = on.getBoundingClientRect(), b = bar.getBoundingClientRect();
    bar.scrollLeft += r.left - b.left - (b.width - r.width) / 2;
  }

  function touch(item) {
    const d = cur.d;
    if (d.email || d.phone) sendRequest(`Hi, I'm interested in "${item.title}".`, d.email ? "mail" : "sms");
    else root.querySelector("#tnp-contact").scrollIntoView();
  }

  function onClick(e) {
    const t = e.target.closest("button"), dlg = root.querySelector(".tnp-dialog");
    if (e.target === dlg) return dlg.close();
    if (!t) return;
    if (t.dataset.filter) {
      root.querySelectorAll("[data-filter]").forEach(b => b.setAttribute("aria-pressed", b === t));
      filter();
    } else if (t.dataset.view != null) {
      const w = root._work[+t.dataset.view];
      dlg.innerHTML = `${pic(w.image, w.title)}<h2>${esc(w.title)}</h2>${w.text ? `<p>${esc(w.text)}</p>` : ""}${w.price ? `<p>${esc(w.price)}</p>` : ""}<div class="tnp-actions" style="margin-top:20px">${okUrl(w.url) ? `<a class="tnp-btn" href="${esc(w.url)}" target="_blank" rel="noopener">Open project</a>` : ""}<button type="button" class="tnp-btn alt" data-close>Close</button></div>`;
      dlg.showModal();
    } else if (t.dataset.touch != null) touch(root._work[+t.dataset.touch]);
    else if ("close" in t.dataset) dlg.close();
    else if ("vcard" in t.dataset) { document.getElementById("save").click(); track("save"); }
    else if ("share" in t.dataset) share();
    else if ("copylink" in t.dataset) navigator.clipboard?.writeText(link()).then(() => t.textContent = "Copied", () => t.textContent = "Copy failed");
    else if ("native" in t.dataset) navigator.share({ title: document.title, url: link() }).catch(() => {});
    else if ("personal" in t.dataset) document.querySelector('.switcher button[data-t="personal"]').click();
  }

  window.render = function (keep) {
    original(keep);
    const pro = type === "professional";
    document.body.classList.toggle("tnp", pro);
    if (!pro) { if (root) { root.remove(); root = null; } return; }
    if (!root) { root = document.createElement("div"); root.className = "tnp-root"; root.addEventListener("click", onClick); document.body.prepend(root); }
    build();
    if (U && !counted) { counted = true; track("view"); }
  };
  addEventListener("scroll", spy, { passive: true });
  if (typeof cur !== "undefined" && cur) window.render(true);   // profile.js may have drawn before this file loaded
})();
