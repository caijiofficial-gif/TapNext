const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const bg=$("#bg"),lk=$("#lk");
bg.onclick=()=>{const o=lk.classList.toggle("open");bg.setAttribute("aria-expanded",o)};
lk.onclick=e=>{if(e.target.closest("a")){lk.classList.remove("open");bg.setAttribute("aria-expanded","false")}};
const mq=$(".mq");mq.innerHTML+=mq.innerHTML;
const pr=(g,fn)=>$$(g+" button").forEach(b=>b.onclick=()=>{$$(g+" button").forEach(x=>x.setAttribute("aria-pressed",x===b));fn(b)});
pr(".th",b=>$("#pp").dataset.th=b.dataset.t);
$("#cp").onclick=e=>{const b=e.target;b.textContent="Copied";setTimeout(()=>b.textContent="Copy",1500)};
const fl=$("#fl"),sb=$$(".sws button");
const side=on=>{fl.classList.toggle("on",on);sb.forEach(x=>x.setAttribute("aria-pressed",(x.dataset.s==="b")===on))};
fl.onclick=()=>side(!fl.classList.contains("on"));
fl.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fl.click()}};
sb.forEach(b=>b.onclick=()=>side(b.dataset.s==="b"));
const P={a:19,b:29},M=[1,3,12],T=[[19,45,169],[29,75,265]];
const peso=n=>"₱"+n.toLocaleString("en-PH");
pr(".seg",b=>{const i=+b.dataset.i,m=M[i];[["a",0],["b",1]].forEach(([k,j])=>{const p=T[j][i],base=[19,29][j];$("#p"+k).textContent=peso(p);$("#n"+k).textContent=m>1?`${peso(Math.round(p/m*10)/10)} a month · save ${peso(base*m-p)}`:"Pay as you go"})});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15});
$$(".rv").forEach(el=>io.observe(el));

// Signed in with a linked card (or any plan): the main buttons switch from "Activate your card" to "Subscribe now"
(async()=>{
  if(!window.sb) return;
  try{
    const {data:{session}}=await sb.auth.getSession();
    if(!session) return;
    const [c,s]=await Promise.all([sb.from("cards").select("public_id").limit(1),sb.from("subscriptions").select("plan").limit(1)]);
    if((c.data&&c.data.length)||(s.data&&s.data.length)) $$("[data-cta]").forEach(a=>{a.textContent="Subscribe now";a.href="subscribe.html"});
  }catch(e){}
})();
