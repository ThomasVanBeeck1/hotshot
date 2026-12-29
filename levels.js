function buildPresetLevel(num) {
  const list = [], add = (x, y, color, shape = "circle") => list.push({ x, y, r: 12, w: 38, h: 18, color, shape, hit: false });
  if (num === 1) {
    for (let r = 0; r < 6; r++) for (let c = 0; c <= r; c++) add(400 - r * 32 + c * 64, 150 + r * 50, r === 0 ? "purple" : (r + c) % 2 === 0 ? "orange" : "blue");
    add(160, 260, "stone", "rect"); add(640, 260, "stone", "rect");
  } else if (num === 2) {
    for (let i = 0; i < 5; i++) { add(170 + i * 38, 200 + i * 22, "stone", "rect"); add(630 - i * 38, 200 + i * 22, "stone", "rect"); }
    for (let c = 0; c < 8; c++) { add(235 + c * 46, 360, c % 2 === 0 ? "orange" : "blue"); add(260 + c * 40, 420, c % 3 === 0 ? "orange" : "blue", "rect"); }
    add(400, 175, "purple");
  } else if (num === 3) {
    for (let i = 0; i < 8; i++) { add(135 + i * 38, 190 + i * 19, i % 3 === 0 ? "orange" : "blue", "rect"); add(665 - i * 38, 250 + i * 19, i % 3 === 1 ? "orange" : "blue", "rect"); }
    add(400, 150, "purple");
  } else if (num === 4) {
    for (let i = 0; i < 8; i++) add(267 + i * 38, 215, "stone", "rect");
    for (let i = 0; i < 5; i++) { add(267, 235 + i * 20, "stone", "rect"); add(533, 235 + i * 20, "stone", "rect"); }
    for (let c = 0; c < 5; c++) { add(320 + c * 40, 275, "orange"); add(320 + c * 40, 325, "blue", "rect"); }
    add(400, 165, "purple");
  } else if (num === 5) {
    [90, 155, 220].forEach((rad, ring) => {
      for (let a = 0; a < 10; a++) {
        const ang = (a / 10) * Math.PI * 2;
        add(400 + Math.cos(ang) * rad, 310 + Math.sin(ang) * (rad * 0.75), (ring + a) % 4 === 0 ? "orange" : "blue", ring === 1 ? "rect" : "circle");
      }
    });
    add(400, 310, "purple");
  } else {
    for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) {
      if ((r === 2 || r === 3) && (c === 2 || c === 7)) { add(150 + c * 55, 155 + r * 52, "stone", "rect"); continue; }
      add(150 + c * 55 + (r % 2) * 20, 155 + r * 52, (r + c) % 4 === 0 ? "orange" : (r === 1 && c === 5) ? "purple" : "blue", r % 3 === 1 ? "rect" : "circle");
    }
  }
  return list;
}

function loadLevel(num) {
  closeModals();
  levelNum = num; score = 0; ballsLeft = 10 + getActivePerks().extraBall; levelFinished = false; feverMode = false; feverTimer = 0;
  unlockedPowerups = []; activePowerups = [];
  const theme = getTheme(), cloudLvl = typeof CLOUD_LEVELS !== "undefined" ? CLOUD_LEVELS[num] : null;
  aceTarget = cloudLvl ? cloudLvl.ace_target : (9000 + num * 1800);

  if (document.getElementById("hud-lvl")) document.getElementById("hud-lvl").innerText = `Lvl ${levelNum} • ${cloudLvl ? cloudLvl.title : theme.name}`;
  if (document.getElementById("ace-target")) document.getElementById("ace-target").innerText = aceTarget.toLocaleString("nl-NL");
  if (document.getElementById("lvl-title")) document.getElementById("lvl-title").value = cloudLvl ? cloudLvl.title : `Level ${num}`;
  if (document.getElementById("lvl-ace")) document.getElementById("lvl-ace").value = aceTarget;
  popups = []; particles = [];

  const raw = cloudLvl ? JSON.parse(JSON.stringify(cloudLvl.pegs)) : buildPresetLevel(num);
  const blues = raw.filter(p => p.color === "blue").sort(() => Math.random() - 0.5);
  if (blues[0]) blues[0].color = "green";
  if (blues[1]) blues[1].color = "red";
  pegs = raw;
  initialPegCount = pegs.filter(p => p.color !== "stone").length;
  checkLevelStatus();
}

function checkLevelStatus() {
  if (levelFinished) return;
  const orangeLeft = pegs.filter(p => p.color === "orange" && !p.hit).length;
  if (document.getElementById("orange-left")) document.getElementById("orange-left").innerText = orangeLeft;

  if (orangeLeft === 0 && initialPegCount > 0 && !feverMode) {
    feverMode = true; shakeTime = 18; flashAlpha = 0.55;
    addPopup(400, 260, "🔥 HOTSHOT FEVER! 🔥", "#f43f5e", 50000);
    playWinSound(true);
    if (balls.length === 0 && ballsLeft <= 0) finishLevel();
    return;
  }

  if (feverMode && balls.length === 0 && ballsLeft <= 0) {
    finishLevel();
  } else if (!feverMode && balls.length === 0 && ballsLeft <= 0) {
    levelFinished = true;
    showLosePopup(orangeLeft);
  }
}

function finishLevel() {
  if (levelFinished) return;
  levelFinished = true;
  feverMode = false;
  timeScale = 1;
  zoomTarget = null;
  zoomScale = 1;
  const isAce = score >= aceTarget;
  if (typeof submitScoreToCloud === "function") submitScoreToCloud(levelNum, score, isAce);
  else if (typeof saveHighscore === "function") saveHighscore(levelNum, score, isAce);
  showWinPopup(score, isAce);
}

