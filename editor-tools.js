// TapNext: shows each category's work tools inside the editor, right under the Categories picker.
// Only reads the form, so saving is untouched. Load AFTER editor-plus.js. Delete the script tag to remove.
(() => {
  const $ = (s, r = document) => r.querySelector(s), form = $("#form");
  if (!form) return;
  const TOOLS = {
    student: { h: "Student work tools", p: "Turn your lessons into study material and plan your day.",
      l: [["Open AI Reviewer", "study.html", 1], ["Tasks and focus timer", "tools.html#student"]] },
    gamer: { h: "Gamer work tools", p: "Plan your gaming day and log how long you play.",
      l: [["Open play session and tasks", "tools.html#gamer", 1]] },
    athlete: { h: "Athlete work tools", p: "Plan your training day and log your workouts.",
      l: [["Open workout log and tasks", "tools.html#athlete", 1]] }
  };
  function draw() {
    const pick = $("[data-cat-pick][aria-checked=true]"); if (!pick) return;
    const t = TOOLS[pick.dataset.catPick]; if (!t) return;
    let box = $("#toolsBox");
    if (!box) {
      box = document.createElement("section"); box.className = "form-section"; box.id = "toolsBox";
      pick.closest(".form-section").after(box);
    }
    box.innerHTML = `<h2>${t.h}</h2><p>${t.p} Only you can see these.</p><div class="btnrow" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">${t.l.map(([n, u, main]) => `<a class="${main ? "primary-btn" : "ghost-btn"}" href="${u}" style="width:auto;flex:1;min-width:180px">${n}</a>`).join("")}</div>`;
  }
  new MutationObserver(draw).observe(form, { childList: true });
  form.addEventListener("click", () => setTimeout(draw, 0));
  draw();
})();
