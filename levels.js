let levelGoalType = "orange", levelGoalText = "";

function buildPresetLevel(num) {
  const list = [];
  const add = (x, y, color, shape = "circle", angle = 0) =>
    list.push({ x, y, r: 12, w: 42, h: 18, color, shape, angle, hit: false });
  const ring = (cx, cy, rx, ry, n, col, sh = "circle") => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      add(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, typeof col === "function" ? col(i) : col, sh, a + 1.57);
    }
  };
  const arc = (cx, cy, rx, ry, n, a0, a1, col, sh = "circle") => {
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / (n - 1)) * (a1 - a0);
      add(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, typeof col === "function" ? col(i) : col, sh, a + 1.57);
    }
  };
  const grid = (cols, rows, sx, sy, fn) => {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cfg = fn(c, r); if (cfg) add(400 + (c - (cols - 1) / 2) * sx, 175 + r * sy, ...cfg);
    }
  };

  if (num === 1) { arc(400, 380, 230, 190, 11, Math.PI, Math.PI * 2, i => i % 2 ? "blue" : "orange"); grid(5, 1, 60, 0, c => [c === 2 ? "purple" : "blue", "rect"]); }
  else if (num === 2) { for (let i = 0; i < 6; i++) { add(140 + i * 38, 190 + i * 24, i % 2 ? "blue" : "orange", "rect", 0.5); add(660 - i * 38, 190 + i * 24, i % 2 ? "blue" : "orange", "rect", -0.5); } ring(400, 360, 75, 55, 8, i => i % 2 ? "blue" : "orange"); add(400, 360, "purple"); }
  else if (num === 3) { for (let r = 0; r < 6; r++) for (let c = 0; c <= r; c++) add(400 - r * 34 + c * 68, 165 + r * 52, (r + c) % 2 ? "blue" : "orange", r === 5 ? "rect" : "circle"); add(400, 125, "purple"); }
  else if (num === 4) { [0, 1, 2].forEach(r => { add(210, 190 + r * 95, "stone", "rect", 0.4); add(590, 235 + r * 95, "stone", "rect", -0.4); }); grid(5, 3, 55, 95, (c, r) => [(c + r) % 2 ? "blue" : "orange"]); add(400, 455, "purple"); }
  else if (num === 5) { ring(400, 315, 185, 145, 12, "blue", "rect"); ring(400, 315, 95, 75, 6, "blue"); add(400, 315, "purple"); }
  else if (num === 6) { grid(5, 3, 120, 115, (c, r) => [(r * 5 + c) % 3 === 0 ? "purple" : "blue", c % 2 ? "rect" : "circle", (c - 2) * 0.2]); }
  else if (num === 7) { [-1, 1].forEach(s => { ring(400 + s * 145, 250, 95, 65, 8, i => i % 2 ? "blue" : "orange"); ring(400 + s * 125, 390, 75, 50, 6, i => i % 2 ? "orange" : "blue", "rect"); }); add(400, 315, "purple"); }
  else if (num === 8) { for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) add(160 + c * 60, 180 + r * 85 + Math.sin(c + r) * 24, (c + r) % 2 ? "blue" : "orange", r % 2 ? "rect" : "circle", Math.cos(c) * 0.4); add(400, 135, "purple"); }
  else if (num === 9) { for (let i = 0; i < 4; i++) { add(280, 210 + i * 52, "stone", "rect", 1.57); add(520, 210 + i * 52, "stone", "rect", 1.57); } grid(4, 4, 44, 52, (c, r) => [(r + c) % 2 ? "blue" : "orange"]); add(400, 140, "purple"); }
  else if (num === 10) { ring(400, 315, 210, 155, 16, "blue", "rect"); ring(400, 315, 120, 90, 10, "blue"); add(400, 315, "purple"); }
  else if (num === 11) { for (let i = 0; i < 5; i++) { add(155 + i * 38, 175 + i * 26, "stone", "rect", 0.58); add(645 - i * 38, 175 + i * 26, "stone", "rect", -0.58); } grid(7, 1, 45, 0, c => [c % 2 ? "blue" : "orange"]); add(400, 330, "purple"); }
  else if (num === 12) { ring(400, 315, 220, 150, 14, i => i % 3 === 0 ? "purple" : "blue", "rect"); ring(400, 315, 100, 70, 6, i => i === 0 ? "purple" : "blue"); }
  else if (num === 13) { for (let arm = 0; arm < 4; arm++) for (let d = 1; d <= 5; d++) { const a = arm * 1.57 + 0.45; add(400 + Math.cos(a) * d * 44, 315 + Math.sin(a) * d * 44, d % 2 ? "blue" : "orange", "rect", a); } add(400, 315, "purple"); }
  else if (num === 14) { [[210, 240], [590, 240], [400, 400]].forEach(([cx, cy], idx) => { ring(cx, cy, 75, 55, 7, i => i % 2 ? "blue" : "orange", idx === 2 ? "rect" : "circle"); add(cx, cy, idx === 2 ? "purple" : "stone"); }); }
  else if (num === 15) { grid(7, 5, 56, 58, (c, r) => Math.abs(c - 3) >= Math.abs(r - 2) ? ["blue", r === 2 ? "rect" : "circle"] : null); }
  else if (num === 16) { for (let i = 0; i < 5; i++) { add(185, 170 + i * 72, "stone", "rect", 0.45); add(615, 205 + i * 72, "stone", "rect", -0.45); add(305 + (i % 2) * 190, 190 + i * 68, "orange"); } add(400, 480, "purple"); }
  else if (num === 17) { grid(6, 3, 88, 115, (c, r) => [(c === r || c === 5 - r) ? "purple" : "blue", "rect", r % 2 ? -0.3 : 0.3]); [0, 1, 2].forEach(i => add(260 + i * 140, 235 + i * 115, "stone", "rect")); }
  else if (num === 18) { for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; add(400 + Math.cos(a) * (110 + (i % 3) * 55), 315 + Math.sin(a) * (80 + (i % 3) * 40), i % 3 === 0 ? "orange" : "blue", "rect", a + 1.57); } add(400, 315, "purple"); }
  else if (num === 19) { grid(5, 1, 42, 0, () => ["stone", "rect"]); add(295, 240, "stone", "rect", 1.57); add(505, 240, "stone", "rect", 1.57); grid(4, 2, 42, 48, () => ["orange"]); add(400, 130, "purple"); }
  else if (num === 20) { grid(7, 5, 62, 52, (c, r) => Math.abs(c - 3) + Math.abs(r - 2) <= 3 ? [(c === 3 && r === 2) ? "purple" : "blue", r === 2 ? "rect" : "circle", (c - 3) * 0.2] : null); }
  else if (num === 21) { arc(400, 260, 170, 110, 9, Math.PI, Math.PI * 2, i => i % 2 ? "blue" : "orange", "rect"); grid(5, 3, 60, 55, (c, r) => [(c + r) % 2 ? "blue" : "orange"]); add(400, 215, "purple"); }
  else if (num === 22) { ring(400, 315, 230, 155, 16, i => i % 4 === 0 ? "purple" : (i % 4 === 2 ? "stone" : "blue"), "rect"); ring(400, 315, 115, 80, 8, i => i === 2 ? "purple" : "blue"); }
  else if (num === 23) { for (let i = 0; i < 26; i++) { const a = i * 0.48, rad = 35 + i * 8.5; add(400 + Math.cos(a) * rad, 315 + Math.sin(a) * (rad * 0.72), i % 3 === 0 ? "orange" : "blue", i % 4 === 0 ? "rect" : "circle", a); } add(400, 315, "purple"); }
  else if (num === 24) { grid(3, 5, 170, 55, (c, r) => [(c + r) % 2 ? "blue" : "orange", r === 0 ? "rect" : "circle"]); grid(7, 1, 56, 0, c => [c === 3 ? "purple" : "blue", "rect"]); }
  else if (num === 25) { for (let arm = 0; arm < 5; arm++) for (let d = 1; d <= 4; d++) { const a = arm * 1.256 - 1.57; add(400 + Math.cos(a) * d * 52, 320 + Math.sin(a) * d * 44, "blue", d === 2 ? "rect" : "circle", a); } add(400, 320, "purple"); }
  else if (num === 26) { ring(400, 315, 175, 130, 12, i => i % 3 === 0 ? "stone" : "orange", "rect"); ring(400, 315, 85, 65, 6, "orange"); add(400, 315, "purple"); }
  else if (num === 27) { grid(1, 5, 0, 52, (c, r) => [r === 2 ? "purple" : "blue", "rect"]); arc(400, 360, 165, 110, 7, 0.25, Math.PI - 0.25, i => (i === 0 || i === 6) ? "purple" : "blue", "rect"); }
  else if (num === 28) { grid(3, 5, 48, 50, (c, r) => [(c + r) % 2 ? "blue" : "orange", "rect"]); add(400, 130, "purple"); add(260, 400, "orange", "rect", -0.6); add(540, 400, "orange", "rect", 0.6); }
  else if (num === 29) { ring(260, 290, 110, 95, 10, i => i % 2 === 0 ? "orange" : (i === 5 ? "stone" : "blue"), "rect"); ring(540, 290, 110, 95, 10, i => i % 2 === 0 ? "orange" : (i === 5 ? "stone" : "blue"), "rect"); add(400, 290, "purple"); }
  else { ring(400, 315, 240, 165, 18, "blue", "rect"); ring(400, 315, 150, 105, 12, i => i % 2 ? "blue" : "orange"); ring(400, 315, 70, 50, 6, "blue", "rect"); add(400, 315, "purple"); }
  return list;
}

function loadLevel(num) {
  closeModals();
  levelNum = num; score = 0; ballsLeft = 10 + getActivePerks().extraBall; levelFinished = false; feverMode = false; feverTimer = 0;
  unlockedPowerups = []; activePowerups = []; popups = []; particles = [];
  const goals = { 3: "score", 5: "all", 6: "purple", 8: "score", 10: "all", 12: "purple", 13: "score", 15: "all", 17: "purple", 18: "score", 20: "all", 22: "purple", 23: "score", 25: "all", 27: "purple", 28: "score", 30: "all" };
  levelGoalType = goals[num] || "orange";

  const cloudLvl = typeof CLOUD_LEVELS !== "undefined" ? CLOUD_LEVELS[num] : null;
  aceTarget = cloudLvl ? cloudLvl.ace_target : (levelGoalType === "score" ? 18000 + num * 1200 : 9000 + num * 1600);
  const raw = cloudLvl ? JSON.parse(JSON.stringify(cloudLvl.pegs)) : buildPresetLevel(num);
  const blues = raw.filter(p => p.color === "blue").sort(() => Math.random() - 0.5);
  if (blues) blues.color = "green";
  if (blues) blues.color = "red";
  pegs = raw; initialPegCount = pegs.filter(p => p.color !== "stone").length;
  checkLevelStatus();
}

function checkLevelStatus() {
  if (levelFinished) return;
  const orangeLeft = pegs.filter(p => p.color === "orange" && !p.hit).length;
  const allLeft = pegs.filter(p => p.color !== "stone" && !p.hit).length;
  const purpleLeft = pegs.filter(p => p.color === "purple" && !p.hit).length;
  const won = levelGoalType === "all" ? allLeft === 0 : levelGoalType === "score" ? score >= aceTarget : levelGoalType === "purple" ? purpleLeft === 0 : orangeLeft === 0;
  levelGoalText = levelGoalType === "all" ? `🧹 Alles weg: nog ${allLeft}` : levelGoalType === "score" ? `🎯 Haal ${aceTarget.toLocaleString("nl-NL")} pts` : levelGoalType === "purple" ? `💎 Paars: nog ${purpleLeft}` : `🟠 Oranje over: ${orangeLeft}`;
  if (document.getElementById("orange-left")) document.getElementById("orange-left").innerText = levelGoalType === "all" ? allLeft : levelGoalType === "purple" ? purpleLeft : orangeLeft;

  if (won && initialPegCount > 0 && !feverMode) {
    feverMode = true; shakeTime = 18; flashAlpha = 0.55;
    addPopup(400, 260, "🔥 HOTSHOT FEVER! 🔥", "#f43f5e", 50000); playWinSound(true);
    if (balls.length === 0 && ballsLeft <= 0) finishLevel();
    return;
  }
  if (feverMode && balls.length === 0 && ballsLeft <= 0) finishLevel();
  else if (!feverMode && balls.length === 0 && ballsLeft <= 0) { levelFinished = true; showLosePopup(levelGoalType === "all" ? allLeft : levelGoalType === "purple" ? purpleLeft : orangeLeft); }
}

function finishLevel() {
  if (levelFinished) return;
  levelFinished = true; feverMode = false; timeScale = 1; zoomTarget = null; zoomScale = 1;
  const isAce = score >= aceTarget;
  if (typeof submitScoreToCloud === "function") submitScoreToCloud(levelNum, score, isAce);
  showWinPopup(score, isAce);
}
