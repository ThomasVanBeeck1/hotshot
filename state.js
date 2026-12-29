const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const ADMIN_PIN = "1234";
let isAdmin = false, isDragging = false, lastDragPos = null, shakeTime = 0, timeScale = 1;
let levelFinished = false, feverMode = false, feverTimer = 0;
let score = 0, levelNum = 1, aceTarget = 10000, ballsLeft = 10, initialPegCount = 1, gravity = 0.38, comboCount = 0;
let balls = [], pegs = [], popups = [], particles = [], mouse = { x: 400, y: 300 };
let bucket = { x: 400, y: 555, w: 115, h: 36, angle: 0, trampolineHits: 0 };
let unlockedPowerups = [], activePowerups = [];

const THEMES = [
  { name: "Zonnige Weide", bgTop: "#e0f2fe", bgBot: "#fef9c3", style: "classic" },
  { name: "Gouden Glijbaan", bgTop: "#fef3c7", bgBot: "#ffedd5", style: "slides" },
  { name: "Koraalrif", bgTop: "#ccfbf1", bgBot: "#e0e7ff", style: "mixed" }
];
const COLORS = { blue: "#38bdf8", orange: "#fb923c", purple: "#c084fc", green: "#4ade80", red: "#f43f5e", stone: "#64748b" };

function toggleAdmin() {
  const box = document.getElementById("admin-box"), ed = document.getElementById("editor-mode");
  if (isAdmin) { isAdmin = false; box?.classList.add("hidden"); if (ed) ed.checked = false; return; }
  if (prompt("Admin pincode:") === ADMIN_PIN) { isAdmin = true; box?.classList.remove("hidden"); }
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

function addPopup(x, y, text, color, ptsValue = 100) {
  const size = Math.min(30, Math.max(13, Math.round(12 + Math.log10(Math.max(10, ptsValue)) * 3.8)));
  popups.push({ x, y, text, color, size, alpha: 1.0, vy: size > 20 ? -0.7 : -1.2 });
}

function spawnParticles(x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 4.5;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, life: 1.0 });
  }
}

function saveHighscore(lvl, newScore, isAce) { submitScoreToCloud(lvl, newScore, isAce); }
function updateHighscoreUI() { renderLeaderboard(levelNum); }

function registerHit(ball, peg) {
  if (peg.color === "stone") { playTone(140, "square", 0.08); spawnParticles(ball.x, ball.y, "#cbd5e1", 6); return; }
  const isCleanBank = !ball.hasHitPeg && ball.wallBounces > 0;
  const isLongShot = ball.lastHitPos && Math.hypot(peg.x - ball.lastHitPos.x, peg.y - ball.lastHitPos.y) >= canvas.width * 0.6;
  ball.hasHitPeg = true; ball.lastHitPos = { x: peg.x, y: peg.y };

  if (!peg.hit) {
    peg.hit = true; peg.fadeTimer = 60; comboCount++;
    const comboMult = 1 + (comboCount - 1) * 0.25;
    const base = peg.color === "orange" ? 500 : peg.color === "purple" ? 2000 : 100;
    let pts = Math.round(base * getBoardMultiplier() * comboMult);
    spawnParticles(peg.x, peg.y, activePowerups.includes("fireball") ? "#f97316" : COLORS[peg.color], isCleanBank ? 26 : 12);

    if (isCleanBank) {
      const bonus = peg.color === "orange" ? 5000 : peg.color === "purple" ? 20000 : 1000;
      pts += bonus; shakeTime = 14; addPopup(peg.x, peg.y - 26, `BANKSHOT! +${bonus}`, "#f43f5e", bonus); playBankshotSound();
    } else if (isLongShot) {
      pts += 2500; addPopup(peg.x, peg.y - 24, "LONG SHOT! +2500", "#8b5cf6", 5000); playBankshotSound();
    } else playPegSound(comboCount, peg.color === "orange");

    const bigCombo = comboCount >= 5 && comboCount % 5 === 0 ? ` 🔥 ${comboCount}x!` : "";
    addPopup(peg.x, peg.y, `+${pts.toLocaleString("nl-NL")}${bigCombo}`, bigCombo ? "#f43f5e" : (pts >= 2000 ? "#d97706" : "#0f172a"), bigCombo ? pts * 2 : pts);

    if (peg.color === "green" || peg.color === "red") {
      const pu = peg.color === "green" ? chosenPowerups[0] : (chosenPowerups[1] || chosenPowerups[0]);
      if (pu && !unlockedPowerups.includes(pu)) {
        unlockedPowerups.push(pu);
        addPopup(peg.x, peg.y - 26, `⚡ ${pu.toUpperCase()}!`, "#10b981", 9000);
      }
    }
    if (activePowerups.includes("bomb")) {
      shakeTime = 12;
      pegs.forEach(p => { if (!p.hit && p.color !== "stone" && Math.hypot(p.x - peg.x, p.y - peg.y) < 85) { p.hit = true; p.fadeTimer = 60; } });
    }
    score += pts;
  }
}
