function buildPresetLevel(num) {
  const list = [], add = (x, y, color, shape = "circle") => list.push({ x, y, r: 12, w: 36, h: 18, color, shape, hit: false });
  if (num === 1) {
    for (let r = 0; r < 6; r++) for (let c = 0; c <= r; c++) {
      let col = r === 0 ? "purple" : (r === 4 && c === 1) ? "green" : (r === 4 && c === 3) ? "red" : (r + c) % 2 === 0 ? "orange" : "blue";
      add(400 - r * 32 + c * 64, 150 + r * 52, col);
    }
  } else if (num === 2) {
    for (let i = 0; i < 4; i++) { add(190 + i * 36, 210 + i * 22, "stone", "rect"); add(610 - i * 36, 210 + i * 22, "stone", "rect"); }
    for (let c = 0; c < 7; c++) add(250 + c * 50, 350 + (c % 2) * 35, c % 2 === 0 ? "orange" : "blue");
    add(400, 180, "purple"); add(130, 320, "green"); add(670, 320, "red");
  } else if (num === 3) {
    for (let i = 0; i < 8; i++) { add(150 + i * 36, 200 + i * 18, i % 3 === 0 ? "orange" : "blue", "rect"); add(650 - i * 36, 260 + i * 18, i % 3 === 1 ? "orange" : "blue", "rect"); }
    add(400, 160, "purple"); add(220, 420, "green"); add(580, 420, "red");
  } else if (num === 4) {
    for (let i = 0; i < 7; i++) add(290 + i * 36, 220, "stone", "rect");
    for (let i = 0; i < 4; i++) { add(290, 240 + i * 20, "stone", "rect"); add(506, 240 + i * 20, "stone", "rect"); }
    for (let c = 0; c < 4; c++) add(340 + c * 40, 280, "orange");
    add(160, 280, "green"); add(640, 280, "red"); add(400, 170, "purple");
  } else if (num === 5) {
    for (let r = 0; r < 5; r++) {
      const span = Math.abs(2 - r) + 2;
      for (let c = 0; c < span; c++) add(400 - (span - 1) * 30 + c * 60, 160 + r * 55, (r === 0 || r === 4) ? "orange" : "blue");
    }
    add(400, 270, "purple"); add(240, 270, "green"); add(560, 270, "red");
  }
  return list;
}

function loadLevel(num) {
  closeModals();
  levelNum = num; score = 0; ballsLeft = 10; levelFinished = false;
  const theme = getTheme(), cloudLvl = typeof CLOUD_LEVELS !== "undefined" ? CLOUD_LEVELS[num] : null;
  aceTarget = cloudLvl ? cloudLvl.ace_target : (8000 + num * 1500);

  const hudLvl = document.getElementById("hud-lvl");
  if (hudLvl) hudLvl.innerText = `Lvl ${levelNum} • ${cloudLvl ? cloudLvl.title : theme.name}`;
  if (document.getElementById("ace-target")) document.getElementById("ace-target").innerText = aceTarget;
  if (document.getElementById("balls-left")) document.getElementById("balls-left").innerText = ballsLeft;
  if (document.getElementById("lvl-title")) document.getElementById("lvl-title").value = cloudLvl ? cloudLvl.title : `Level ${num}`;
  if (document.getElementById("lvl-ace")) document.getElementById("lvl-ace").value = aceTarget;
  updateHighscoreUI(); popups = []; particles = [];

  if (cloudLvl) { pegs = JSON.parse(JSON.stringify(cloudLvl.pegs)); }
  else if (num <= 5) { pegs = buildPresetLevel(num); }
  else {
    pegs = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) {
      let color = (r + c) % 4 === 0 ? "orange" : (r === 2 && c === 4) ? "purple" : (r === 3 && c === 2) ? "green" : (r === 3 && c === 6) ? "red" : "blue";
      pegs.push({ x: 160 + c * 60 + (r % 2) * 30, y: 160 + r * 55, r: 12, w: 36, h: 18, color, shape: theme.style === "slides" ? "rect" : "circle", hit: false });
    }
  }
  initialPegCount = pegs.filter(p => p.color !== "stone").length;
  checkLevelStatus();
}

function checkLevelStatus() {
  if (levelFinished) return;
  const orangeLeft = pegs.filter(p => p.color === "orange" && !p.hit).length;
  if (document.getElementById("orange-left")) document.getElementById("orange-left").innerText = orangeLeft;
  if (balls.length > 0 || initialPegCount === 0) return;

  if (orangeLeft === 0) {
    levelFinished = true; score += ballsLeft * 1000;
    if (document.getElementById("score")) document.getElementById("score").innerText = score;
    const isAce = score >= aceTarget;
    saveHighscore(levelNum, score, isAce); playWinSound(isAce); showWinPopup(score, isAce);
  } else if (ballsLeft <= 0) { levelFinished = true; showLosePopup(orangeLeft); }
}

function exportLevel() { if (isAdmin && document.getElementById("level-code")) document.getElementById("level-code").value = JSON.stringify(pegs); }
function importLevel() {
  if (!isAdmin || !document.getElementById("level-code")) return;
  try { pegs = JSON.parse(document.getElementById("level-code").value); score = 0; ballsLeft = 10; levelFinished = false; initialPegCount = pegs.filter(p => p.color !== "stone").length; checkLevelStatus(); }
  catch (e) { addPopup(400, 300, "Ongeldige code!", "#e11d48", true); }
}
