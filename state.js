const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const ADMIN_PIN = "1234";
let isAdmin = false, isDragging = false, lastDragPos = null, shakeTime = 0, timeScale = 1;
let score = 0, levelNum = 1, aceTarget = 10000, ballsLeft = 10, gravity = 0.35, comboCount = 0;
let balls = [], pegs = [], popups = [], particles = [], mouse = { x: 400, y: 300 };
let bucket = { x: 400, y: 555, w: 110, h: 36, angle: 0, trampolineHits: 0 };
let unlockedPowerup = null, activePowerup = null;

const THEMES = [
  { name: "Zonnige Weide", bgTop: "#e0f2fe", bgBot: "#fef9c3", style: "classic" },
  { name: "Gouden Glijbaan", bgTop: "#fef3c7", bgBot: "#ffedd5", style: "slides" },
  { name: "Koraalrif", bgTop: "#ccfbf1", bgBot: "#e0e7ff", style: "mixed" }
];
const COLORS = { blue: "#38bdf8", orange: "#fb923c", purple: "#c084fc", green: "#4ade80", stone: "#64748b" };

function toggleAdmin() {
  if (isAdmin) { isAdmin = false; document.getElementById("admin-box").classList.add("hidden"); document.getElementById("editor-mode").checked = false; return; }
  if (prompt("Admin pincode:") === ADMIN_PIN) { isAdmin = true; document.getElementById("admin-box").classList.remove("hidden"); }
}

function getTheme() { return THEMES[Math.floor((levelNum - 1) / 10) % THEMES.length]; }

function addPopup(x, y, text, color, big = false) {
  popups.push({ x, y, text, color, big, alpha: 1.0, vy: big ? -0.8 : -1.2 });
}

function spawnParticles(x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 4;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, life: 1.0 });
  }
}

function saveHighscore(lvl, newScore, isAce) {
  submitScoreToCloud(lvl, newScore, isAce);
}

function updateHighscoreUI() {
  const d = JSON.parse(localStorage.getItem("hotshot_scores") || "{}")[levelNum];
  document.getElementById("ace-star").innerText = d && d.ace ? "⭐ ACE" : "";
  renderLeaderboard(levelNum);
}


function registerHit(ball, peg) {
  if (peg.color === "stone") { playTone(140, "square", 0.08); spawnParticles(ball.x, ball.y, "#94a3b8", 5); return; }
  const isCleanBank = !ball.hasHitPeg && ball.wallBounces > 0;
  ball.hasHitPeg = true;
  if (!peg.hit) {
    peg.hit = true; comboCount++;
    const mult = comboCount >= 8 ? 3 : comboCount >= 4 ? 2 : 1;
    let pts = (peg.color === "orange" ? 500 : peg.color === "purple" ? 2000 : 100) * mult;
    spawnParticles(peg.x, peg.y, COLORS[peg.color], isCleanBank ? 24 : 10);

    if (isCleanBank) {
      const bonus = peg.color === "orange" ? 5000 : peg.color === "purple" ? 20000 : 1000;
      pts += bonus; shakeTime = 14;
      addPopup(peg.x, peg.y - 24, `BANKSHOT! +${bonus}`, "#f43f5e", true);
      playBankshotSound();
    } else playPegSound(comboCount, peg.color === "orange");

    addPopup(peg.x, peg.y, `+${pts}${mult > 1 ? ` (x${mult})` : ""}`, "#0f172a", false);
    if (peg.color === "green") {
      const sel = [...document.querySelectorAll(".pu-select:checked")].map(el => el.value);
      if (sel.length) unlockedPowerup = sel[Math.floor(Math.random() * sel.length)];
      document.getElementById("active-pu").innerText = "Volgende: " + (unlockedPowerup || "Geen");
    }
    if (activePowerup === "bomb") { shakeTime = 12; pegs.forEach(p => { if (p.color !== "stone" && Math.hypot(p.x - peg.x, p.y - peg.y) < 75) p.hit = true; }); }
    score += pts;
  }
}
