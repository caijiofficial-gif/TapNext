// Professional editor: tabs, design picker, section order, share link, contacts inbox and stats.
// Load after editor.js, editor-plus.js and editor-tools.js. Uses their globals: type, saved, remote, sb, esc.
(() => {
  if (typeof type === "undefined" || type !== "professional") return;
  const form = document.getElementById("form");
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TABS = [["profile", "Profile"], ["work", "Work"], ["more", "More"], ["design", "Design"], ["share", "Share"]];
  const GROUP = { profile: ["Photo", "Basics", "Intro slides", "Links", "About", "Skills", "Numbers"],
    work: ["Featured work", "Services", "Portfolio", "Projects", "Products", "Testimonials", "Experience", "Education", "Awards and certificates", "How I work"],
    design: ["Design"], share: ["Publish", "Contacts and stats"] };
  const DESIGNS = [["classic", "Classic", "#fff", "#141414"], ["ivory", "Ivory", "#f7f3ea", "#2a241b"], ["noir", "Noir", "#0e0e10", "#f3f1ec"]];
  const ORDER = [["about", "About"], ["work", "Featured Work"], ["process", "How I work"], ["experience", "Experience"], ["achievements", "Achievements"], ["education", "Education"], ["testimonials", "Testimonials"], ["faq", "FAQ"], ["contact", "Contact"]];
  let tab = "profile", rows = [];
  try { tab = sessionStorage.tnpe_tab || tab; } catch (e) {}

  const changed = el => el.dispatchEvent(new Event("input", { bubbles: true }));   // editor.js autosaves on this
  const sectionTab = s => { const h = $("h2", s)?.textContent.trim(); return (TABS.find(([k]) => GROUP[k]?.includes(h)) || ["more"])[0]; };
  function show(k) {
    tab = TABS.some(t => t[0] === k) ? k : "profile";
    try { sessionStorage.tnpe_tab = tab; } catch (e) {}
    $$(".form-section", form).forEach(s => s.classList.toggle("tab-off", sectionTab(s) !== tab));
    $$("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
    if (tab === "share") inbox();
  }

  function setup() {
    if (!$("#name") || $("#pDesign")) return;
    const order = [...(saved.order || []).filter(k => ORDER.some(o => o[0] === k))];
    ORDER.forEach(([k]) => { if (!order.includes(k)) order.push(k); });
    const design = DESIGNS.some(d => d[0] === saved.design) ? saved.design : "classic";
    form.insertAdjacentHTML("beforeend", `
      <section class="form-section" id="designSec"><h2>Design</h2><p>Pick the look of your public profile.</p>
        <div class="designs" role="radiogroup" aria-label="Design">${DESIGNS.map(([k, n, bg, ink]) => `<button type="button" role="radio" aria-checked="${k === design}" data-design="${k}"><i style="background:${bg};color:${ink}">Aa</i>${n}</button>`).join("")}</div>
        <input type="hidden" id="pDesign" value="${design}"><h3>Section order</h3><p>Sections without content stay hidden.</p>
        <ol class="orderlist">${order.map(k => `<li data-k="${k}"><span>${ORDER.find(o => o[0] === k)[1]}</span><button type="button" class="btn-sm" data-move="-1" aria-label="Move up">↑</button><button type="button" class="btn-sm" data-move="1" aria-label="Move down">↓</button></li>`).join("")}</ol>
        <input type="hidden" id="pOrder" value="${order.join(",")}"></section>
      <section class="form-section" id="inboxSec"><h2>Contacts and stats</h2><div id="inbox"></div></section>`);
    // Background photo: reuse the editor's own controls, shown inside the Design tab
    const pick = $("#bgIn")?.closest(".photo-edit"), lbl = $('label[for="bgDim"]');
    if (pick && lbl) {
      const at = $("#designSec h3");
      at.insertAdjacentHTML("beforebegin", "<h3>Background photo</h3><p>Optional. Shown softly behind your profile.</p>");
      lbl.firstChild.textContent = "Fade photo: ";
      [pick, lbl, $("#bgDim")].forEach(el => at.before(el));
    }
    const bar = document.createElement("div"); bar.className = "ptabs"; bar.setAttribute("role", "tablist");
    bar.innerHTML = TABS.map(([k, n]) => `<button type="button" role="tab" data-tab="${k}">${n}</button>`).join("");
    form.before(bar);
    bar.onclick = e => { const b = e.target.closest("[data-tab]"); if (b) { show(b.dataset.tab); bar.scrollIntoView({ block: "nearest" }); } };
    show(tab);
  }

  form.addEventListener("click", e => {
    const d = e.target.closest("[data-design]"), m = e.target.closest("[data-move]"), del = e.target.closest("[data-delc]");
    if (d) { $$("[data-design]").forEach(b => b.setAttribute("aria-checked", b === d)); $("#pDesign").value = d.dataset.design; changed($("#pDesign")); }
    if (m) {
      const li = m.closest("li"), other = m.dataset.move === "-1" ? li.previousElementSibling : li.nextElementSibling;
      if (!other) return;
      m.dataset.move === "-1" ? other.before(li) : other.after(li);
      $("#pOrder").value = $$(".orderlist li").map(x => x.dataset.k).join(","); changed($("#pOrder"));
    }
    if (e.target.closest("[data-csv]")) csv();
    if (del && confirm("Delete this contact?")) sb.from("connections").delete().eq("id", del.dataset.delc).then(inbox);
  });

  async function inbox() {
    const box = $("#inbox"); if (!box) return;
    if (!window.sb || !remote.signedIn || !remote.profileId) { box.innerHTML = "<p>Sign in and save your profile online to see contacts and stats.</p>"; return; }
    const count = k => sb.from("profile_events").select("id", { count: "exact", head: true }).eq("profile_id", remote.profileId).eq("kind", k);
    const [list, ...stats] = await Promise.all([sb.from("connections").select("id,name,email,mobile,company,message,created_at").eq("profile_id", remote.profileId).order("created_at", { ascending: false }).limit(1000), count("view"), count("save"), count("share")]);
    if (list.error || stats.some(s => s.error)) { box.innerHTML = "<p>Couldn't load. Check your connection, and that pro-features.sql has been run.</p>"; return; }
    rows = list.data || [];
    box.innerHTML = `<div class="stats">${["Views", "Contact saves", "Shares"].map((n, i) => `<div><b>${stats[i].count || 0}</b><span>${n}</span></div>`).join("")}</div>` +
      (rows.length ? `<button type="button" class="btn-sm" data-csv>Export CSV</button><ul class="leads">${rows.map(r => `<li><b>${esc(r.name)}</b><span>${esc([r.company, r.email, r.mobile].filter(Boolean).join(" · "))}</span>${r.message ? `<span>${esc(r.message)}</span>` : ""}<button type="button" class="btn-sm" data-delc="${esc(r.id)}">Delete</button></li>`).join("")}</ul>` : "<p>No contacts yet.</p>");
  }

  function csv() {
    // a leading = + - @ would run as a formula in Excel, so it is quoted
    const cell = v => `"${String(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
    const keys = ["name", "email", "mobile", "company", "message", "created_at"];
    const text = [keys.join(","), ...rows.map(r => keys.map(k => cell(r[k])).join(","))].join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv" })); a.download = "tapnext-contacts.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  new MutationObserver(setup).observe(form, { childList: true });
  setup();
})();
