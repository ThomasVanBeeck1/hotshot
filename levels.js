let levelGoalType = "orange", levelGoalText = "";

function buildPresetLevel(num) {
  const list = [], add = (x, y, color, shape = "circle", angle = 0) => list.push({ x, y, r: 12, w: 42, h: 18, color, shape, angle, hit: false });
  if (num <= 10) {
    for (let r = 0; r < 6; r++) for (let c = 0; c <= r + (num % 3); c++) {
      const x = 400 + (c - (r + (num % 3)) / 2) * 58, y = 150 + r * 52;
      add(x, y, (r + c + num) % 3 === 0 ? "orange" : (r === 1 && c === 1) ? "purple" : "blue", r % 3 === 1 ? "rect" : "circle", r % 3 === 1 ? (c % 2 === 0 ? 0.25 : -0.25) : 0);
    }
    if (num >= 4) { add(150, 270, "stone", "rect", 0.4); add(650, 270, "stone", "rect", -0.4); }
  } else if (num === 11) { // De Dubbele Trechter (Doel: Oranje)
    for (let i = 0; i < 6; i++) { add(150 + i * 36, 175 + i * 24, "stone", "rect", 0.58); add(650 - i * 36, 175 + i * 24, "stone", "rect", -0.58); }
    for (let c = 0; c < 7; c++) add(265 + c * 45, 390 + (c % 2) * 28, c % 2 === 0 ? "orange" : "blue");
    add(400, 330, "purple");
  } else if (num === 12) { // Total Clear: De Zandloper (Doel: Alles weg!)
    for (let r = 0; r < 5; r++) {
      const cols = Math.abs(r - 2) * 2 + 3;
      for (let c = 0; c < cols; c++) add(400 + (c - (cols - 1) / 2) * 54, 175 + r * 55, "blue", r === 2 ? "rect" : "circle");
    }
  } else if (num === 13) { // De Windmolen (Doel: Score Rush)
    for (let arm = 0; arm < 4; arm++) for (let d = 1; d <= 5; d++) {
      const a = arm * Math.PI / 2 + 0.45;
      add(400 + Math.cos(a) * d * 44, 315 + Math.sin(a) * d * 44, d % 2 === 0 ? "orange" : "blue", "rect", a);
    }
    add(400, 315, "purple");
  } else if (num === 14) { // Edelsteen Jacht (Doel: 5 Paarse)
    for (let i = 0; i < 18; i++) add(160 + (i % 6) * 95, 190 + Math.floor(i / 6) * 95, i % 4 === 0 ? "purple" : "blue", i % 2 === 0 ? "circle" : "rect", (i % 3 - 1) * 0.35);
    add(400, 285, "purple");
  } else if (num === 15) { // Zigzag Pinball (Doel: Oranje)
    for (let i = 0; i < 5; i++) {
      add(190, 170 + i * 72, "stone", "rect", 0.45); add(610, 205 + i * 72, "stone", "rect", -0.45);
      add(310 + (i % 2) * 180, 190 + i * 68, "orange"); add(400, 170 + i * 72, "blue");
    }
    add(400, 480, "purple");
  } else if (num === 16) { // Total Clear: De Diamant (Doel: Alles weg!)
    for (let r = -3; r <= 3; r++) for (let c = -3 + Math.abs(r); c <= 3 - Math.abs(r); c++) {
      add(400 + c * 62, 310 + r * 46, (r === 0 && c === 0) ? "purple" : "blue", Math.abs(r) === 1 ? "rect" : "circle", c * 0.2);
    }
  } else if (num === 17) { // De Stenen Bunker (Doel: Oranje)
    for (let i = 0; i < 5; i++) add(316 + i * 42, 230, "stone", "rect");
    add(295, 255, "stone", "rect", 1.57); add(505, 255, "stone", "rect", 1.57);
    for (let c = 0; c < 4; c++) { add(340 + c * 40, 275, "orange"); add(340 + c * 40, 320, "orange"); }
    for (let s = 0; s < 6; s++) add(150 + (s % 2) * 500, 200 + Math.floor(s / 2) * 80, "blue");
    add(400, 175, "purple");
  } else if (num === 18) { // Score Rush: De Gouden Regen (Doel: 35.000 pts)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      add(400 + Math.cos(a) * (110 + (i % 3) * 55), 315 + Math.sin(a) * (80 + (i % 3) * 40), i % 3 === 0 ? "orange" : "blue", "rect", a + 1.57);
    }
    add(400, 315, "purple");
  } else if (num === 19) { // Edelsteen Jacht: Het Labyrint (Doel: 5 Paarse)
    [180, 300, 420].forEach((y, row) => {
      for (let c = 0; c < 6; c++) add(180 + c * 88 + (row % 2) * 35, y, (c === row || c === 5 - row) ? "purple" : "blue", "rect", row % 2 === 0 ? 0.3 : -0.3);
      add(260 + row * 140, y + 55, "stone", "rect");
    });
  } else { // Level 20: Eindbaas De Kroon van Vuur (Doel: Oranje)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      add(400 + Math.cos(a) * 195, 315 + Math.sin(a) * 145, i % 4 === 0 ? "stone" : "orange", "rect", a + 1.57);
      if (i % 2 === 0) add(400 + Math.cos(a) * 105, 315 + Math.sin(a) * 80, "blue");
    }
    add(400, 315, "purple");
  }
  return list;
}

function loadLevel(num) {
  closeModals();
  levelNum = num; score = 0; ballsLeft = 10 + getActivePerks().extraBall; levelFinished = false; feverMode = false; feverTimer = 0;
  unlockedPowerups = []; activePowerups = []; popups = []; particles = [];
  const goals = { 12: "all", 16: "all", 13: "score", 18: "score", 14: "purple", 19: "purple" };
  levelGoalType = goals[num] || "orange";

  const cloudLvl = typeof CLOUD_LEVELS !== "undefined" ? CLOUD_LEVELS[num] : null;
  aceTarget = cloudLvl ? cloudLvl.ace_target : (num === 18 ? 35000 : 10000 + num * 1800);
  const raw = cloudLvl ? JSON.parse(JSON.stringify(cloudLvl.pegs)) : buildPresetLevel(num);
  const blues = raw.filter(p => p.color === "blue").sort(() => Math.random() - 0.5);
  if (blues[0]) blues[0].color = "green";
  if (blues[1]) blues[1].color = "red";
  pegs = raw; initialPegCount = pegs.filter(p => p.color !== "stone").length;
  checkLevelStatus();
}

function checkLevelStatus() {
  if (levelFinished) return;
  const orangeLeft = pegs.filter(p => p.color === "orange" && !p.hit).length;
  const allLeft = pegs.filter(p => p.color !== "stone" && !p.hit).length;
  const purpleLeft = pegs.filter(p => p.color === "purple" && !p.hit).length;

  const won = levelGoalType === "all" ? allLeft === 0 : levelGoalType === "score" ? score >= aceTarget : levelGoalType === "purple" ? purpleLeft === 0 : orangeLeft === 0;
  levelGoalText = levelGoalType === "all" ? `🧹 Speel alles weg: nog ${allLeft}` : levelGoalType === "score" ? `🎯 Haal ${aceTarget.toLocaleString("nl-NL")} pts` : levelGoalType === "purple" ? `💎 Raak paars: nog ${purpleLeft}` : `🟠 Oranje over: ${orangeLeft}`;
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
