function buildPresetLevel(num) {
  const list = [], add = (x, y, color, shape = "circle") => list.push({ x, y, r: 12, w: 38, h: 18, color, shape, hit: false });
  if (num === 1) { // De Dubbele Kroon
    for (let r = 0; r < 6; r++) for (let c = 0; c <= r; c++) add(400 - r * 32 + c * 64, 150 + r * 50, r === 0 ? "purple" : (r === 4 && c === 1) ? "green" : (r === 4 && c === 3) ? "red" : (r + c) % 2 === 0 ? "orange" : "blue");
    add(160, 260, "stone", "rect"); add(640, 260, "stone", "rect");
  } else if (num === 2) { // De Dubbele Sluis
    for (let i = 0; i < 5; i++) { add(170 + i * 38, 200 + i * 22, "stone", "rect"); add(630 - i * 38, 200 + i * 22, "stone", "rect"); }
    for (let c = 0; c < 8; c++) { add(235 + c * 46, 360, c % 2 === 0 ? "orange" : "blue"); add(260 + c * 40, 420, c % 3 === 0 ? "orange" : "blue", "rect"); }
    add(400, 175, "purple"); add(120, 310, "green"); add(680, 310, "red");
  } else if (num === 3) { // De Gouden Glijbanen
    for (let i = 0; i < 8; i++) { add(135 + i * 38, 190 + i * 19, i % 3 === 0 ? "orange" : "blue", "rect"); add(665 - i * 38, 250 + i * 19, i % 3 === 1 ? "orange" : "blue", "rect"); }
    add(400, 150, "purple"); add(210, 430, "green"); add(590, 430, "red");
  } else if (num === 4) { // De Zilveren Vesting
    for (let i = 0; i < 8; i++) add(267 + i * 38, 215, "stone", "rect");
    for (let i = 0; i < 5; i++) { add(267, 235 + i * 20, "stone", "rect"); add(533, 235 + i * 20, "stone", "rect"); }
    for (let c = 0; c < 5; c++) { add(320 + c * 40, 275, "orange"); add(320 + c * 40, 325, "blue", "rect"); }
    add(150, 270, "green"); add(650, 270, "red"); add(400, 165, "purple");
  } else if (num === 5) { // Het Spinnenweb
    [90, 155, 220].forEach((rad, ring) => {
      for (let a = 0; a < 10; a++) {
        const ang = (a / 10) * Math.PI * 2;
        add(400 + Math.cos(ang) * rad, 310 + Math.sin(ang) * (rad * 0.75), (ring + a) % 4 === 0 ? "orange" : "blue", ring === 1 ? "rect" : "circle");
      }
    });
    add(400, 310, "purple"); add(130, 190, "green"); add(670, 190, "red");
  } else { // Dynamische Kathedraal (Level 6+)
    for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) {
      if ((r === 2 || r === 3) && (c === 2 || c === 7)) { add(150 + c * 55, 155 + r * 52, "stone", "rect"); continue; }
      let col = (r + c) % 4 === 0 ? "orange" : (r === 1 && c === 5) ? "purple" : (r === 4 && c === 2) ? "green" : (r === 4 && c === 7) ? "red" : "blue";
      add(150 + c * 55 + (r % 2) * 20, 155 + r * 52, col, r % 3 === 1 ? "rect" : "circle");
    }
  }
  return list;
}

function loadLevel(num) {
  closeModals();
  levelNum = num; score = 0; ballsLeft = 10; levelFinished = false; feverMode = false; feverTimer = 0;
  unlockedPowerups = []; activePowerups = [];
  const theme = getTheme(), cloudLvl = typeof CLOUD_LEVELS !== "undefined" ? CLOUD_LEVELS[num] : null;
  aceTarget = cloudLvl ? cloudLvl.ace_target : (9000 + num * 1800);

  const hudLvl = document.getElementById("hud-lvl");
  if (hudLvl) hudLvl.innerText = `Lvl ${levelNum} • ${cloudLvl ? cloudLvl.title : theme.name}`;
  if (document.getElementById("ace-target")) document.getElementById("ace-target").innerText = aceTarget.toLocaleString("nl-NL");
  if (document.getElementById("lvl-title")) document.getElementById("lvl-title").value = cloudLvl ? cloudLvl.title : `Level ${num}`;
  if (document.getElementById("lvl-ace")) document.getElementById("lvl-ace").value = aceTarget;
  popups = []; particles = [];
  pegs = cloudLvl ? JSON.parse(JSON.stringify(cloudLvl.pegs)) : buildPresetLevel(num);
  initialPegCount = pegs.filter(p => p.color !== "stone").length;
  checkLevelStatus();
}

function checkLevelStatus() {
  if (levelFinished) return;
  const orangeLeft = pegs.filter(p => p.color === "orange" && !p.hit).length;
  if (document.getElementById("orange-left")) document.getElementById("orange-left").innerText = orangeLeft;

  if (orangeLeft === 0 && initialPegCount > 0 && !feverMode) {
    feverMode = true; shakeTime = 18;
    addPopup(400, 260, "🔥 FEVER FINALE! 🔥", "#f43f5e", 25000);
    playWinSound(true);
  }
  if (feverMode && balls.length === 0 && ballsLeft <= 0) {
    levelFinished = true;
    const isAce = score >= aceTarget;
    saveHighscore(levelNum, score, isAce);
    showWinPopup(score, isAce);
  } else if (!feverMode && balls.length === 0 && ballsLeft <= 0) {
    levelFinished = true;
    showLosePopup(orangeLeft);
  }
}
