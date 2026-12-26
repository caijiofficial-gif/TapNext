// TapNext Studio: live phone preview beside the Professional editor. Load after pro-editor.js.
(() => {
  if (typeof type === "undefined" || type !== "professional") return;
  const status = document.getElementById("status");
  document.body.insertAdjacentHTML("beforeend", `
    <aside class="studio" aria-label="Live preview">
      <div class="studio-head"><b>Live preview</b><button type="button" class="studio-close">Close</button></div>
      <div class="studio-phone"><iframe title="Your profile preview"></iframe></div>
      <p class="studio-note">Updates each time your changes save.</p>
    </aside>
    <button type="button" class="studio-open">Preview</button>`);
  const box = document.querySelector(".studio"), frame = box.querySelector("iframe");
  const wide = matchMedia("(min-width:1100px)");
  const visible = () => wide.matches || box.classList.contains("open");
  let y = 0, timer;
  function refresh() {
    if (!visible()) return;
    try { y = frame.contentWindow.scrollY || y; } catch (e) {}
    frame.src = "profile.html?type=professional&preview=" + Date.now();
  }
  frame.onload = () => { try { frame.contentWindow.scrollTo({ top: y, behavior: "instant" }); } catch (e) {} };
  new MutationObserver(() => {
    if (!/saved/i.test(status.textContent)) return;
    clearTimeout(timer); timer = setTimeout(refresh, 500);
  }).observe(status, { childList: true, characterData: true, subtree: true });
  const toggle = open => { box.classList.toggle("open", open); if (open) refresh(); };
  document.querySelector(".studio-open").onclick = () => toggle(true);
  box.querySelector(".studio-close").onclick = () => toggle(false);
  wide.addEventListener("change", refresh);
  refresh();
})();
