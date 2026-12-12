const bg=document.getElementById("bg"),lk=document.getElementById("lk");
bg.onclick=()=>{const o=lk.classList.toggle("open");bg.setAttribute("aria-expanded",o)};
lk.onclick=e=>{if(e.target.closest("a")){lk.classList.remove("open");bg.setAttribute("aria-expanded","false")}};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll(".rv").forEach(el=>io.observe(el));
