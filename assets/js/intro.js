(function(){var o=document.getElementById("ov"),r=document.documentElement,t;if(!o)return;
function done(){clearTimeout(t);try{sessionStorage.tn_intro="1"}catch(e){}o.classList.add("bye");setTimeout(function(){r.classList.remove("intro-on");o.remove()},800)}
if(!r.classList.contains("intro-on")){o.remove();return}
document.getElementById("osk").onclick=done;t=setTimeout(done,10600);
document.addEventListener("keydown",function(e){if(e.key==="Escape")done()})})();
