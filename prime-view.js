// App-style personal profile, drawn from the same data profile.js loads. Professional profiles are left alone.
(() => {
  const acc = document.getElementById("acc");
  if (!acc) return;
  const page = document.createElement("div");
  page.id = "tp"; page.hidden = true; document.body.prepend(page);
  const PLAY = '<i class="tp-play"></i>';
  const head = t => `<h2>${esc(t)}</h2>`;
  const card = (ic, title, text) => `<div class="tp-card">${svg(ic)}<div><b>${esc(title)}</b><small>${esc(text)}</small></div></div>`;

  const sec = (k, title, html) => html ? `<section class="tp-sec" data-k="${esc(k)}">${title ? head(title) : ""}${html}</section>` : "";

  function video([title, url]) {
    if (!okUrl(url)) return "";
    const id = ytId(url), face = `${PLAY}<span>${esc(title)}</span>`;
    return id ? `<button type="button" class="tp-video" data-yt="${id}" style="background-image:url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)">${face}</button>`
      : `<a class="tp-video" href="${esc(url)}" target="_blank" rel="noopener">${face}</a>`;
  }

  function draw() {
    const on = typeof cur !== "undefined" && cur && type === "personal" && !!cat;
    document.body.classList.toggle("tp-on", on); page.hidden = !on;
    if (!on) return;
    const d = cur.d, used = new Set();
    const secs = d.sections.filter(s => s[4] !== 1 && hasData(s[2], s[3]) && (!catOf(s) || catOf(s) === cat));
    const take = t => { const s = secs.find(x => x[1] === t); if (s) used.add(s); return s ? s[3] : []; };
    const kv = t => Object.fromEntries(take(t));
    const C = CATL[cat], motto = kv(C + " motto"), about = kv("About me");
    const info = kv({ student: "School", gamer: "Gaming profile", athlete: "Athlete profile" }[cat]);
    const role = { student: info.Course, gamer: info["Main game"], athlete: [info.Sport, info.Position].filter(Boolean).join(" ") }[cat] || d.sub;
    const org = { student: info.School, gamer: "", athlete: info.Team }[cat];
    let stats = take(C + " stats").slice(0, 3);
    if (!stats.length && cat === "gamer") stats = [[info.Rank, "Rank"], [info.Platform, "Platform"]].filter(x => x[0]);
    const cover = bgOk(d) ? d.bg : d.photo;
    const cats = [...acc.querySelectorAll(".cat-tab")].map(b => b.dataset.cat);
    const awards = take({ student: "Certificates and achievements", gamer: "Gaming achievements", athlete: "Records and results" }[cat]).concat(take("Featured highlights"));
    const games = take("Favorite games"), tags = take("Hobbies and interests"), skills = take(cat === "athlete" ? "Athletic interests" : "Talents and skills");
    const projects = take("School projects and creative work");
    const videos = take("Gaming highlights").concat(take("Videos")), photos = take("Gallery");
    const links = (d.quick || []).map(([k, h]) => `<a href="${esc(safeHref(h))}" target="_blank" rel="noopener" aria-label="${esc(LBL[k] || k)}">${svg(k)}</a>`).join("");
    const rest = secs.filter(s => !used.has(s) && !/ (motto|stats)$/.test(s[1]));
    const tools = d.tools && d.tools[cat];

    page.innerHTML = `
    <header class="tp-hero">${cover ? `<img class="tp-cover" src="${esc(cover)}" alt="">` : ""}
      <div class="tp-top">${cats.length > 1 ? `<select aria-label="Profile category">${cats.map(c => `<option value="${c}" ${c === cat ? "selected" : ""}>${CATL[c]}</option>`).join("")}</select>` : `<span></span>`}
        <button type="button" data-act="qr" aria-label="Show QR code">${svg("grid")}</button></div>
      <div class="tp-id">${d.photo ? `<img src="${esc(d.photo)}" alt="">` : `<span>${esc((d.name || "?")[0].toUpperCase())}</span>`}
        <div><h1>${esc(d.name)}</h1><p>${esc([C, role].filter(Boolean).join(" • "))}</p></div></div>
      <p class="tp-loc">${esc([d.loc, org].filter(Boolean).join("  |  "))}</p>
    </header>
    <main>
      ${cur.sample && !U ? `<p class="tp-note">This is a sample. <a href="editor.html?type=personal">Make it yours</a></p>` : ""}
      ${cur.sample && !U ? "" : ""}${!U && !cur.sample && !(motto.Quote || motto["My goal"] || stats.length || awards.length || games.length || videos.length) ? `<a class="tp-empty" href="editor.html?type=personal"><b>Finish your ${C} profile</b><small>Add a quote, stats, achievements and highlights. Only you see this.</small><span>Add details</span></a>` : ""}
      ${sec("quote", "", motto.Quote ? `<blockquote>“${esc(motto.Quote)}”</blockquote>` : "")}
      ${sec("interests", "", tags.length ? `<div class="tp-tags">${tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>` : "")}
      ${sec("stats", "", stats.length ? `<div class="tp-stats">${stats.map(([v, l], i) => `<div>${svg(["trophy", "chart", "star"][i])}<b>${esc(v)}</b><small>${esc(l)}</small></div>`).join("")}</div>` : "")}
      ${sec("achievements", "Achievements", awards.length ? `<div class="tp-strip">${awards.map(([t, s]) => `<div class="tp-medal">${svg("trophy")}<b>${esc(t)}</b><small>${esc(s || "")}</small></div>`).join("")}</div>` : "")}
      ${sec("games", "Favorite Games", games.length ? `<div class="tp-strip">${games.map((g, i) => `<div class="tp-game" style="--h:${(i * 67 + 250) % 360}"><b>${esc(g.slice(0, 2))}</b><small>${esc(g)}</small></div>`).join("")}</div>` : "")}
      ${sec("links", cat === "gamer" ? "Streaming & Socials" : "Connect", links ? `<div class="tp-strip tp-links">${links}</div>` : "")}
      ${sec("status", "", (info["Online status"] ? card("user", "Online status", info["Online status"]) : "") + (info["Recently played"] ? card("game", "Recently played", info["Recently played"]) : ""))}
      ${sec("team", "", info["Team or clan"] ? card("game", "Team / Clan", info["Team or clan"]) : "")}
      ${sec("highlights", "Highlights", videos.map(video).join(""))}
      ${sec("goal", "", motto["My goal"] ? card("star", cat === "student" ? "Current Goals" : "My Goal", motto["My goal"]) : "")}
      ${sec("skills", "", skills.length ? card("brief", cat === "athlete" ? "Athletic Interests" : "Skills", skills.join(" • ")) : "")}
      ${sec("projects", "Projects", projects.map(([t, s]) => card("file", t, s || "")).join(""))}
      ${sec("gallery", "Gallery", photos.length ? `<div class="gal">${photos.map(src => `<img src="${esc(src)}" alt="">`).join("")}</div>` : "")}
      ${sec("about", "About Me", (d.slides || []).length ? `<p class="tp-about">${d.slides.map(esc).join("<br>")}</p>` : "")}
      ${sec("birthday", "", [["Birthday", about.Birthday], ["Hometown", about.Hometown]].filter(x => x[1]).map(x => card("user", x[0], x[1])).join(""))}
      ${rest.map(s => sec("x:" + s[1], "", `<details><summary>${svg(s[0])}${esc(s[1])}</summary><div>${body(s[2], s[3])}</div></details>`)).join("")}
      ${sec("today", "", tools && tools.show ? `<details open><summary>${svg("chart")}Today</summary><div class="tp-today"></div></details>` : "")}
      <a class="tp-community" hidden target="_blank" rel="noopener"></a>
      ${U ? `<p class="tp-note"><a href="login.html?next=${encodeURIComponent("editor.html?type=personal")}">Is this your card? Sign in to edit</a></p>` : ""}
    </main>
    <nav class="tp-nav"><a href="index.html" aria-label="Home" title="Home">${svg("web")}</a><button type="button" data-act="share" aria-label="Share" title="Share">${svg("msg")}</button>
      <button type="button" class="tp-plus" data-act="save" aria-label="Save contact">+</button>
      ${U ? `<button type="button" data-act="qr" aria-label="Show QR code" title="Show QR code">${svg("grid")}</button>` : `<a href="tools.html#${cat}" aria-label="Tools" title="Tools">${svg("chart")}</a>`}
      ${U ? `<button type="button" data-act="top" aria-label="Profile" title="Profile">${svg("user")}</button>` : `<a href="editor.html?type=personal" aria-label="Edit" title="Edit">${svg("user")}</a>`}</nav>`;

    const box = page.querySelector(".tp-today");
    if (box && window.TNTools) TNTools.view(box, cat, tools);
    const from = document.getElementById("community"), to = page.querySelector(".tp-community");
    const join = () => { if (from && !from.hidden) { to.href = from.href; to.textContent = from.textContent; to.hidden = false; } };
    join(); if (from) new MutationObserver(join).observe(from, { attributes: true, childList: true });
    document.dispatchEvent(new CustomEvent("tp:draw", { detail: { page, cat } }));
  }

  function showQr() {
    const src = qrImg(location.href);
    if (!src) return toast("QR is loading. Tap again.");
    openLb(src);
  }
  page.addEventListener("change", e => {
    if (!e.target.matches("select")) return;
    cat = e.target.value; render(true);
    if (window.parent !== window) parent.postMessage({ tnCat: cat }, location.protocol === "file:" ? "*" : window.origin);
  });
  page.addEventListener("click", async e => {
    const yt = e.target.closest("[data-yt]");
    if (yt) { yt.outerHTML = `<iframe class="tp-video" src="https://www.youtube-nocookie.com/embed/${yt.dataset.yt}?autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Video"></iframe>`; return; }
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "save") document.getElementById("save").click();
    if (act === "qr") showQr();
    if (act === "top") scrollTo({ top: 0, behavior: "smooth" });
    if (act === "share") {
      try { if (navigator.share) await navigator.share({ title: cur.d.name, url: location.href }); else { await navigator.clipboard.writeText(location.href); toast("Link copied"); } } catch (err) {}
    }
  });
  new MutationObserver(draw).observe(acc, { childList: true });
  draw();

  // Inside the editor's live preview: show the unsaved form data, and never navigate or write anything
  if (window.parent === window || !(window.name === "tn-preview" || new URLSearchParams(location.search).has("preview"))) return;
  window.pushTools = async () => false;
  document.addEventListener("click", e => { if (e.target.closest("a")) e.preventDefault(); }, true);
  let latest = null;
  const apply = () => { cur = { d: latest, sample: false }; type = "personal"; cat = latest.category; const y = scrollY; render(true); setTimeout(() => scrollTo(0, y)); };
  addEventListener("message", e => {
    if ((e.origin !== window.origin && location.protocol !== "file:") || e.source !== parent || !e.data || !e.data.tnPreview) return;
    latest = e.data.tnPreview; apply();
  });
  const hello = setInterval(() => { if (!cur) return; clearInterval(hello); parent.postMessage({ tnReady: true }, location.protocol === "file:" ? "*" : window.origin); }, 100);
})();
