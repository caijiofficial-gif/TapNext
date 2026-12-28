// After going live: write the card's permanent link to the NFC card and show the matching QR code.
// Resolves when the owner closes the box. NFC writing works only in Chrome on Android.
window.tnWriteCard = ids => new Promise(done => {
  const make = (tag, props = {}, css = "") => { const n = Object.assign(document.createElement(tag), props); n.style.cssText = css; return n; };
  const btnCss = "min-height:46px;padding:0 20px;border-radius:12px;border:1px solid #111;font:700 15px system-ui,sans-serif;cursor:pointer;";
  const back = make("div", {}, "position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.75);display:grid;place-items:center;padding:16px;overflow:auto");
  const box = make("div", {}, "width:min(360px,100%);background:#fff;color:#111;border-radius:20px;padding:22px;display:grid;gap:12px;justify-items:center;text-align:center;font:15px/1.5 system-ui,sans-serif");
  const pick = make("select", {}, "width:100%;min-height:40px");
  ids.forEach(id => pick.append(make("option", { value: id, textContent: "Card " + id })));
  pick.hidden = ids.length < 2;
  const link = () => new URL("tap.html?c=" + encodeURIComponent(pick.value), location.href).href;
  const msg = make("p", { role: "status" }, "margin:0");
  const write = make("button", { type: "button", textContent: "Write my card" }, btnCss + "background:#111;color:#fff;width:100%");
  const close = make("button", { type: "button", textContent: "Done" }, btnCss + "background:#fff;color:#111;width:100%");
  const qr = make("div", {}, "display:grid;gap:8px;justify-items:center");
  const drawQR = () => {
    qr.replaceChildren();
    if (!window.qrcode) return;
    const q = qrcode(0, "M"); q.addData(link()); q.make();
    const src = q.createDataURL(8, 16);
    qr.append(make("img", { src, alt: "QR code of your card link" }, "width:170px;height:170px"), make("a", { href: src, download: "tapnext-card-qr.gif", textContent: "Download QR" }, "color:#111"));
  };
  let stop;
  pick.onchange = () => { stop?.abort(); write.disabled = !("NDEFReader" in window); msg.textContent = ""; drawQR(); };
  if (!("NDEFReader" in window)) {
    write.disabled = true; write.hidden = true;
    msg.textContent = "This phone or browser can't write NFC cards. Use Chrome on an Android phone. A card that already has its TapNext link needs no writing.";
  }
  write.onclick = async () => {
    stop?.abort(); stop = new AbortController();
    write.disabled = true; msg.textContent = "Hold your card against the back of your phone…";
    try {
      await new NDEFReader().write({ records: [{ recordType: "url", data: link() }] }, { signal: stop.signal });
      msg.textContent = "Card written. Tap it to test.";
    } catch (e) {
      if (e.name === "AbortError") return;
      msg.textContent = e.name === "NotAllowedError" ? "NFC permission was blocked. Allow it and try again." : "Couldn't write. Turn NFC on, hold the card still and try again.";
    }
    write.disabled = false;
  };
  close.onclick = () => { stop?.abort(); back.remove(); done(); };
  box.append(make("strong", { textContent: "Your profile is live" }, "font-size:20px"), pick, write, msg, qr, close);
  back.append(box); document.body.append(back); drawQR();
});
