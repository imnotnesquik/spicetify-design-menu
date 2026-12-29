// Design menu per Spicetify: sfondo personale, pioggia, neve, stelle cadenti, stile e layout.
(async function designMenu() {
  while (!(window.Spicetify && Spicetify.Topbar && document.querySelector(".Root__top-container"))) {
    await new Promise((r) => setTimeout(r, 300));
  }

  const KEY = "design-menu";
  const DEF = { dim: 35, blur: 0, on: true, look: "Shooting stars", bg: 2, own: false, rain: "Steady rain", rainOn: false, intensity: 45, snow: false, stars: true,
    accent: "#1ed760", font: 0, fontAll: false, surface: "Clear", corners: 14, cover: "Square", tab: "Looks" };
  let S = { ...DEF };
  try { S = { ...DEF, ...JSON.parse(localStorage.getItem(KEY + "-v2") || "{}") }; } catch (e) {}

  const BGS = [
    ["City night", "linear-gradient(#141334 35%,#5a2a72 60%,#c2397a 66%,#0b1230 72%,#070a18)"],
    ["Deep blue", "linear-gradient(#0b2a55,#104a8a 50%,#071a33)"],
    ["Purple sky", "linear-gradient(#1200c9,#6a00c8 55%,#35005c)"],
    ["Aurora", "linear-gradient(160deg,#050c1f 20%,#1f9e78 48%,#14204a 72%,#070a18)"],
    ["Sunset", "linear-gradient(#2b2158,#b0487f 52%,#f29a5c 68%,#1b1430 70%)"],
    ["Forest", "linear-gradient(#6f8f90,#27483f 50%,#08140f)"],
    ["Storm sky", "linear-gradient(#24464a,#10161f 70%)"],
    ["Galaxy", "linear-gradient(135deg,#141032,#6b4a9a 50%,#171433)"],
  ];
  const FONTS = [["Default", ""], ["Technical", "Bahnschrift"], ["Poster", "Impact"], ["Elegant", "Georgia"], ["Handwriting", "'Segoe Print'"], ["Retro", "Consolas"]];
  const PAIRS = ["#1ed760", "#f4e27a", "#ff5c8a", "#7dffcf", "#ffb25c", "#8fd0ff", "#c9a6ff", "#ff2bd6"];
  const RAIN = { Drizzle: [120, 7, 9, 0.6], "Steady rain": [260, 13, 17, 1], Storm: [480, 21, 27, 2.6], "Neon rain": [260, 13, 22, 1] };
  const LOOKS = [["Shooting stars", 2, "", false, true], ["Deep blue", 1, "", false, false], ["Neon rain", 0, "Neon rain", false, false],
    ["Thunderstorm", 6, "Storm", false, false], ["Winter night", 1, "", true, false], ["Milky Way", 4, "", false, true],
    ["Northern lights", 3, "", false, true], ["Galaxy", 7, "", false, true]]
    .map(([name, bg, rain, snow, stars]) => [name, { look: name, bg, own: false, rainOn: !!rain, rain: rain || "Steady rain", snow, stars }]);

  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter(Boolean));
    return n;
  };

  // ---------- immagine o video scelto dal computer (salvato in IndexedDB) ----------
  const db = await new Promise((res) => {
    const q = indexedDB.open(KEY, 1);
    q.onupgradeneeded = () => q.result.createObjectStore("files");
    q.onsuccess = () => res(q.result);
    q.onerror = () => res(null);
  });
  const readFile = () => new Promise((res) => {
    if (!db) return res(null);
    const q = db.transaction("files").objectStore("files").get("bg");
    q.onsuccess = () => res(q.result || null);
    q.onerror = () => res(null);
  });
  async function shrink(f) {
    if (!f || !f.type.startsWith("image/") || f.type === "image/gif") return f;
    try {
      const bmp = await createImageBitmap(f);
      const k = Math.min(1, Math.max(screen.width, 1280) / bmp.width);
      if (k === 1) { bmp.close(); return f; }
      const c = el("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close();
      const blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.9));
      c.width = c.height = 0;
      return blob ? new File([blob], f.name, { type: "image/jpeg" }) : f;
    } catch (e) { return f; }
  }
  let file = await shrink(await readFile());
  let fileURL = file ? URL.createObjectURL(file) : "";

  // ---------- livelli di sfondo, sempre DIETRO l'interfaccia ----------
  const layer = el("div", { id: "dm-bg" });
  const media = el("div", { id: "dm-media" });
  const canvas = el("canvas");
  layer.append(media, el("div", { id: "dm-shade" }), canvas);
  document.body.prepend(layer);
  const css = el("style");
  document.head.append(css);

  let shown = "";
  function paintBackground() {
    const useFile = S.own && fileURL;
    const id = useFile ? fileURL : "bg" + S.bg;
    if (id === shown) return;
    shown = id;
    media.replaceChildren();
    media.style.background = BGS[S.bg][1];
    if (!useFile) return;
    const isVideo = file.type.startsWith("video/");
    const node = el(isVideo ? "video" : "img", { src: fileURL });
    if (isVideo) Object.assign(node, { muted: true, loop: true, autoplay: true });
    media.append(node);
  }

  function apply() {
    try { localStorage.setItem(KEY + "-v2", JSON.stringify(S)); } catch (e) {}
    layer.style.display = S.on ? "" : "none";
    paintBackground();
    layer.querySelector("#dm-shade").style.background = `rgba(5,6,12,${S.dim / 100})`;
    media.style.filter = S.blur ? `blur(${S.blur}px)` : "";
    media.style.transform = S.blur ? "scale(1.06)" : "";
    const surf = { Invisible: "transparent", Clear: "#0003", Frosted: "#0b0c1488", Dark: "#090a0fd9" }[S.surface];
    const font = FONTS[S.font][1];
    const art = ".main-nowPlayingWidget-coverArt, .main-nowPlayingView-coverArtContainer img";
    css.textContent = !S.on ? "" : `
      .Root, .Root__top-container { background: transparent !important; position: relative; z-index: 1; }
      .Root__top-container, .Root__top-container * {
        --background-base: transparent; --background-highlight: #ffffff14;
        --background-elevated-base: #16171fdd; --text-bright-accent: ${S.accent};
        --essential-bright-accent: ${S.accent}; }
      .Root__nav-bar, .Root__main-view, .Root__right-sidebar, .Root__now-playing-bar {
        background: ${surf} !important; border-radius: ${S.corners}px !important; overflow: hidden;
        ${S.surface === "Frosted" ? "backdrop-filter: blur(14px);" : ""} }
      .Root__globalNav, #global-nav-bar { background: transparent !important; --background-base: transparent; }
      .main-entityHeader-backgroundColor, .main-actionBarBackground-background,
      .main-home-homeHeader, .under-main-view { display: none !important; }
      ${S.cover === "Square" ? "" : `${art} { border-radius: 50% !important; overflow: hidden; }`}
      ${S.cover === "Spinning" ? `${art} { animation: dm-spin 8s linear infinite; }` : ""}
      ${font ? `${S.fontAll ? "body, body *:not(svg)" : "h1, h2"} { font-family: ${font}, sans-serif !important; }` : ""}
    `;
  }

  // ---------- pioggia, neve, stelle ----------
  const ctx = canvas.getContext("2d");
  const rnd = (n) => Math.random() * n;
  const drops = Array.from({ length: 960 }, () => ({ x: rnd(1), y: rnd(1), z: 0.4 + rnd(0.6) }));
  let flash = 0, last = performance.now();
  const next = (ms) => setTimeout(() => requestAnimationFrame(frame), ms);
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const active = !document.hidden && S.on && (S.rainOn || S.snow || S.stars);
    const video = media.querySelector("video");
    if (video) { if (document.hidden || !S.on) video.pause(); else if (video.paused) video.play().catch(() => {}); }
    if (!active) { canvas.width = canvas.height = 0; next(500); return; }
    next(28);
    const w = innerWidth, h = innerHeight;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.clearRect(0, 0, w, h);
    const k = S.intensity / 50;
    if (S.rainOn) {
      const [count, speed, len, slant] = RAIN[S.rain];
      for (let i = 0; i < Math.min(drops.length, count * k); i++) {
        const d = drops[i];
        d.y += (speed * 55 * d.z * dt) / h;
        d.x -= (slant * 90 * d.z * dt) / w;
        if (d.y > 1) { d.y = -0.05; d.x = rnd(1.2); }
        const x = d.x * w, y = d.y * h;
        ctx.strokeStyle = S.rain === "Neon rain" ? ["#ff4fc3", "#47c8ff", "#9b7bff"][i % 3] : "#cfe0ff";
        ctx.globalAlpha = 0.18 + d.z * 0.3;
        ctx.lineWidth = d.z * 1.3;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - slant * len * 0.12, y + len * d.z * 1.6); ctx.stroke();
      }
      if (S.rain === "Storm" && Math.random() < dt / 7) flash = 0.3;
    }
    if (S.snow) {
      ctx.fillStyle = "#fff";
      for (let i = 0; i < Math.min(drops.length, 220 * k); i++) {
        const d = drops[959 - i];
        d.y = (d.y + (55 * d.z * dt) / h) % 1;
        ctx.globalAlpha = d.z * 0.7;
        ctx.beginPath(); ctx.arc(d.x * w + Math.sin(now / 900 + i) * 12, d.y * h, d.z * 2.6, 0, 7); ctx.fill();
      }
    }
    if (S.stars) {
      ctx.fillStyle = "#b9a6ff";
      for (let i = 0; i < 90; i++) {
        const d = drops[i + 500];
        ctx.globalAlpha = d.z * 0.6;
        ctx.beginPath(); ctx.arc(d.x * w, d.y * h, i % 7 ? 1.4 : 2.8, 0, 7); ctx.fill();
      }
    }
    if (flash > 0.01) { ctx.globalAlpha = flash; ctx.fillStyle = "#dfe8ff"; ctx.fillRect(0, 0, w, h); flash *= 0.85; }
    ctx.globalAlpha = 1;
  }

  // ---------- pannello Design ----------
  const panel = el("div", { id: "dm-panel", hidden: true });
  document.body.append(panel);

  const set = (patch) => { Object.assign(S, patch); apply(); render(); };
  const button = (text, active, onclick, extra = {}) =>
    el("button", { textContent: text, className: active ? "dm-active" : "", onclick, ...extra });
  const grid = (cols, kids) => {
    const g = el("div", { className: "dm-grid" }, ...kids);
    g.style.gridTemplateColumns = `repeat(${cols},1fr)`;
    return g;
  };
  const title = (t) => el("h3", { textContent: t });
  const toggle = (label, key) => el("label", { className: "dm-row" }, el("span", { textContent: label }),
    el("input", { type: "checkbox", checked: S[key], onchange: (e) => set({ [key]: e.target.checked }) }));
  const slider = (label, key, min, max) => el("input", { type: "range", min, max, value: S[key], ariaLabel: label,
    oninput: (e) => { S[key] = +e.target.value; apply(); } });
  const choices = (key, list, cols) => grid(cols, list.map((v) => button(v, S[key] === v, () => set({ [key]: v }))));

  const picker = el("input", { type: "file", accept: "image/*,video/mp4,video/webm", hidden: true });
  picker.onchange = async () => {
    const f = await shrink(picker.files[0]);
    if (!f) return;
    file = f;
    if (fileURL) URL.revokeObjectURL(fileURL);
    fileURL = URL.createObjectURL(f);
    if (db) db.transaction("files", "readwrite").objectStore("files").put(f, "bg");
    set({ own: true, look: "Your own image" });
  };
  document.body.append(picker);

  const TABS = {
    Looks: () => [grid(2, LOOKS.map(([name, look]) => {
      const b = button(name, false, () => set(look), { className: "dm-card" });
      b.style.background = BGS[look.bg][1];
      return b;
    }))],
    Background: () => [
      button("Choose from gallery" + (file ? " · " + file.name : ""), S.own, () => picker.click(), { className: S.own ? "dm-wide dm-active" : "dm-wide" }),
      title("Darkness"), slider("Darkness", "dim", 0, 80),
      title("Blur"), slider("Blur", "blur", 0, 24),
      title("Background"),
      grid(3, BGS.map(([name, bg], i) => {
        const b = button(name, !S.own && S.bg === i, () => set({ bg: i, own: false, look: name }));
        b.classList.add("dm-card");
        b.style.background = bg;
        return b;
      })),
    ],
    Effects: () => [
      toggle("Rain effects", "rainOn"),
      choices("rain", Object.keys(RAIN), 2),
      title("Intensity"),
      el("input", { type: "range", min: 10, max: 100, value: S.intensity, ariaLabel: "Intensity",
        oninput: (e) => { S.intensity = +e.target.value; apply(); } }),
      toggle("Snow", "snow"),
      toggle("Shooting stars", "stars"),
    ],
    Style: () => [
      title("Accent"),
      grid(4, PAIRS.map((c) => {
        const b = button("", S.accent === c, () => set({ accent: c }), { ariaLabel: c });
        b.style.background = c;
        return b;
      })),
      el("input", { type: "color", value: S.accent, ariaLabel: "Custom color", onchange: (e) => set({ accent: e.target.value }) }),
      title("Font"),
      grid(2, FONTS.map(([name, font], i) => {
        const b = button(name, S.font === i, () => set({ font: i }));
        b.style.fontFamily = font || "inherit";
        return b;
      })),
      toggle("Use everywhere", "fontAll"),
    ],
    Layout: () => [
      title("Cover"), choices("cover", ["Square", "Round", "Spinning"], 3),
      title("Surfaces"), choices("surface", ["Invisible", "Clear", "Frosted", "Dark"], 4),
      title("Corners"),
      el("input", { type: "range", min: 0, max: 28, value: S.corners, ariaLabel: "Corners",
        oninput: (e) => { S.corners = +e.target.value; apply(); } }),
      button("Reset settings", false, () => set({ ...DEF, tab: "Layout" }), { className: "dm-wide" }),
    ],
  };

  const ICONS = { Looks: "M4 4h7v9H4zM15 4h5v5h-5zM15 13h5v7h-5zM4 17h7v3H4z", Background: "M4 5h16v14H4zM4 16l5-5 6 6",
    Effects: "M11 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z", Style: "M12 3a9 9 0 100 18c3 0 0-4 3-4h3c2 0 3-2 3-4 0-6-4-10-9-10z",
    Layout: "M4 4h16v16H4zM4 10h16M10 10v10" };

  function render() {
    const scroll = panel.scrollTop;
    const head = el("div", { className: "dm-row" }, el("div", {}, el("h2", { textContent: "Design" }), el("small", { textContent: S.look })),
      el("input", { type: "checkbox", checked: S.on, ariaLabel: "Customization", onchange: (e) => set({ on: e.target.checked }) }));
    const tabs = grid(5, Object.keys(TABS).map((t) => {
      const b = button("", S.tab === t, () => set({ tab: t }));
      b.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="${ICONS[t]}"/></svg><span>${t}</span>`;
      return b;
    }));
    tabs.classList.add("dm-tabs");
    panel.style.setProperty("--dm", S.accent);
    panel.replaceChildren(head, tabs, ...TABS[S.tab]());
    panel.scrollTop = scroll;
  }

  document.head.append(el("style", { textContent: `
    #dm-bg, #dm-bg > *, #dm-media > * { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; }
    #dm-bg { z-index: 0; } #dm-media > * { object-fit: cover; } #dm-shade { background: #05060c59; }
    @keyframes dm-spin { to { transform: rotate(360deg); } }
    #dm-panel { position: fixed; top: 68px; right: 16px; width: 440px; max-height: calc(100vh - 180px); overflow-y: auto;
      z-index: 9999; padding: 18px; border-radius: 22px; background: linear-gradient(#1c0f86e6, #4a0a72e6); backdrop-filter: blur(24px); border: 1px solid #ffffff22;
      box-shadow: 0 24px 60px #0009; color: #fff; }
    #dm-open { width: 40px; height: 40px; flex: none; align-self: center; margin-right: 8px; display: inline-flex; align-items: center;
      justify-content: center; border: 0; border-radius: 50%; background: #1f1f1fcc; color: #fff; cursor: pointer; -webkit-app-region: no-drag; }
    #dm-open:hover { transform: scale(1.06); }
    #dm-open.dm-floating { position: fixed; top: 12px; right: 190px; z-index: 9999; }
    #dm-panel[hidden] { display: none; }
    #dm-panel > * { margin-bottom: 12px; } #dm-panel h2 { font-size: 24px; } #dm-panel h3 { font-size: 14px; }
    .dm-grid { display: grid; gap: 8px; } .dm-row { display: flex; justify-content: space-between; align-items: center; }
    #dm-panel button { min-height: 40px; border-radius: 12px; border: 2px solid transparent; background: #ffffff14;
      color: #fff; font-weight: 700; font-size: 12px; cursor: pointer; }
    #dm-panel button.dm-active { border-color: var(--dm); }
    #dm-panel button.dm-card { height: 78px; text-shadow: 0 1px 4px #000; }
    #dm-panel .dm-wide { width: 100%; min-height: 62px; overflow: hidden; }
    .dm-tabs { gap: 2px !important; padding: 4px; border-radius: 14px; background: #0004; }
    #dm-panel .dm-tabs button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; height: 56px; background: transparent; border: 0; }
    #dm-panel .dm-tabs button.dm-active { background: #ffffff1f; }
    #dm-panel button.dm-card { height: 110px; display: flex; align-items: flex-end; padding: 10px 12px; }
    #dm-panel input[type=range] { width: 100%; accent-color: var(--dm); }
    #dm-panel input[type=checkbox] { appearance: none; width: 46px; height: 26px; border-radius: 13px; background: #ffffff33; position: relative; cursor: pointer; flex: none; }
    #dm-panel input[type=checkbox]::after { content: ""; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: left .15s; }
    #dm-panel input[type=checkbox]:checked { background: var(--dm); }
    #dm-panel input[type=checkbox]:checked::after { left: 23px; }
  ` }));

  const icon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h10M18 8h2M4 16h2M10 16h10M16 5v6M8 13v6"/></svg>';
  // pulsante Design subito a sinistra della foto profilo
  const opener = el("button", { id: "dm-open", title: "Design", ariaLabel: "Design" });
  opener.innerHTML = icon;
  opener.onclick = () => { panel.hidden = !panel.hidden; if (!panel.hidden) render(); };
  // Spotify ridisegna la barra in alto: controlliamo che il pulsante resti al suo posto
  function placeButton() {
    const profile = document.querySelector('[data-testid="user-widget-link"], .main-userWidget-box');
    if (profile) {
      opener.classList.remove("dm-floating");
      // risaliamo fino alla riga della barra in alto: il contenitore della foto impila gli elementi in verticale
      let anchor = profile;
      while (anchor.parentElement && anchor.parentElement !== document.body) {
        const row = anchor.parentElement;
        const style = getComputedStyle(row);
        const others = [...row.children].some((c) => c !== anchor && c !== opener);
        if (style.display.includes("flex") && style.flexDirection === "row" && others) break;
        anchor = row;
      }
      if (anchor.previousElementSibling !== opener) anchor.before(opener);
    } else if (!opener.isConnected) {
      opener.classList.add("dm-floating"); // foto profilo non trovata: pulsante fisso in alto a destra
      document.body.append(opener);
    }
  }
  placeButton();
  setInterval(placeButton, 3000);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") panel.hidden = true;
    if (e.altKey && e.code === "KeyD") opener.click(); // scorciatoia Alt+D
  });

  document.addEventListener("visibilitychange", () => {
    const video = media.querySelector("video");
    if (video && document.hidden) video.pause();
  });
  apply();
  requestAnimationFrame(frame);
})();
