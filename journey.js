const AVATARS = [
  { icon: "🦊", title: "Nova" },
  { icon: "🦁", title: "Leo" },
  { icon: "🦉", title: "Mira" },
  { icon: "🤖", title: "Zed" }
];
let selectedAvatar = JSON.parse(localStorage.getItem("hotshot_profile") || "null") || AVATARS[0];
let gameStarted = false;

function openWelcome() {
  gameStarted = false;
  closeModals();
  document.getElementById("game-hud").classList.add("hidden");
  document.getElementById("welcome-overlay").classList.remove("hidden");
  initWelcomeScreen();
}

function initWelcomeScreen() {
  const scores = JSON.parse(localStorage.getItem("hotshot_scores") || "{}");
  const savedName = localStorage.getItem("hotshot_name");
  if (savedName) document.getElementById("player-name").value = savedName;

  let stars = 0;
  Object.values(scores).forEach(s => { stars += s.ace ? 3 : 2; });
  const nextLvl = Math.min(30, Math.max(1, ...Object.keys(scores).map(Number)) + (Object.keys(scores).length ? 1 : 0));

  document.getElementById("total-stars").innerText = `⭐ ${stars} / 90 Sterren Verzameld`;
  document.getElementById("continue-btn").innerText = `🚀 Vervolg je Reis (Level ${nextLvl})`;
  document.getElementById("continue-btn").dataset.lvl = nextLvl;

  const box = document.getElementById("avatar-list");
  box.innerHTML = "";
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
  const nextLvl = urlLvl || Number(document.getElementById("continue-btn").dataset.lvl) || 1;
  openPrepModal(nextLvl);
}

function drawJourneyMap() {
  const mc = document.getElementById("map-canvas"), mctx = mc.getContext("2d");
  const scores = JSON.parse(localStorage.getItem("hotshot_scores") || "{}");
  const maxUnlocked = Math.min(30, Math.max(1, ...Object.keys(scores).map(Number)) + (Object.keys(scores).length ? 1 : 0));

  const g = mctx.createLinearGradient(0, 0, mc.width, mc.height);
  g.addColorStop(0, "#dcfce7"); g.addColorStop(0.5, "#fef3c7"); g.addColorStop(1, "#e0f2fe");
  mctx.fillStyle = g; mctx.fillRect(0, 0, mc.width, mc.height);

  const nodes = [];
  for (let i = 1; i <= 30; i++) {
    const col = (i - 1) % 6, row = Math.floor((i - 1) / 6);
    nodes.push({ lvl: i, x: 65 + (row % 2 === 0 ? col : 5 - col) * 90, y: 45 + row * 66 + Math.sin(i) * 7 });
  }

  mctx.strokeStyle = "#94a3b8"; mctx.lineWidth = 4; mctx.setLineDash([6, 6]);
  mctx.beginPath(); nodes.forEach((n, idx) => idx === 0 ? mctx.moveTo(n.x, n.y) : mctx.lineTo(n.x, n.y)); mctx.stroke(); mctx.setLineDash([]);

  nodes.forEach(n => {
    const unlocked = n.lvl <= maxUnlocked || isAdmin, info = scores[n.lvl];
    mctx.fillStyle = info?.ace ? "#f59e0b" : info ? "#10b981" : unlocked ? "#3b82f6" : "#cbd5e1";
    mctx.beginPath(); mctx.arc(n.x, n.y, 17, 0, Math.PI * 2); mctx.fill();
    mctx.fillStyle = "#fff"; mctx.font = "bold 12px sans-serif"; mctx.textAlign = "center";
    mctx.fillText(unlocked ? n.lvl : "🔒", n.x, n.y + 4);
    if (info) { mctx.fillStyle = "#0f172a"; mctx.font = "10px sans-serif"; mctx.fillText(info.ace ? "⭐⭐⭐" : "⭐⭐☆", n.x, n.y + 28); }
    if (n.lvl === maxUnlocked) { mctx.font = "20px sans-serif"; mctx.fillText(selectedAvatar.icon, n.x, n.y - 19); }
  });

  mc.onclick = e => {
    const r = mc.getBoundingClientRect(), mx = (e.clientX - r.left) * (mc.width / r.width), my = (e.clientY - r.top) * (mc.height / r.height);
    const hit = nodes.find(n => Math.hypot(n.x - mx, n.y - my) < 22 && (n.lvl <= maxUnlocked || isAdmin));
    if (hit) openPrepModal(hit.lvl);
  };
}
