const WEEKLY_LEVELS = { 1: null };

function loadLevel(num) {
  closeModals();
  levelNum = num; score = 0; ballsLeft = 10; aceTarget = 8000 + num * 1500;
  const theme = getTheme();
  document.getElementById("theme-badge").innerText = `Level ${levelNum} • ${theme.name}`;
  document.getElementById("ace-target").innerText = aceTarget;
  document.getElementById("balls-left").innerText = ballsLeft;
  updateHighscoreUI(); pegs = []; popups = []; particles = [];

  if (WEEKLY_LEVELS[num]) { pegs = JSON.parse(JSON.stringify(WEEKLY_LEVELS[num])); return; }

  if (theme.style === "slides") {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 12; c++) {
        let color = (r + c) % 5 === 0 ? "orange" : (r === 2 && c === 6) ? "green" : "blue";
        pegs.push({ x: 180 + c * 36, y: 180 + r * 75 + c * 6, r: 12, w: 36, h: 18, color, shape: "rect", hit: false });
      }
    }
  } else {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 9; c++) {
        let color = (r + c) % 4 === 0 ? "orange" : (r === 2 && c === 4) ? "purple" : (r === 3 && c === 2) ? "green" : "blue";
        let shape = (theme.style === "mixed" && r % 2 === 1) ? "rect" : "circle";
        pegs.push({ x: 160 + c * 60 + (r % 2) * 30, y: 160 + r * 55, r: 12, w: 36, h: 18, color, shape, hit: false });
      }
    }
  }
}

function checkLevelStatus() {
  const orangeLeft = pegs.filter(p => p.color === "orange" && !p.hit).length;
  document.getElementById("orange-left").innerText = orangeLeft;
  if (balls.length > 0 || pegs.length === 0) return;

  if (orangeLeft === 0) {
    score += ballsLeft * 1000;
    const isAce = score >= aceTarget;
    saveHighscore(levelNum, score, isAce);
    playWinSound(isAce);
    showWinPopup(score, isAce);
  } else if (ballsLeft <= 0) {
    showLosePopup(orangeLeft);
  }
}

function exportLevel() { if (isAdmin) document.getElementById("level-code").value = JSON.stringify(pegs); }
function importLevel() {
  if (!isAdmin) return;
  try { pegs = JSON.parse(document.getElementById("level-code").value); score = 0; ballsLeft = 10; }
  catch (e) { addPopup(400, 300, "Ongeldige code!", "#e11d48", true); }
}
