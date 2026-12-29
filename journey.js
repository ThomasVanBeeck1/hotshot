const AVATARS = [{ icon: "🦊", title: "Nova" }, { icon: "🦁", title: "Leo" }, { icon: "🦉", title: "Mira" }, { icon: "🤖", title: "Zed" }];
let selectedAvatar = JSON.parse(localStorage.getItem("hotshot_profile") || "null") || AVATARS[0];
let gameStarted = false, hoveredNode = null;

function openWelcome() {
  gameStarted = false; closeModals();
  document.getElementById("game-hud").classList.add("hidden");
  document.getElementById("welcome-overlay").classList.remove("hidden");
  initWelcomeScreen();
}

function initWelcomeScreen() {
  const scores = JSON.parse(localStorage.getItem("hotshot_scores") || "{}");
  const savedName = localStorage.getItem("hotshot_name");
  if (savedName) document.getElementById("player-name").value = savedName;
  const nextLvl = Math.min(30, Math.max(1, ...Object.keys(scores).map(Number)) + (Object.keys(scores).length ? 1 : 0));
  document.getElementById("total-stars").innerText = `⭐ ${getEarnedStars()} / 90 Sterren Verzameld`;
  document.getElementById("continue-btn").innerText = `🚀 Vervolg je Reis (Level ${nextLvl})`;
  document.getElementById("continue-btn").dataset.lvl = nextLvl;

  const box = document.getElementById("avatar-list"); box.innerHTML = "";
  AVATARS.forEach(av => {
    const b = document.createElement("button");
    b.className = "card-btn" + (av.icon === selectedAvatar.icon ? " active" : "");
    b.innerHTML = `<div style="font-size:24px;">${av.icon}</div><div style="font-size:11px;">${av.title}</div>`;
    b.onclick = () => { selectedAvatar = av; localStorage.setItem("hotshot_profile", JSON.stringify(av)); initWelcomeScreen(); };
    box.appendChild(b);
  });
}

function startJourney() {
  localStorage.setItem("hotshot_name", document.getElementById("player-name").value || "Speler 1");
  const urlLvl = Number(new URLSearchParams(window.location.search).get("lvl"));
  openPrepModal(urlLvl || Number(document.getElementById("continue-btn").dataset.lvl) || 1);
}

function drawJourneyMap() {
  const mc = document.getElementById("map-canvas"), mctx = mc.getContext("2d");
  const scores = JSON.parse(localStorage.getItem("hotshot_scores") || "{}");
  const maxUnlocked = Math.min(30, Math.max(1, ...Object.keys(scores).map(Number)) + (Object.keys(scores).length ? 1 : 0));
  document.getElementById("map-stars").innerText = `⭐ ${getEarnedStars()} / 90`;

  const zones = [
    { y: 400, h: 200, c1: "#bbf7d0", c2: "#86efac", label: "🌿 Zonnige Weide (Lvl 1-10)" },
    { y: 200, h: 200, c1: "#fef08a", c2: "#fde047", label: "🏜️ Gouden Vallei (Lvl 11-20)" },
    { y: 0,   h: 200, c1: "#bae6fd", c2: "#7dd3fc", label: "🌊 Koraalrif (Lvl 21-30)" }
  ];
  zones.forEach(z => {
    const g = mctx.createLinearGradient(0, z.y, 0, z.y + z.h); g.addColorStop(0, z.c1); g.addColorStop(1, z.c2);
    mctx.fillStyle = g; mctx.fillRect(0, z.y, mc.width, z.h);
    mctx.fillStyle = "rgba(15, 23, 42, 0.4)"; mctx.font = "bold 13px sans-serif"; mctx.textAlign = "right"; mctx.fillText(z.label, mc.width - 18, z.y + 24);
  });

  const nodes = [];
  for (let i = 1; i <= 30; i++) {
    const col = (i - 1) % 6, row = Math.floor((i - 1) / 6);
    nodes.push({ lvl: i, x: 95 + (row % 2 === 0 ? col : 5 - col) * 122, y: 545 - row * 112 + Math.sin(i * 1.4) * 14 });
  }

  mctx.strokeStyle = "rgba(255,255,255,0.85)"; mctx.lineWidth = 10; mctx.lineCap = "round";
  mctx.beginPath(); nodes.forEach((n, idx) => idx === 0 ? mctx.moveTo(n.x, n.y) : mctx.lineTo(n.x, n.y)); mctx.stroke();
  mctx.strokeStyle = "#f59e0b"; mctx.lineWidth = 4; mctx.setLineDash([8, 8]); mctx.stroke(); mctx.setLineDash([]);

  nodes.forEach(n => {
    const unlocked = n.lvl <= maxUnlocked || isAdmin, info = scores[n.lvl], isHover = hoveredNode?.lvl === n.lvl;
    mctx.fillStyle = info?.ace ? "#f59e0b" : info ? "#10b981" : unlocked ? "#2563eb" : "#94a3b8";
    mctx.beginPath(); mctx.arc(n.x, n.y, isHover ? 25 : 21, 0, Math.PI * 2); mctx.fill();
    mctx.strokeStyle = "#fff"; mctx.lineWidth = 3; mctx.stroke();
    mctx.fillStyle = "#fff"; mctx.font = "bold 13px sans-serif"; mctx.textAlign = "center"; mctx.fillText(unlocked ? n.lvl : "🔒", n.x, n.y + 5);
    if (info) { mctx.font = "11px sans-serif"; mctx.fillText(info.ace ? "⭐⭐⭐" : "⭐⭐☆", n.x, n.y + 35); }
    if (n.lvl === maxUnlocked) { mctx.font = "26px sans-serif"; mctx.fillText(selectedAvatar.icon, n.x, n.y - 25); }
  });

  if (hoveredNode) {
    const cl = typeof CLOUD_LEVELS !== "undefined" ? CLOUD_LEVELS[hoveredNode.lvl] : null;
    const sc = scores[hoveredNode.lvl];
    const bx = Math.min(590, Math.max(20, hoveredNode.x - 95)), by = Math.max(55, hoveredNode.y - 82);
    mctx.fillStyle = "rgba(15, 23, 42, 0.9)"; mctx.beginPath(); mctx.roundRect(bx, by, 190, 52, 10); mctx.fill();
    mctx.fillStyle = "#fff"; mctx.font = "bold 12px sans-serif"; mctx.textAlign = "left";
    mctx.fillText(`Level ${hoveredNode.lvl}: ${cl ? cl.title : THEMES[Math.floor((hoveredNode.lvl - 1) / 10) % 3].name}`, bx + 10, by + 20);
    mctx.fillStyle = "#fde047"; mctx.font = "11px sans-serif";
    mctx.fillText(sc ? `Record: ${sc.score.toLocaleString("nl-NL")} ${sc.ace ? "⭐" : ""}` : `ACE Doel: ${(8000 + hoveredNode.lvl * 1500).toLocaleString("nl-NL")}`, bx + 10, by + 38);
  }

  mc.onmousemove = e => {
    const r = mc.getBoundingClientRect(), mx = (e.clientX - r.left) * (mc.width / r.width), my = (e.clientY - r.top) * (mc.height / r.height);
    const prev = hoveredNode; hoveredNode = nodes.find(n => Math.hypot(n.x - mx, n.y - my) < 25) || null;
    if (prev?.lvl !== hoveredNode?.lvl) drawJourneyMap();
  };
  mc.onclick = () => { if (hoveredNode && (hoveredNode.lvl <= maxUnlocked || isAdmin)) openPrepModal(hoveredNode.lvl); };
}
