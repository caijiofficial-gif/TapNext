// TapNext Professional: draws the profile. Used by the public page and by the editor's live preview.
(() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const web = u => { u = String(u || "").trim(); if (!u) return ""; if (/^https?:\/\/[^\s]+$/i.test(u)) return u; return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(u) ? "https://" + u : ""; };
  const img = u => /^https:\/\/[^\s"'()\\]+$/i.test(u || "") || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u || "") ? u : "";
  const ytId = u => (String(u || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/))([\w-]{6,15})/) || [])[1];
  const lines = t => esc(t).replace(/\n/g, "<br>");

  const TEMPLATES = {
    tapnext: { name: "TapNext", bg: "#070708", card: "#121215", ink: "#F4F3EF", dim: "#9C9CA6", line: "#27272D", accent: "#E9E8E3" },
    executive: { name: "Executive", bg: "#F6F5F2", card: "#FFFFFF", ink: "#14161A", dim: "#62666E", line: "#E4E2DC", accent: "#1F4E5F" },
    noir: { name: "Noir", bg: "#0C0D0F", card: "#15171A", ink: "#F4F4F5", dim: "#9A9EA6", line: "#272A30", accent: "#D9B26F" },
    studio: { name: "Studio", bg: "#F3EDE4", card: "#FBF8F3", ink: "#2A211A", dim: "#7A6B5D", line: "#E2D6C6", accent: "#B4532A" },
    cobalt: { name: "Cobalt", bg: "#EEF1F8", card: "#FFFFFF", ink: "#0E1530", dim: "#5B6485", line: "#DDE2F0", accent: "#2F4BDB" }
  };
  const FONTS = { Figtree: "Figtree", Manrope: "Manrope", "Playfair Display": "Playfair Display", "Space Grotesk": "Space Grotesk" };
  const SOCIAL = [["linkedin", "LinkedIn", "https://linkedin.com/in/"], ["facebook", "Facebook", "https://facebook.com/"], ["instagram", "Instagram", "https://instagram.com/"], ["tiktok", "TikTok", "https://tiktok.com/@"], ["youtube", "YouTube", "https://youtube.com/@"], ["x", "X", "https://x.com/"], ["github", "GitHub", "https://github.com/"], ["telegram", "Telegram", "https://t.me/"]];

  // Block types and their fields. The editor builds its forms from this list.
  const BLOCKS = {
    about: { name: "About", text: ["About you", "area"] },
    stats: { name: "Highlights in numbers", add: "number", fields: [["value", "Number, e.g. 25+"], ["label", "What it counts"]] },
    services: { name: "Services", add: "service", fields: [["title", "Service"], ["price", "Price (optional)"], ["desc", "Short description", "area"]] },
    work: { name: "Featured work", add: "project", fields: [["image", "Picture", "image"], ["title", "Title"], ["desc", "Description", "area"], ["url", "Link (optional)"]] },
    experience: { name: "Experience", add: "role", fields: [["title", "Role"], ["org", "Company"], ["when", "Years"], ["desc", "What you did", "area"]] },
    education: { name: "Education", add: "school", fields: [["title", "Course or degree"], ["org", "School"], ["when", "Year"]] },
    skills: { name: "Skills", text: ["Skills, separated with commas", "area"] },
    gallery: { name: "Gallery", add: "photo", fields: [["image", "Picture", "image"]] },
    testimonials: { name: "Testimonials", add: "testimonial", fields: [["quote", "What they said", "area"], ["name", "Name"], ["role", "Role or company"]] },
    video: { name: "Videos", add: "video", fields: [["title", "Title"], ["url", "YouTube or video link"]] },
    links: { name: "Link buttons", add: "link", fields: [["label", "Button text"], ["url", "Link"]] },
    booking: { name: "Book a meeting", text: ["Short invitation", "area"], extra: [["label", "Button text"], ["url", "Booking link, e.g. Calendly"]] },
    faq: { name: "FAQ", add: "question", fields: [["q", "Question"], ["a", "Answer", "area"]] },
    statement: { name: "Big statement", text: ["One line you want remembered", "area"] },
    now: { name: "What I'm doing now", add: "update", fields: [["label", "Label, e.g. Building"], ["value", "What it is"]] },
    steps: { name: "How I work", add: "step", fields: [["title", "Step"], ["desc", "What happens", "area"]] },
    awards: { name: "Awards and press", add: "entry", fields: [["when", "Year"], ["title", "Award or article"], ["org", "Given or published by"]] },
    cases: { name: "Case studies", add: "case study", fields: [["image", "Picture", "image"], ["title", "Project"], ["desc", "The challenge and what you did", "area"], ["result", "Result, e.g. 40% faster"]] },
    products: { name: "Products", add: "product", fields: [["image", "Picture", "image"], ["title", "Name"], ["price", "Price"], ["url", "Order link"]] },
    certificates: { name: "Certifications", add: "certificate", fields: [["image", "Picture", "image"], ["title", "Certificate"], ["org", "Issued by"], ["when", "Year"]] },
    clients: { name: "Clients and partners", add: "client", fields: [["image", "Logo", "image"], ["title", "Name"]] },
    events: { name: "Speaking and events", add: "event", fields: [["image", "Picture", "image"], ["title", "Event or talk"], ["when", "Date"], ["org", "Venue"]] },
    documents: { name: "Brochures and documents", add: "document", fields: [["title", "Document name"], ["url", "Link to the file"]] },
    packages: { name: "Packages", add: "package", fields: [["title", "Package name"], ["price", "Price"], ["desc", "What's included, one per line", "area"], ["url", "Order or booking link"]] },
    contact: { name: "Contact form", text: ["Message above the form", "area"] }
  };
  let n = 0;
  const block = (type, more = {}) => ({ id: "b" + Date.now().toString(36) + n++, type, title: BLOCKS[type].name, hide: false, items: [], text: "", ...more });

  // First visit: bring over what was typed in the old professional editor
  function fromOld(d) {
    const sec = t => (d.sections || []).find(s => s && s[1] === t && s[4] !== 1)?.[3] || [];
    const list = (t, keys) => sec(t).map(r => Object.fromEntries(keys.map((k, i) => [k, r[i] || ""]))).filter(o => Object.values(o).some(Boolean));
    const about = [...(d.slides || []), ...sec("About").filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`)].join("\n");
    const blocks = [
      block("about", { text: about }), block("stats", { items: list("Numbers", ["value", "label"]) }),
      block("services", { items: list("Services", ["title", "desc"]) }),
      block("work", { items: sec("Featured work").map(r => ({ title: r[0] || "", image: r[2] || "", desc: r[3] || "", url: r[5] || "" })).concat(list("Projects", ["title", "desc"])) }),
      block("experience", { items: list("Experience", ["title", "when"]) }), block("education", { items: list("Education", ["title", "when"]) }),
      block("skills", { text: sec("Skills").join(", ") }), block("gallery", { items: sec("Portfolio").map(image => ({ image })) }),
      block("testimonials", { items: list("Testimonials", ["name", "quote"]) }), block("faq", { items: list("FAQ", ["q", "a"]) }),
      block("contact", { title: "Get in touch", text: "Leave your details and I will get back to you." })
    ];
    const l = d.links || {};
    return { template: "tapnext", accent: "", font: "Figtree", shape: "round", cover: "", company: "", blocks,
      social: Object.fromEntries([["linkedin", l.li], ["facebook", l.fb], ["instagram", l.ig], ["tiktok", l.tt], ["youtube", l.yt], ["x", l.x], ["github", l.gh], ["telegram", l.tg]].filter(x => x[1])), website: l.web || "" };
  }

  const socialUrl = (base, v) => { v = String(v).trim(); return /^(https?:\/\/|www\.|[a-z0-9-]+(\.[a-z0-9-]+)+\/)/i.test(v) ? web(v) : base + encodeURIComponent(v.replace(/^@/, "")); };

  function body(b) {
    const items = (b.items || []).filter(i => Object.values(i).some(v => String(v || "").trim()));
    const t = String(b.text || "").trim();
    if (b.type === "about") return t && `<p>${lines(t)}</p>`;
    if (b.type === "skills") return t && `<div class="chips">${t.split(",").map(x => x.trim()).filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("")}</div>`;
    if (b.type === "booking") return web(b.url) ? `${t ? `<p>${lines(t)}</p>` : ""}<a class="btn main" href="${esc(web(b.url))}" target="_blank" rel="noopener">${esc(b.label || "Book a meeting")}</a>` : "";
    if (b.type === "contact") return `${t ? `<p>${lines(t)}</p>` : ""}<form class="lead"><input name="name" placeholder="Your name" aria-label="Your name" required maxlength="80"><input name="email" type="email" placeholder="Email" aria-label="Email" maxlength="120"><input name="mobile" placeholder="Mobile number" aria-label="Mobile number" maxlength="30"><input name="company" placeholder="Company (optional)" aria-label="Company" maxlength="80"><textarea name="message" rows="3" placeholder="Message" aria-label="Message" maxlength="500"></textarea><button class="btn main">Send my details</button><p class="msg" role="status"></p></form>`;
    if (!items.length) return "";
    if (b.type === "stats") return `<div class="stats">${items.map(i => `<div><b>${esc(i.value)}</b><small>${esc(i.label)}</small></div>`).join("")}</div>`;
    if (b.type === "services") return items.map(i => `<div class="row"><div class="top"><b>${esc(i.title)}</b>${i.price ? `<em>${esc(i.price)}</em>` : ""}</div>${i.desc ? `<p>${lines(i.desc)}</p>` : ""}</div>`).join("");
    if (b.type === "experience" || b.type === "education") return `<ol class="time">${items.map(i => `<li><b>${esc(i.title)}</b><small>${esc([i.org, i.when].filter(Boolean).join(" · "))}</small>${i.desc ? `<p>${lines(i.desc)}</p>` : ""}</li>`).join("")}</ol>`;
    if (b.type === "work") return `<div class="grid">${items.map(i => `<article>${img(i.image) ? `<img src="${esc(i.image)}" alt="${esc(i.title)}">` : ""}<b>${esc(i.title)}</b>${i.desc ? `<p>${lines(i.desc)}</p>` : ""}${web(i.url) ? `<a href="${esc(web(i.url))}" target="_blank" rel="noopener">View project</a>` : ""}</article>`).join("")}</div>`;
    if (b.type === "gallery") { const g = items.filter(i => img(i.image)); return g.length ? `<div class="gal">${g.map(i => `<img src="${esc(i.image)}" alt="">`).join("")}</div>` : ""; }
    if (b.type === "testimonials") return items.map(i => `<blockquote>${lines(i.quote)}<footer>${esc([i.name, i.role].filter(Boolean).join(", "))}</footer></blockquote>`).join("");
    if (b.type === "video") return items.filter(i => web(i.url)).map(i => ytId(i.url) ? `<iframe src="https://www.youtube-nocookie.com/embed/${ytId(i.url)}" title="${esc(i.title || "Video")}" loading="lazy" allowfullscreen></iframe>` : `<a class="btn" href="${esc(web(i.url))}" target="_blank" rel="noopener">${esc(i.title || "Watch video")}</a>`).join("");
    if (b.type === "links") return items.filter(i => web(i.url)).map(i => `<a class="btn" href="${esc(web(i.url))}" target="_blank" rel="noopener">${esc(i.label || i.url)}</a>`).join("");
    if (b.type === "statement") return t && `<p class="say">${lines(t)}</p>`;
    if (b.type === "now") return items.length ? `<dl class="now">${items.map(i => `<div><dt>${esc(i.label)}</dt><dd>${esc(i.value)}</dd></div>`).join("")}</dl>` : "";
    if (b.type === "steps") return items.length ? `<ol class="steps">${items.map(i => `<li><b>${esc(i.title)}</b><p>${lines(i.desc)}</p></li>`).join("")}</ol>` : "";
    if (b.type === "awards") return items.length ? `<ul class="awards">${items.map(i => `<li><span>${esc(i.when)}</span><div><b>${esc(i.title)}</b><small>${esc(i.org)}</small></div></li>`).join("")}</ul>` : "";
    const pic = i => img(i.image) ? `<img src="${esc(i.image)}" alt="${esc(i.title)}">` : "";
    const go = (i, label) => web(i.url) ? `<a href="${esc(web(i.url))}" target="_blank" rel="noopener">${label}</a>` : "";
    const list = (cls, f) => items.length ? `<div class="${cls}">${items.map(i => `<div>${f(i)}</div>`).join("")}</div>` : "";
    if (b.type === "cases") return list("cases", i => `${pic(i)}<div><b>${esc(i.title)}</b><p>${lines(i.desc)}</p><strong>${esc(i.result)}</strong></div>`);
    if (b.type === "products") return list("shelf", i => `${pic(i)}<b>${esc(i.title)}</b><small>${esc(i.price)}</small>${go(i, "Order")}`);
    if (b.type === "certificates" || b.type === "events") return list("media", i => `${pic(i)}<div><b>${esc(i.title)}</b><small>${esc([i.org, i.when].filter(Boolean).join(", "))}</small></div>`);
    if (b.type === "clients") return list("logos", i => pic(i) || `<b>${esc(i.title)}</b>`);
    if (b.type === "documents") return list("docs", i => `<b>${esc(i.title)}</b>${go(i, "Open")}`);
    if (b.type === "packages") return list("packs", i => `<b>${esc(i.title)}</b><strong>${esc(i.price)}</strong><p>${lines(i.desc)}</p>${go(i, "Choose")}`);
    if (b.type === "faq") return items.map(i => `<details><summary>${esc(i.q)}</summary><p>${lines(i.a)}</p></details>`).join("");
    return "";
  }

  const CSS = `
:host{display:block;container-type:inline-size}
*{box-sizing:border-box}
.page{background:var(--bg);color:var(--ink);font-family:var(--font),system-ui,sans-serif;font-size:15px;line-height:1.55;min-height:100%;padding-bottom:28px;overflow-wrap:anywhere}
.wrap{max-width:1040px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr);gap:14px;padding:0 14px}
.cover{height:170px;background:radial-gradient(circle at 75% 15%,color-mix(in srgb,var(--ac) 45%,transparent),transparent 65%),color-mix(in srgb,var(--ac) 12%,var(--bg)) center/cover;margin:0 -14px}
.id{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:0 20px 22px;margin-top:-48px;position:relative;text-align:center;align-self:start}
.av{width:104px;height:104px;border-radius:50%;border:5px solid var(--card);margin:-52px auto 10px;background:var(--ac) center/cover;color:var(--on);display:grid;place-items:center;font-size:38px;font-weight:700;position:relative;top:0}
.id{padding-top:64px}.av{margin-top:-116px}
h1{font-family:'Bricolage Grotesque',var(--font),sans-serif;font-size:28px;line-height:1.1;letter-spacing:-.02em;margin:0}h2{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--dim);margin:0 0 12px}
.sub{margin:6px 0 0;font-weight:600}.meta{margin:2px 0 0;color:var(--dim);font-size:13px}
.actions{display:flex;gap:8px;margin-top:16px}.actions .btn{flex:1;margin:0}
.btn{display:block;width:100%;text-align:center;padding:12px 14px;margin:8px 0 0;border-radius:var(--br);border:1px solid var(--line);background:none;color:var(--ink);font:600 14px var(--font),system-ui,sans-serif;text-decoration:none;cursor:pointer}
.btn.main{background:var(--ac);border-color:var(--ac);color:var(--on)}
.contacts{margin-top:16px;display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.contacts a{padding:7px 13px;border-radius:var(--br);background:color-mix(in srgb,var(--ac) 11%,transparent);color:var(--ink);font-size:13px;font-weight:600;text-decoration:none}
section{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px}
section p{margin:0 0 8px}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chips span{border:1px solid var(--line);border-radius:var(--br);padding:6px 13px;font-size:13px}
.stats{display:flex;flex-wrap:wrap;gap:12px}.stats div{flex:1 1 90px}.stats b{display:block;font-size:28px;color:var(--ac)}.stats small{color:var(--dim)}
.row{padding:12px 0;border-top:1px solid var(--line)}.row:first-of-type{border:0;padding-top:0}.top{display:flex;justify-content:space-between;gap:12px}.top em{font-style:normal;color:var(--ac);font-weight:700;text-align:right}.row p{color:var(--dim);margin:4px 0 0}
.time{list-style:none;margin:0;padding:0 0 0 18px;border-left:2px solid var(--line)}.time li{position:relative;margin-bottom:14px}.time li::before{content:"";position:absolute;left:-24px;top:6px;width:10px;height:10px;border-radius:50%;background:var(--ac)}.time small{display:block;color:var(--dim)}
.grid{display:grid;gap:12px}.grid article{border:1px solid var(--line);border-radius:var(--r);overflow:hidden;padding:0 14px 14px}.grid img{display:block;width:calc(100% + 28px);margin:0 -14px 12px;aspect-ratio:4/3;object-fit:cover}.grid b{display:block;padding-top:2px}.grid article:not(:has(img)){padding-top:14px}.grid a{color:var(--ac);font-weight:700}
.gal{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.gal img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;cursor:zoom-in}
blockquote{margin:0 0 12px;padding-left:14px;border-left:3px solid var(--ac)}blockquote footer{color:var(--dim);font-size:13px;margin-top:4px}
iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:12px}
details{border-top:1px solid var(--line);padding:10px 0}summary{cursor:pointer;font-weight:700}
.lead{display:grid;gap:8px}.lead input,.lead textarea{width:100%;padding:11px 13px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:14px var(--font),system-ui,sans-serif}
.msg{font-size:13px;color:var(--dim);margin:0}
.foot{text-align:center;color:var(--dim);font-size:12px}
.lb{position:fixed;inset:0;background:#000e;display:grid;place-items:center;padding:20px;z-index:9;cursor:zoom-out}.lb img{max-width:100%;max-height:90vh}
@container (min-width:760px){
.cover{height:240px;margin:0 -14px}
.wrap{grid-template-columns:320px minmax(0,1fr);align-items:start}
.cover{grid-column:1/-1}.side{position:sticky;top:16px}.main{padding-top:14px}.grid{grid-template-columns:1fr 1fr}}
.side{display:grid;gap:14px}.main{display:grid;gap:14px;align-content:start;grid-template-columns:minmax(0,1fr)}
/* editorial layer */
.page{background:radial-gradient(70% 45% at 100% 30%,color-mix(in srgb,var(--ac) 10%,transparent),transparent),var(--bg)}
.cover{width:100cqw;justify-self:center;margin:0;height:210px;background-color:color-mix(in srgb,var(--ac) 22%,var(--bg));background-image:radial-gradient(60% 120% at 80% 0,color-mix(in srgb,var(--ac) 70%,transparent),transparent),radial-gradient(50% 100% at 10% 100%,var(--bg),transparent);background-size:cover;background-position:center}
.id,section{border:1px solid color-mix(in srgb,var(--line) 70%,transparent);box-shadow:0 18px 50px color-mix(in srgb,var(--ac) 9%,transparent)}
.id{background:color-mix(in srgb,var(--card) 82%,transparent);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
section{padding:28px}h2{font:700 23px/1.2 'Bricolage Grotesque',var(--font),sans-serif;letter-spacing:-.02em;text-transform:none;color:var(--ink);margin-bottom:12px}
.btn{transition:transform .15s,box-shadow .2s}.btn:hover{transform:translateY(-1px);box-shadow:0 8px 22px color-mix(in srgb,var(--ac) 25%,transparent)}
.btn.main{display:block;padding-top:12px}
.lead input,.lead textarea{background:color-mix(in srgb,var(--bg) 55%,var(--card));border-color:var(--line);padding:13px 15px}
.lead :focus{outline:2px solid var(--ac);outline-offset:1px}
@container (min-width:760px){.cover{height:320px}.wrap{column-gap:24px;padding:0 24px}.main{padding-top:24px}.lead{grid-template-columns:1fr 1fr}.lead textarea,.lead .btn,.lead .msg{grid-column:1/-1}}
@media(prefers-reduced-motion:reduce){.btn{transition:none}}
.page[data-bg=solid]{background:var(--bg)}.page[data-bg=image]{background:linear-gradient(color-mix(in srgb,var(--bg) 78%,transparent),color-mix(in srgb,var(--bg) 78%,transparent)),var(--wall) center/cover}
.page[data-fx=flat] :is(.id,section){box-shadow:none;backdrop-filter:none}.page[data-fx=glow] :is(.id,section[data-style=card]){box-shadow:0 0 32px color-mix(in srgb,var(--ac) 32%,transparent)}
.packs{display:grid;gap:14px}.packs>div{border:1px solid var(--line);border-radius:var(--r);padding:18px}.packs strong{display:block;font-size:26px}.packs a{color:var(--ac);font-weight:700}
.page{overflow-x:clip}.cover{justify-self:start;margin-left:calc(50% - 50cqw)}
.cases,.media,.docs{display:grid;gap:18px}.cases img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:12px}.cases strong{color:var(--ac);font-size:22px}
.shelf{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory}.shelf>div{flex:0 0 200px;display:grid;gap:4px;align-content:start;scroll-snap-align:start}.shelf img{width:200px;height:220px;object-fit:cover;border-radius:12px}
.media>div{display:flex;gap:14px;align-items:center}.media img{width:84px;height:64px;object-fit:cover;border-radius:8px}.media small{display:block;color:var(--dim)}
.logos{display:flex;flex-wrap:wrap;gap:28px;align-items:center}.logos img{max-width:110px;height:44px;object-fit:contain}
.docs>div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding-bottom:10px}.shelf a,.docs a{color:var(--ac);font-weight:700}
section[data-style=accent] strong{color:var(--on)}
@container (min-width:760px){.cases>div{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:center}.cases>div:nth-child(even) img{order:2}.cases>div>:only-child{grid-column:1/-1}}
section[data-style=open]{background:none;border:0;border-top:1px solid var(--line);border-radius:0;box-shadow:none;padding:24px 4px}
section[data-style=accent]{background:var(--ac);color:var(--on);border:0;--ink:var(--on);--dim:var(--on);--line:color-mix(in srgb,var(--on) 30%,transparent)}
section[data-style=accent] :is(b,em,a,.btn){color:var(--on)}section[data-style=accent] .btn.main{background:var(--on);color:var(--ac)}section[data-style=accent] :is(input,textarea){background:transparent}
[data-block=about] p{font-size:19px;line-height:1.6}
.say{font:700 clamp(28px,6cqw,46px)/1.12 'Bricolage Grotesque',var(--font),sans-serif;letter-spacing:-.03em}[data-block=statement] h2{font-size:14px;color:var(--dim)}
.now{margin:0}.now div{display:grid;grid-template-columns:minmax(90px,30%) 1fr;gap:12px;padding:10px 0;border-top:1px solid var(--line)}.now dt{color:var(--dim)}.now dd{margin:0;font-weight:600}
.steps{margin:0;padding:0;list-style:none;counter-reset:s}.steps li{counter-increment:s;position:relative;padding:0 0 18px 52px}.steps li::before{content:counter(s);position:absolute;left:0;top:-4px;font:800 34px 'Bricolage Grotesque',sans-serif;color:var(--ac)}section[data-style=accent] .steps li::before{color:var(--on)}
.awards{margin:0;padding:0;list-style:none}.awards li{display:flex;gap:20px;padding:12px 0;border-top:1px solid var(--line)}.awards span{min-width:44px;color:var(--dim)}.awards small{display:block;color:var(--dim)}
[data-block=testimonials] h2~blockquote{font-size:19px}
[data-block=gallery] .gal img:first-child{grid-column:span 2;grid-row:span 2;height:100%}
@container (min-width:760px){[data-block=work] .grid article:first-child:nth-last-child(odd){grid-column:1/-1}[data-block=work] .grid article:first-child:nth-last-child(odd) img{aspect-ratio:21/9}}`;

  function render(host, d, opts = {}) {
    const p = d.pro, t = TEMPLATES[p.template] || TEMPLATES.tapnext;
    const ac = /^#[0-9a-f]{6}$/i.test(p.accent) ? p.accent : t.accent, font = FONTS[p.font] || "Figtree";
    const on = 0.299 * parseInt(ac.slice(1, 3), 16) + 0.587 * parseInt(ac.slice(3, 5), 16) + 0.114 * parseInt(ac.slice(5, 7), 16) > 150 ? "#101114" : "#fff";
    if (!document.querySelector(`link[data-font="${font}"]`)) {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.font = font;
      l.href = `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, "+")}:wght@400;600;700&display=swap`; document.head.append(l);
    }
    if (!document.querySelector('link[data-font="Bricolage"]')) { const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.font = "Bricolage"; l.href = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&display=swap"; document.head.append(l); }
    const root = host.shadowRoot || host.attachShadow({ mode: "open" });
    const radius = p.shape === "square" ? ["4px", "4px"] : p.shape === "soft" ? ["12px", "10px"] : ["20px", "50px"];
    const contacts = [d.phone && ["Call", "tel:" + d.phone.replace(/[^\d+]/g, "")], d.email && ["Email", "mailto:" + d.email], web(p.website) && ["Website", web(p.website)],
      ...SOCIAL.map(([k, name, base]) => p.social?.[k] && [name, socialUrl(base, p.social[k])])].filter(x => x && x[1]);
    const sections = p.blocks.filter(b => !b.hide && BLOCKS[b.type]).map(b => { let h = body(b); return (h || (opts.focus === `section[data-id="${b.id}"]` && (h = `<p class="msg">Add content in the side panel to show this section.</p>`))) ? `<section data-block="${b.type}" data-id="${esc(b.id)}" data-style="${["card", "open", "accent"].includes(b.style) ? b.style : ({ about: "open", statement: "open", stats: "accent", services: "open", skills: "open", steps: "open", awards: "open" })[b.type] || "card"}"><h2>${esc(b.title)}</h2>${h}</section>` : ""; }).join("");
    root.innerHTML = `<style>${CSS}</style><div class="page" data-bg="${esc(p.bg || "")}" data-fx="${esc(p.fx || "")}" style="${p.bg === "image" && img(p.bgImage) ? `--wall:url('${esc(p.bgImage)}');` : ""}--bg:${t.bg};--card:${t.card};--ink:${t.ink};--dim:${t.dim};--line:${t.line};--ac:${ac};--on:${on};--font:'${font}';--r:${radius[0]};--br:${radius[1]}">
      <div class="wrap"><div class="cover" ${img(p.cover) ? `style="background-image:url('${esc(p.cover)}')"` : ""}></div>
      <div class="side"><header class="id"><div class="av" ${img(d.photo) ? `style="background-image:url('${esc(d.photo)}')"` : ""}>${img(d.photo) ? "" : esc((d.name || "").trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase() || "✦")}</div>
        <h1>${esc(d.name || "Your name")}</h1>${d.sub ? `<p class="sub">${esc(d.sub)}</p>` : ""}<p class="meta">${esc([p.company, d.loc].filter(Boolean).join(" · "))}</p>
        <div class="actions"><button class="btn main" data-act="save">Save contact</button><button class="btn" data-act="share">Share</button></div>
        <div class="contacts">${contacts.map(([name, u]) => `<a href="${esc(u)}" ${/^https/.test(u) ? 'target="_blank" rel="noopener"' : ""}>${name}</a>`).join("")}</div></header></div>
      <main class="main">${sections}<p class="foot">Made with TapNext</p></main></div></div>`;

    const say = (el, m) => { el.textContent = m; };
    const sheet = root.querySelector(".page");
    sheet.onclick = async e => {
      const pic = e.target.closest(".gal img");
      if (pic) { const o = document.createElement("div"); o.className = "lb"; o.innerHTML = `<img src="${esc(pic.getAttribute("src"))}" alt="">`; o.onclick = () => o.remove(); sheet.append(o); return; }
      if (opts.preview) { if (e.target.closest("a,[data-act]")) e.preventDefault(); return; }
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (act === "save") { saveContact(d); opts.track?.("save"); }
      if (act === "share") {
        opts.track?.("share");
        try { if (navigator.share) await navigator.share({ title: d.name, url: location.href }); else { await navigator.clipboard.writeText(location.href); e.target.textContent = "Link copied"; } } catch {}
      }
    };
    sheet.onsubmit = async e => {
      e.preventDefault();
      const f = e.target, out = f.querySelector(".msg"), v = Object.fromEntries(new FormData(f));
      if (opts.preview) return say(out, "Preview only. Visitors can send this on your public page.");
      if (!v.email && !v.mobile) return say(out, "Add an email or mobile number.");
      const b = f.querySelector("button"); b.disabled = true; say(out, "Sending…");
      const ok = await opts.lead?.(v); b.disabled = false;
      if (ok) f.reset();
      say(out, ok ? "Sent. Thank you!" : "Could not send. Please try again.");
    };
  }
  function saveContact(d) {
    const c = x => String(x || "").replace(/[\r\n]+/g, " ").replace(/([\\;,])/g, "\\$1").trim();
    const parts = c(d.name).split(/\s+/), last = parts.length > 1 ? parts.pop() : "";
    const v = ["BEGIN:VCARD", "VERSION:3.0", `FN:${c(d.name)}`, `N:${last};${parts.join(" ")};;;`, d.sub && `TITLE:${c(d.sub)}`, d.pro.company && `ORG:${c(d.pro.company)}`,
      d.phone && `TEL;TYPE=CELL:${c(d.phone)}`, d.email && `EMAIL:${c(d.email)}`, web(d.pro.website) && `URL:${web(d.pro.website)}`, "END:VCARD"].filter(Boolean).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([v], { type: "text/vcard" })); a.download = (d.name || "contact").replace(/[^\w-]+/g, "_") + ".vcf";
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  window.TNPro = { render, fromOld, block, BLOCKS, TEMPLATES, FONTS, SOCIAL, esc, img };
})();
