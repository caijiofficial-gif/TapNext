// TapNext: the work tools run right inside the editor, under the Categories picker.
// Private to this device. Load AFTER editor-plus.js. Delete the script tag to remove.
(() => {
  const $ = (s, r = document) => r.querySelector(s), form = $("#form");
  if (!form) return;
  const TOOLS = {
    student: { h: "Student work tools", p: "Turn your lessons into study material and plan your day." },
    gamer:   { h: "Gamer work tools", p: "Plan your gaming day and log how long you play." },
    athlete: { h: "Athlete work tools", p: "Plan your training day and log your workouts." }
  };
  let loading = false;
  function load(cb) {
    if (window.TNTools) return cb();
    if (loading) return; loading = true;
    if (!$('link[href*="tools-core"]')) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "tools-core.css"; document.head.appendChild(l); }
    const sc = document.createElement("script"); sc.src = "tools-core.js"; sc.onload = () => { loading = false; cb(); }; document.head.appendChild(sc);
  }
  // Sharing is ON unless the owner switched it off. `saved` is the editor's own profile data, so it autosaves with everything else.
  const isOn = c => { const t = typeof saved === "object" && saved && saved.tools && saved.tools[c]; return t ? !!t.show : true; };
  let touched = false, timer = 0, curCat = "";
  function sync(box) {
    const c = box.dataset.c, tg = $(".tn-share input", box);
    if (!c || !tg || !window.TNTools || typeof saved !== "object") return;
    saved.tools = saved.tools || {};
    saved.tools[c] = tg.checked ? { show: true, ...TNTools.snapshot(c) } : { ...(saved.tools[c] || {}), show: false };
    box.dispatchEvent(new Event("input", { bubbles: true }));   // the editor's normal autosave picks it up
  }
  function draw() {
    const pick = $("[data-cat-pick][aria-checked=true]"); if (!pick) return;
    const c = pick.dataset.catPick, t = TOOLS[c]; if (!t) return;
    let box = $("#toolsBox");
    if (!box) {
      box = document.createElement("section"); box.className = "form-section"; box.id = "toolsBox"; pick.closest(".form-section").after(box);
      ["pointerdown", "keydown", "input"].forEach(ev => box.addEventListener(ev, () => { touched = true; }, true));   // never write to the profile before the person actually uses a tool
    }
    if (box.dataset.c === c) return;            // already showing this category: never rebuild while someone is typing
    box.dataset.c = c; curCat = c;
    box.innerHTML = `<h2>${t.h}</h2><p>${t.p} Changes save automatically. Tap <b>Save to my profile</b> to publish them right away.</p><div class="tn-host"></div>
      <button type="button" class="primary-btn" data-savetools style="margin-top:14px">Save to my profile</button>
      <label class="tn-share" style="margin-top:14px"><input type="checkbox" ${isOn(c) ? "checked" : ""}><span>Show on my profile<small>Visitors see today's tasks and your progress. Never your uploads or the AI Reviewer.</small></span></label>
      <a class="ghost-btn" href="tools.html#${c}" style="margin-top:14px">Open full page</a>`;
    $(".tn-share input", box).onchange = () => { touched = true; sync(box); };
    const sv = $("[data-savetools]", box);
    sv.onclick = () => {   // explicit save: turns sharing on and puts tasks, progress and the timer on the public profile
      touched = true; $(".tn-share input", box).checked = true; sync(box);
      sv.textContent = "Saved to your profile"; sv.disabled = true; setTimeout(() => { sv.textContent = "Save to my profile"; sv.disabled = false; }, 1800);
    };
    load(() => {
      const h = $(".tn-host", box); if (!h || box.dataset.c !== c) return;
      if (!h.firstChild) TNTools.mount(h, c);
      TNTools.onChange = () => { if (!touched) return; clearTimeout(timer); timer = setTimeout(() => { const b = $("#toolsBox"); if (b) sync(b); }, 500); };
    });
  }
  new MutationObserver(draw).observe(form, { childList: true });
  form.addEventListener("click", () => setTimeout(draw, 0));
  draw();
})();
