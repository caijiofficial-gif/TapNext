// Paste your shop link here later (TikTok Shop, Shopee, Facebook page...).
// While it is empty, "Get your card" scrolls to the pricing and payment section.
const SHOP_URL = "";

// The address the card-back QR code opens. Change this one line if your site address changes.
const QR_URL = "https://tapnext-sigma.vercel.app/";

// Profile type selection: opens the editor for that type so people can customize everything
document.querySelectorAll(".select-btn").forEach(button => {
  button.addEventListener("click", () => {
    const t = button.dataset.type === "student" ? "personal" : button.dataset.type;
    sessionStorage.setItem("selectedProfile", t);
    window.location.href = "activate.html?plan=" + encodeURIComponent(t);
  });
});

// Live preview in the hero
const previews = {
  personal:     {init:"A", name:"Alex Rivera", role:"BSIT · 3rd year", tags:["Guitar","Photography","Coffee"], btn:"Save contact", cover:"linear-gradient(135deg,#0E0E10,#F2A9BD)"},
  professional: {init:"M", name:"Maya Santos", role:"Product Designer · Manila", tags:["UX","Branding","Figma"], btn:"Connect on LinkedIn", cover:"linear-gradient(135deg,#0E0E10,#4A4A55)"}
};
const $ = id => document.getElementById(id);
function showPreview(type){
  if(type==="student") type="personal";   // index.html may still say student
  const p = previews[type]; if(!p) return;
  $("pv-avatar").textContent = p.init;
  $("pv-name").textContent = p.name;
  $("pv-role").textContent = p.role;
  $("pv-btn").textContent = p.btn;
  $("pv-cover").style.background = p.cover;
  $("pv-tags").innerHTML = p.tags.map(t => `<span>${t}</span>`).join("");
  document.querySelectorAll(".profile-card").forEach(c => c.classList.toggle("active", (c.dataset.preview === "student" ? "personal" : c.dataset.preview) === type));
}
document.querySelectorAll(".profile-card").forEach(card => {
  ["mouseenter","focusin","click"].forEach(ev => card.addEventListener(ev, () => showPreview(card.dataset.preview)));
});
showPreview("personal");

// Card color picker: changes the card color, floats gently, and auto-cycles until the visitor picks one
(function(){
  const card = document.getElementById("ccCard"); if(!card) return;
  const name = document.getElementById("ccName");
  const sw = [...document.querySelectorAll(".cc-swatch")];
  function pick(b){
    card.style.setProperty("--cbase", b.dataset.base);
    card.style.setProperty("--cf", b.dataset.fg);
    card.style.setProperty("--ca", b.dataset.ac);
    name.textContent = b.dataset.name;
    sw.forEach(x => x.setAttribute("aria-checked", x === b));
  }
  let i = 0, t = null;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stop = () => { clearInterval(t); t = null; };
  sw.forEach(b => b.addEventListener("click", () => { stop(); pick(b); }));
  if(!still) t = setInterval(() => { i = (i + 1) % sw.length; pick(sw[i]); }, 3000);
})();

// Realistic card: tilt toward the cursor with a moving glare, and flip front/back
(function(){
  const tilt = document.getElementById("ccTilt"), card = document.getElementById("ccCard");
  if(!tilt || !card) return;
  const stage = tilt.closest(".cc-stage");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(!still){
    stage.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
      const y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
      tilt.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 12}deg)`;
      card.style.setProperty("--gx", (50 + x * 40) + "%");
      card.style.setProperty("--gy", (50 + y * 40) + "%");
    });
    stage.addEventListener("pointerleave", () => { tilt.style.transform = ""; card.style.setProperty("--gx","30%"); card.style.setProperty("--gy","20%"); });
  }
  const flip = () => card.classList.toggle("flipped");
  card.addEventListener("click", flip);
  document.getElementById("ccFlip").addEventListener("click", flip);
})();

// Copy payment details
document.querySelectorAll(".copy-pay").forEach(b => {
  b.addEventListener("click", () => {
    const done = t => { b.textContent = t; setTimeout(() => b.textContent = "Copy", 1600); };
    if(navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(() => done("Copied!"), () => done("Copy failed"));
    else done("Copy failed");
  });
});

// ===== Intro, scroll reveal and outline animations =====
(function(){
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.getElementById("heroCard");

  function startScrollFx(){
    if(hero) hero.classList.add("float");
    if(still) return;
    // 1) fade + slide in, staggered inside each group
    const R = [".section-heading",".profile-card",".feat-grid li",".steps li",".plan",".pay-wide",".info-box",".perfect-list li",".notes",".hero-copy > *"];
    document.querySelectorAll(R.join(",")).forEach(el => {
      const sibs = [...el.parentElement.children].filter(x => x.matches(R.join(",")));
      el.style.setProperty("--d", (sibs.indexOf(el) * 0.09) + "s");
      el.classList.add("reveal");
    });
    // 2) outlines that draw themselves around cards
    const T = ".profile-card,.feat-grid li,.steps li,.plan,.method,.info-box,.pay-wide,.notes,.perfect-list li,.phone";
    const NS = "http://www.w3.org/2000/svg";
    const ro = "ResizeObserver" in window ? new ResizeObserver(es => es.forEach(e => fit(e.target))) : null;
    function fit(el){
      const svg = el.querySelector(":scope > .trace"); if(!svg) return;
      const w = el.offsetWidth, h = el.offsetHeight, r = svg.firstChild;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      r.setAttribute("x", 1); r.setAttribute("y", 1); r.setAttribute("width", Math.max(0, w - 2)); r.setAttribute("height", Math.max(0, h - 2));
      r.setAttribute("rx", Math.max(0, (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) - 1));
    }
    document.querySelectorAll(T).forEach(el => {
      if(getComputedStyle(el).position === "static") el.style.position = "relative";
      const svg = document.createElementNS(NS, "svg"), r = document.createElementNS(NS, "rect");
      svg.setAttribute("class", "trace" + (el.classList.contains("phone") ? " loop" : ""));
      svg.setAttribute("aria-hidden", "true"); r.setAttribute("pathLength", "1");
      svg.appendChild(r); el.appendChild(svg); fit(el); if(ro) ro.observe(el);
    });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if(!e.isIntersecting) return;
      const el = e.target; io.unobserve(el);
      el.classList.add("in");
      if(el.querySelector(":scope > .trace")){
        setTimeout(() => el.classList.add("traced"), 250);
        setTimeout(() => el.classList.add("traced-done"), 2300);
      }
    }), {threshold: .2});
    document.querySelectorAll(".reveal," + T).forEach(el => io.observe(el));
  }

  function intro(){
    window.scrollTo(0, 0);
    const el = document.createElement("div");
    el.id = "tnIntro"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<div class="intro-bg"><i class="streak s1"></i><i class="streak s2"></i><i class="streak s3"></i><span class="glow"></span></div>
      <div class="intro-stage"><div id="introCard"><img src="${hero.src}" alt=""><span class="shine"></span>
        <svg class="intro-trace" viewBox="0 0 758 498"><rect x="1.5" y="1.5" width="755" height="495" rx="34" pathLength="1"/></svg></div></div>
      <div class="intro-word">Tap<b>Next.</b></div><div class="intro-bar"><i></i></div>
      <button type="button" id="introSkip">Skip</button>`;
    document.body.appendChild(el);
    const card = el.querySelector("#introCard"), base = "translate(-50%,-50%) ";
    const E = "cubic-bezier(.45,.05,.25,1)";
    const run = card.animate([
      {offset:0,   opacity:0, transform:base+"translate3d(0,90px,-260px) rotateX(68deg) scale(.55)", easing:"cubic-bezier(.2,1.3,.4,1)"},
      {offset:.16, opacity:1, transform:base+"translate3d(0,0,0) rotateX(0deg) scale(1)", easing:E},
      {offset:.38, opacity:1, transform:base+"translate3d(-30vw,-7vh,60px) rotateY(-30deg) rotateZ(-4deg) scale(1)", easing:E},
      {offset:.58, opacity:1, transform:base+"translate3d(0,-15vh,140px) rotateY(0deg) rotateZ(0deg) scale(1.08)", easing:E},
      {offset:.80, opacity:1, transform:base+"translate3d(30vw,-7vh,60px) rotateY(30deg) rotateZ(4deg) scale(1)", easing:E},
      {offset:1,   opacity:1, transform:base+"translate3d(0,0,0) rotateY(0deg) scale(1)"}
    ], {duration:4200, fill:"forwards", easing:"linear"});

    let left = false;
    function fly(fast){
      if(left) return; left = true;
      const from = getComputedStyle(card).transform, op = getComputedStyle(card).opacity;
      run.cancel();
      hero.style.opacity = "0";
      const hr = hero.getBoundingClientRect();
      const dx = hr.left + hr.width/2 - innerWidth/2, dy = hr.top + hr.height/2 - innerHeight/2;
      const sc = hero.offsetWidth / card.offsetWidth;
      root.classList.remove("intro-on");          // the site fades in behind the card
      el.classList.add("leaving");
      const a = card.animate([
        {opacity:op, transform:from},
        {opacity:1, transform:base+`translate3d(${dx}px,${dy}px,0) rotate(-9deg) scale(${sc})`}
      ], {duration: fast ? 600 : 1000, easing:"cubic-bezier(.65,0,.2,1)", fill:"forwards"});
      a.onfinish = () => {
        hero.style.opacity = ""; el.remove();
        try{ sessionStorage.setItem("tn_intro", "1"); }catch(e){}
        startScrollFx();
      };
    }
    run.onfinish = () => fly(false);
    el.querySelector("#introSkip").onclick = () => fly(true);
  }

  if(root.classList.contains("intro-on")){
    if(still || !hero || !hero.complete){ root.classList.remove("intro-on"); startScrollFx(); }
    else intro();
  } else startScrollFx();
})();

// Get your card button + info dialogs
(function(){
  const g = document.getElementById("getCard");
  if(g && SHOP_URL){ g.href = SHOP_URL; g.target = "_blank"; g.rel = "noopener"; }
  document.querySelectorAll("[data-modal]").forEach(b => b.addEventListener("click", () => {
    const d = document.getElementById("modal-" + b.dataset.modal);
    if(d && d.showModal) d.showModal(); else if(d) d.setAttribute("open", "");
  }));
  document.querySelectorAll("dialog.tn-modal").forEach(d => {
    d.addEventListener("click", e => { if(e.target === d || e.target.closest("[data-close]")) d.close(); });
  });
})();

// QR code on the back of the card preview (for phones without NFC)
(function(){
  const box = document.getElementById("ccQr");
  if(!box || typeof qrcode !== "function") return;
  try{
    const q = qrcode(0, "M"); q.addData(QR_URL); q.make();
    box.innerHTML = q.createSvgTag({cellSize: 4, margin: 0, scalable: true});
  }catch(e){}
})();
