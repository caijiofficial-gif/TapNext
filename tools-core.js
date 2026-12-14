// TapNext work tools (Student, Gamer, Athlete). Private: saved in this browser only.
// TNTools.mount(element, "student" | "gamer" | "athlete")
(() => {
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = d => d.toLocaleDateString("en-CA"), today = () => fmt(new Date());
  let S = { tasks: {}, hist: {}, logs: {}, pomo: {} };
  try { S = { ...S, ...JSON.parse(localStorage.tn_tools || "{}") }; } catch (e) {}
  const save = () => { try { localStorage.tn_tools = JSON.stringify(S); } catch (e) {} window.TNTools && TNTools.onChange && TNTools.onChange(); };
  const CAT = {
    student: { hold: "e.g. Read chapter 3 notes", sug: ["Read lesson notes", "Finish assignment", "Review flashcards", "Prepare for quiz"] },
    gamer:   { hold: "e.g. Ranked match with the squad", sug: ["Play ranked matches", "Practice aim and mechanics", "Review a gameplay clip", "Join a team scrim"] },
    athlete: { hold: "e.g. Interval run, 5 km", sug: ["Warm up and stretch", "Main workout", "Drink 2 liters of water", "Cool down and rest"] }
  };
  // done tasks clear the next day; unfinished ones carry over
  const list = c => (S.tasks[c] = (S.tasks[c] || []).filter(t => !t.done || t.on === today()));
  const logs = k => (S.logs[k] = (S.logs[k] || []).filter(x => x.d === today()));
  const streak = c => { const h = S.hist[c] || {}; let n = 0, d = new Date(); if (!h[fmt(d)]) d.setDate(d.getDate() - 1); while (h[fmt(d)] > 0) { n++; d.setDate(d.getDate() - 1); } return n; };
  const P = { mode: 25, left: 1500, run: false, end: 0 }, G = { run: false, start: 0 };
  const mmss = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  const hms = s => Math.floor(s / 3600) + ":" + mmss(s % 3600);
  let redraw = null;
  setInterval(() => {
    if (P.run) { P.left = Math.max(0, Math.round((P.end - Date.now()) / 1000)); if (!P.left) { P.run = false; if (P.mode === 25) { S.pomo[today()] = (S.pomo[today()] || 0) + 1; save(); } redraw && redraw(); } }
    document.querySelectorAll(".tn-clock").forEach(c => c.textContent = c.dataset.k === "p" ? mmss(P.left) : hms(G.run ? Math.floor((Date.now() - G.start) / 1000) : 0));
  }, 500);

  function mount(root, c) {
    if (!root || !CAT[c]) return;
    root.classList.add("tn-tools");
    const r = n => root.querySelector(`[data-r="${n}"]`);
    root.innerHTML = `<section class="tn-sec"><h3>Today's tasks</h3><p data-r="count"></p><div class="tn-meter" aria-hidden="true"><i data-r="bar"></i></div>
      <ul class="tn-list" data-r="list"></ul>
      <form class="tn-add" data-r="form"><input class="tn-in" data-r="in" maxlength="80" autocomplete="off" aria-label="New task" placeholder="${esc(CAT[c].hold)}"><button type="submit" class="tn-ghost">Add task</button></form>
      <div class="tn-sug" data-r="sug"></div></section><div data-r="tool" style="display:grid;gap:12px"></div>`;

    function drawTasks() {
      const L = list(c), done = L.filter(t => t.done).length, s = streak(c);
      (S.hist[c] = S.hist[c] || {})[today()] = done;
      r("count").textContent = L.length ? `${done} of ${L.length} done` + (s ? ` · ${s} day${s > 1 ? "s" : ""} in a row` : "") : "Nothing planned yet. Add your first task for today.";
      r("bar").style.width = (L.length ? done / L.length * 100 : 0) + "%";
      r("list").innerHTML = L.map((t, i) => `<li class="${t.done ? "done" : ""}"><label><input type="checkbox" data-i="${i}" ${t.done ? "checked" : ""}><span>${esc(t.t)}</span></label><button type="button" class="tn-x" data-del="${i}" aria-label="Delete task">×</button></li>`).join("");
      r("sug").innerHTML = CAT[c].sug.filter(x => !L.some(t => t.t === x)).map(x => `<button type="button" class="tn-chip" data-sug="${esc(x)}">${esc(x)}</button>`).join("");
      save();
    }
    const logList = (k, fn) => { const L = logs(k); return L.length ? `<ul class="tn-list">${L.map((x, i) => `<li><span>${fn(x)}</span><button type="button" class="tn-x" data-log="${k}:${i}" aria-label="Delete entry">×</button></li>`).join("")}</ul>` : `<p>No entries yet today.</p>`; };
    function drawTool() {
      if (!root.isConnected) return;
      let h = "";
      if (c === "student") h = `<section class="tn-sec"><h3>AI Reviewer</h3><p>Upload a lesson and turn it into study material.</p>
          <ul class="tn-outs"><li>Reviewer</li><li>Short summary</li><li>Practice quiz</li><li>Flashcards</li></ul>
          <a class="tn-btn" href="study.html">Open AI Reviewer</a><p>Accepts PDF, PPTX and TXT files up to 15 MB. Needs an active Personal plan.</p></section>
        <section class="tn-sec"><h3>Focus timer</h3>
          <div class="tn-seg" role="group" aria-label="Timer length">${[[25, "Study 25"], [5, "Break 5"], [15, "Long break 15"]].map(([m, n]) => `<button type="button" aria-selected="${P.mode === m}" data-mode="${m}">${n}</button>`).join("")}</div>
          <div class="tn-clock" data-k="p" role="timer">${mmss(P.left)}</div>
          <div class="tn-row"><button type="button" class="tn-btn" data-a="pstart">${P.run ? "Pause" : "Start"}</button><button type="button" class="tn-ghost" data-a="preset">Reset</button></div>
          <p class="tn-stat"><b>${S.pomo[today()] || 0}</b>focus sessions today</p></section>`;
      if (c === "gamer") h = `<section class="tn-sec"><h3>Play session</h3><p>Time your session, then save it to today's log.</p>
          <div class="tn-two" style="grid-template-columns:1fr"><input class="tn-in" data-r="gname" maxlength="40" placeholder="Game, e.g. Valorant" aria-label="Game"></div>
          <div class="tn-clock" data-k="g" role="timer">${hms(G.run ? Math.floor((Date.now() - G.start) / 1000) : 0)}</div>
          <div class="tn-row"><button type="button" class="tn-btn" data-a="gtoggle">${G.run ? "Stop and save" : "Start session"}</button></div>
          <p class="tn-stat"><b>${logs("gamer").reduce((a, x) => a + x.m, 0)}</b>minutes played today</p>${logList("gamer", x => `${esc(x.t)}<small>${x.m} min</small>`)}</section>`;
      if (c === "athlete") h = `<section class="tn-sec"><h3>Workout log</h3><p>Record what you did today.</p>
          <form data-r="wform"><div class="tn-two"><input class="tn-in" data-r="wex" maxlength="50" placeholder="Exercise, e.g. Squats" aria-label="Exercise"><input class="tn-in" data-r="wdet" maxlength="50" placeholder="e.g. 4 sets x 8 reps" aria-label="Details"></div><button type="submit" class="tn-ghost">Add to log</button></form>
          ${logList("athlete", x => `${esc(x.t)}<small>${esc(x.n)}</small>`)}</section>`;
      r("tool").innerHTML = h;
    }
    redraw = drawTool;
    root.onsubmit = e => {
      e.preventDefault();
      if (e.target.dataset.r === "form") { const v = r("in").value.trim(); if (!v) return; list(c).push({ t: v, done: false }); r("in").value = ""; drawTasks(); }
      if (e.target.dataset.r === "wform") { const t = r("wex").value.trim(); if (!t) return; logs("athlete").push({ d: today(), t, n: r("wdet").value.trim() || "No details" }); save(); drawTool(); }
    };
    root.onchange = e => { const i = e.target.dataset.i; if (i == null) return; const t = list(c)[i]; t.done = e.target.checked; t.on = t.done ? today() : null; drawTasks(); };
    root.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.del != null) { list(c).splice(+b.dataset.del, 1); return drawTasks(); }
      if (b.dataset.sug) { list(c).push({ t: b.dataset.sug, done: false }); return drawTasks(); }
      if (b.dataset.mode) { P.mode = +b.dataset.mode; P.left = P.mode * 60; P.run = false; }
      else if (b.dataset.a === "pstart") { P.run = !P.run; if (P.run) P.end = Date.now() + P.left * 1000; }
      else if (b.dataset.a === "preset") { P.left = P.mode * 60; P.run = false; }
      else if (b.dataset.a === "gtoggle") {
        if (!G.run) { G.run = true; G.start = Date.now(); }
        else { G.run = false; logs("gamer").push({ d: today(), t: (r("gname").value || "").trim() || "Play session", m: Math.max(1, Math.round((Date.now() - G.start) / 60000)) }); save(); }
      } else if (b.dataset.log) { const [k, i] = b.dataset.log.split(":"); logs(k).splice(+i, 1); save(); }
      else return;
      drawTool();
    };
    drawTasks(); drawTool();
  }
  // What gets shared when the owner turns on "Show on my public profile"
  function snapshot(c) {
    return { day: today(), tasks: list(c).slice(0, 12).map(t => ({ t: String(t.t).slice(0, 80), done: !!t.done })), streak: streak(c), focus: S.pomo[today()] || 0,
      logs: c === "gamer" ? logs("gamer").slice(0, 10).map(x => ({ t: String(x.t).slice(0, 40), m: +x.m || 0 })) : c === "athlete" ? logs("athlete").slice(0, 10).map(x => ({ t: String(x.t).slice(0, 50), n: String(x.n).slice(0, 50) })) : [] };
  }
  // Read-only card for visitors
  function view(root, c, s) {
    root.classList.add("tn-tools");
    const T = Array.isArray(s.tasks) ? s.tasks.slice(0, 12) : [], L = Array.isArray(s.logs) ? s.logs.slice(0, 10) : [], done = T.filter(t => t.done).length;
    const fresh = s.day === today(), when = fresh ? "Updated today" : "Last updated " + (/^\d{4}-\d\d-\d\d$/.test(s.day || "") ? new Date(s.day + "T00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "a while ago");
    const stat = c === "student" ? `${+s.focus || 0} focus session${s.focus == 1 ? "" : "s"} today` : c === "gamer" ? `${L.reduce((a, x) => a + (+x.m || 0), 0)} minutes played today` : "";
    root.innerHTML = `<section class="tn-sec"><h3>${c === "student" ? "Study plan" : c === "gamer" ? "Game plan" : "Training plan"}</h3>
      <p>${T.length ? `${done} of ${T.length} done` + (+s.streak ? ` · ${+s.streak} day${s.streak > 1 ? "s" : ""} in a row` : "") : "No tasks shared yet."}${stat ? " · " + stat : ""}</p>
      ${T.length ? `<div class="tn-meter" aria-hidden="true"><i style="width:${done / T.length * 100}%"></i></div><ul class="tn-list">${T.map(t => `<li class="${t.done ? "done" : ""}"><span>${t.done ? "✓ " : "○ "}${esc(t.t)}</span></li>`).join("")}</ul>` : ""}
      ${L.length ? `<ul class="tn-list">${L.map(x => `<li><span>${esc(x.t)}<small>${c === "gamer" ? (+x.m || 0) + " min" : esc(x.n)}</small></span></li>`).join("")}</ul>` : ""}
      <p>${when}</p></section>`;
  }
  window.TNTools = { mount, view, snapshot, cats: Object.keys(CAT) };
})();
