const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const ADMIN_PIN = "1234";
let isAdmin = false, isDragging = false, lastDragPos = null, shakeTime = 0, timeScale = 1, levelFinished = false;
let score = 0, levelNum = 1, aceTarget = 10000, ballsLeft = 10, initialPegCount = 1, gravity = 0.35, comboCount = 0;
let balls = [], pegs = [], popups = [], particles = [], mouse = { x: 400, y: 300 };
let bucket = { x: 400, y: 555, w: 110, h: 36, angle: 0, trampolineHits: 0 };
let unlockedPowerup = null, activePowerup = null;

const THEMES = [
  { name: "Zonnige Weide", bgTop: "#e0f2fe", bgBot: "#fef9c3", style: "classic" },
  { name: "Gouden Glijbaan", bgTop: "#fef3c7", bgBot: "#ffedd5", style: "slides" },
  { name: "Koraalrif", bgTop: "#ccfbf1", bgBot: "#e0e7ff", style: "mixed" }
];
const COLORS = { blue: "#38bdf8", orange: "#fb923c", purple: "#c084fc", green: "#4ade80", red: "#f43f5e", stone: "#64748b" };

function toggleAdmin() {
  if (isAdmin) { isAdmin = false; document.getElementById("admin-box").classList.add("hidden"); document.getElementById("editor-mode").checked = false; return; }
  if (prompt("Admin pincode:") === ADMIN_PIN) { isAdmin = true; document.getElementById("admin-box").classList.remove("hidden"); }
}

function getTheme() { return THEMES[Math.floor((levelNum - 1) / 10) % THEMES.length]; }
function getBoardMultiplier() {
  const active = pegs.filter(p => !p.hit && p.color !== "stone").length;
  const clearedPct = initialPegCount > 0 ? 1 - active / initialPegCount : 0;
  return clearedPct >= 0.85 ? 5 : clearedPct >= 0.65 ? 3 : clearedPct >= 0.4 ? 2 : clearedPct >= 0.2 ? 1.5 : 1;
}

function relocatePurplePeg() {
  pegs.forEach(p => { if (!p.hit && p.color === "purple") p.color = "blue"; });
  const blues = pegs.filter(p => !p.hit && p.color === "blue");
  if (blues.length) blues[Math.floor(Math.random() * blues.length)].color = "purple";
}

function addPopup(x, y, text, color, big = false) { popups.push({ x, y, text, color, big, alpha: 1.0, vy: big ? -0.8 : -1.2 }); }
function spawnParticles(x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 4;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, life: 1.0 });
  }
}

function saveHighscore(lvl, newScore, isAce) { submitScoreToCloud(lvl, newScore, isAce); }
function updateHighscoreUI() {
  const d = JSON.parse(localStorage.getItem("hotshot_scores") || "{}")[levelNum];
  document.getElementById("ace-star").innerText = d && d.ace ? "⭐ ACE" : "";
  renderLeaderboard(levelNum);
}

function registerHit(ball, peg) {
  if (peg.color === "stone") { playTone(140, "square", 0.08); spawnParticles(ball.x, ball.y, "#94a3b8", 5); return; }
  const isCleanBank = !ball.hasHitPeg && ball.wallBounces > 0;
  const isLongShot = ball.lastHitPos && Math.hypot(peg.x - ball.lastHitPos.x, peg.y - ball.lastHitPos.y) >= canvas.width * 0.6;
  ball.hasHitPeg = true; ball.lastHitPos = { x: peg.x, y: peg.y };

  if (!peg.hit) {
    peg.hit = true; peg.fadeTimer = 60; comboCount++; // 60 frames = 1 seconde vervagen
    const base = peg.color === "orange" ? 500 : peg.color === "purple" ? 2000 : 100;
    let pts = Math.round(base * getBoardMultiplier());
    spawnParticles(peg.x, peg.y, COLORS[peg.color], isCleanBank ? 24 : 10);

    if (isCleanBank) {
      const bonus = peg.color === "orange" ? 5000 : peg.color === "purple" ? 20000 : 1000;
      pts += bonus; shakeTime = 14; addPopup(peg.x, peg.y - 24, `BANKSHOT! +${bonus}`, "#f43f5e", true); playBankshotSound();
    } else if (isLongShot) {
      pts += 2500; addPopup(peg.x, peg.y - 22, "LONG SHOT! +2500", "#8b5cf6", true); playBankshotSound();
    } else playPegSound(comboCount, peg.color === "orange");

    addPopup(peg.x, peg.y, `+${pts}`, "#0f172a", false);
        if (peg.color === "green" || peg.color === "red") {
      unlockedPowerup = peg.color === "green" ? chosenPowerups[0] : (chosenPowerups[1] || chosenPowerups[0]);
    }
 {
      const sel = [...document.querySelectorAll(".pu-select:checked")].map(el => el.value);
      unlockedPowerup = peg.color === "green" ? sel[0] : (sel[1] || sel[0]);
      document.getElementById("active-pu").innerText = "Volgende: " + (unlockedPowerup || "Geen");
    }
    if (activePowerup === "bomb") {
      shakeTime = 12;
      pegs.forEach(p => { if (!p.hit && p.color !== "stone" && Math.hypot(p.x - peg.x, p.y - peg.y) < 75) { p.hit = true; p.fadeTimer = 60; } });
    }
    score += pts;
  }
}
