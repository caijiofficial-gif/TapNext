// Student / Gamer / Athlete tabs at the top of the personal editor. They press the editor's own category buttons.
(() => {
  const form = document.getElementById("form");
  if (!form || typeof type === "undefined" || type !== "personal") return;
  const icon = { student: "cap", gamer: "game", athlete: "run" };
  const path = { cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5", game: "M6 9h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5 2l-2-2H9l-2 2a3 3 0 0 1-5-2v-2a4 4 0 0 1 4-4zM7 11v4M5 13h4", run: "M14 5a1.5 1.5 0 1 0 0-.1M7 21l4-6-2-3 3-4 3 3 4 1M11 15l4 2v4M12 8l-4 1-2 3" };
  const bar = document.createElement("nav");
  bar.className = "pr-tabs"; bar.setAttribute("aria-label", "Profile category"); bar.hidden = true;
  bar.innerHTML = Object.keys(icon).map(c => `<button type="button" data-c="${c}"><svg viewBox="0 0 24 24"><path d="${path[icon[c]]}"/></svg>${c[0].toUpperCase() + c.slice(1)}</button>`).join("");
  form.before(bar);
  function sync() {
    const picks = [...form.querySelectorAll("[data-cat-pick]")];
    bar.hidden = !picks.length;
    const on = picks.find(b => b.getAttribute("aria-checked") === "true");
    if (!on) return;
    picks[0].closest(".form-section").classList.add("pr-hide");
    document.body.dataset.cat = on.dataset.catPick;
    bar.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.c === on.dataset.catPick));
  }
  bar.onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    form.querySelector(`[data-cat-pick="${b.dataset.c}"]`)?.click();
    sync();
  };
  new MutationObserver(sync).observe(form, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-checked"] });
  sync();
})();

// One group at a time, and each section opens only when tapped, so the page isn't one long stack of look-alike boxes.
(() => {
  const form = document.getElementById("form");
  if (!form || typeof type === "undefined" || type !== "personal") return;
  const GROUPS = ["Main", "About me", "Media", "Style & publish"];
  const groupOf = t => /^(Colors|Course community|Publish)$/.test(t) ? 3
    : /^(Gallery|Music|Voice or song|Videos|Gaming highlights)$/.test(t) ? 2
    : /^(Intro slides|Links|About me|Hobbies and interests|Payment accounts|QR codes|Emergency info|Featured highlights)$/.test(t) ? 1 : 0;
  let now = 0;
  const nav = document.createElement("nav");
  nav.className = "pr-groups"; nav.setAttribute("aria-label", "Editor group"); nav.hidden = true;
  nav.innerHTML = GROUPS.map((g, i) => `<button type="button" data-g="${i}" aria-pressed="${i === 0}">${g}</button>`).join("");
  form.before(nav);
  let label = () => {};
  function sort() {
    const secs = [...form.querySelectorAll(":scope > .form-section")];
    nav.hidden = !secs.length;
    secs.forEach(s => {
      const h = s.querySelector("h2"), title = h.textContent.trim(), g = groupOf(title);
      s.classList.toggle("pr-off", g !== now);
      if (h.classList.contains("pr-h")) return;
      const known = s.dataset.fold;   // the tools box redraws its heading, so keep how the person left it
      s.dataset.fold = "1";
      h.tabIndex = 0; h.setAttribute("role", "button"); h.classList.add("pr-h");
      const open = known ? !s.classList.contains("pr-shut") : title === "Photo" || title === "Basics";
      s.classList.toggle("pr-shut", !open); h.setAttribute("aria-expanded", open);
    });
    label();
  }
  const all = document.createElement("button");
  all.type = "button"; all.className = "pr-all";
  form.before(all);
  const inView = () => [...form.querySelectorAll(":scope > .form-section:not(.pr-off):not(.pr-hide):not([hidden])")];
  label = () => { const s = inView(); all.hidden = !s.length; all.textContent = s.some(x => x.classList.contains("pr-shut")) ? "Expand all" : "Close all"; };
  function set(sec, open) {
    sec.classList.toggle("pr-shut", !open);
    sec.querySelector("h2").setAttribute("aria-expanded", open);
    if (open && sec.id === "colorsSec") setColorsOpen(true);
  }
  all.onclick = () => { const open = all.textContent === "Expand all"; inView().forEach(s => set(s, open)); label(); };
  const toggle = h => { const s = h.closest(".form-section"); set(s, s.classList.contains("pr-shut")); label(); };
  form.addEventListener("click", e => { const h = e.target.closest(".pr-h"); if (h) toggle(h); });
  form.addEventListener("keydown", e => { if (e.target.matches(".pr-h") && /^(Enter| )$/.test(e.key)) { e.preventDefault(); toggle(e.target); } });
  nav.onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    now = +b.dataset.g;
    nav.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    sort();
  };
  new MutationObserver(sort).observe(form, { childList: true, subtree: true });
  form.addEventListener("click", e => { if (e.target.closest("[data-cat-pick]")) setTimeout(label, 0); });
  sort();
})();

// "Clear" is a real button at the top. On a personal profile it empties only the category you are on.
(() => {
  const btn = document.getElementById("clear"), form = document.getElementById("form");
  if (!btn || !form || typeof type === "undefined") return;
  btn.className = "pr-clear";
  const row = document.createElement("div"); row.className = "pr-clears";
  document.querySelector(".editor-heading").after(row); row.append(btn);
  if (type !== "personal") return;   // professional has one profile, so it keeps clearing all of it
  const label = () => {
    const n = (CATS.find(c => c[0] === document.body.dataset.cat) || [])[1];
    btn.hidden = !n; btn.textContent = `Clear ${n} profile`;
  };
  new MutationObserver(label).observe(document.body, { attributes: true, attributeFilter: ["data-cat"] });
  label();
  // Second button: every category and all shared info. Your link name and public setting stay.
  const all = document.createElement("button");
  all.type = "button"; all.className = "pr-clear pr-wipe"; all.textContent = "Clear everything";
  btn.after(all);
  all.onclick = async () => {
    if (!document.getElementById("name")) return;
    if (!confirm("Clear EVERYTHING?\n\nName, photo, links, gallery, music, colors and all three categories will be removed. This cannot be undone.")) return;
    clearTimeout(timer);
    status("Clearing…");
    const paths = [...form.querySelectorAll(".audrow")].map(r => (r.dataset.url || "").split("/audio/")[1]).filter(p => p && p.startsWith(remote.userId + "/"));
    saved = { category }; L = {}; photo = ""; bg = ""; bgDim = 45; theme = ""; accent = "";
    try { localStorage.removeItem("nfc_profile_student"); } catch {}   // an old draft could bring info back
    build(); markPick(); markCat(); applyBg(); showLink();
    form.click();   // refresh the progress ring
    if (!(await save())) return;
    if (paths.length) sb.storage.from("audio").remove(paths).catch(() => {});
    status("Everything cleared");
  };

  btn.onclick = async () => {
    const c = category, n = CATS.find(x => x[0] === c)[1];
    if (!document.getElementById("name")) return;
    if (!confirm(`Clear your ${n} profile?\n\nOnly the ${n} details are removed. Name, photo, links, gallery, music and other shared info stay. Use Clear everything to remove those too.`)) return;
    form.querySelectorAll(`[data-sec][data-cat="${c}"]`).forEach(sec => {
      sec.querySelectorAll(".erow").forEach((r, i) => { if (i) r.remove(); });
      sec.querySelectorAll("input:not([type=checkbox]):not([type=file]), textarea").forEach(i => { i.value = ""; });
    });
    if (c === "student" && document.getElementById("course")) document.getElementById("course").value = "";
    saved.tools = { ...(saved.tools || {}), [c]: { show: false } };   // stop sharing this category's daily tools
    const share = document.querySelector(`#toolsBox[data-c="${c}"] .tn-share input`);
    if (share) share.checked = false;
    clearTimeout(timer);
    status("Clearing…");
    if (await save()) status(`${n} profile cleared`);
  };
})();
