const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const ADMIN_PIN = "1234";
let isAdmin = false, gameStarted = false, levelFinished = false, feverMode = false;
let isDragging = false, lastDragPos = null, shakeTime = 0, flashAlpha = 0, timeScale = 1;
let feverTimer = 0, heartbeatTimer = 0, cannonRecoil = 0, zoomTarget = null, zoomScale = 1;
let score = 0, levelNum = 1, aceTarget = 10000, ballsLeft = 10, initialPegCount = 1;
let gravity = 0.38, comboCount = 0;
let balls = [], pegs = [], popups = [], particles = [], mouse = { x: 400, y: 300 };
let bucket = { x: 400, y: 555, w: 115, h: 36, angle: 0, trampolineHits: 0 };
let unlockedPowerups = [], activePowerups = [];
let selectedAvatar = { icon: "🦊", name: "Speler 1" };

const THEMES = [
  { name: "Zonnige Weide", bgTop: "#e0f2fe", bgBot: "#fef9c3", img: "weide.jpg" },
  { name: "Gouden Glijbaan", bgTop: "#fef3c7", bgBot: "#ffedd5", img: "glijbaan.jpg" },
  { name: "Koraalrif", bgTop: "#ccfbf1", bgBot: "#e0e7ff", img: "koraal.jpg" }
];
const THEME_IMAGES = THEMES.map(t => {
  if (!t.img) return null;
  const img = new Image(); img.src = t.img; return img;
});

function getEarnedStars() {
  const scores = JSON.parse(localStorage.getItem("hotshot_scores") || "{}");
  return Object.values(scores).reduce((sum, s) => sum + (s.ace ? 3 : 2), 0);
}

function getActivePerks() {
  const stars = getEarnedStars();
  return { extraBall: stars >= 5 ? 1 : 0, wideBucket: stars >= 15 ? 1.2 : 1, bankBonus: stars >= 30 ? 1.25 : 1 };
}

function addPopup(x, y, text, color, pts = 100) {
  const size = Math.min(32, Math.max(14, Math.round(13 + Math.log10(Math.max(10, pts)) * 4)));
  popups.push({ x, y, text, color, size, alpha: 1, vy: size > 22 ? -0.65 : -1.15 });
}

function spawnParticles(x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 5;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, life: 1 });
  }
}

function getTheme() {
  return THEMES[Math.floor((levelNum - 1) / 10) % THEMES.length];
}

function toggleAdmin() {
  const box = document.getElementById("admin-box"), ed = document.getElementById("editor-mode");
  if (isAdmin) { isAdmin = false; box?.classList.add("hidden"); if (ed) ed.checked = false; return; }
  if (prompt("Admin pincode:") === ADMIN_PIN) { isAdmin = true; box?.classList.remove("hidden"); }
}

function getBoardMultiplier() {
  const active = pegs.filter(p => !p.hit && p.color !== "stone").length;
  const pct = initialPegCount > 0 ? 1 - active / initialPegCount : 0;
  return pct >= 0.85 ? 5 : pct >= 0.65 ? 3 : pct >= 0.4 ? 2 : pct >= 0.2 ? 1.5 : 1;
}

function relocatePurplePeg() {
  pegs.forEach(p => { if (!p.hit && p.color === "purple") p.color = "blue"; });
  const blues = pegs.filter(p => !p.hit && p.color === "blue");
  if (blues.length) blues[Math.floor(Math.random() * blues.length)].color = "purple";
}

