const TOTAL_LEVELS = 30;

function closeModals() {
  ["win-overlay", "lose-overlay", "menu-overlay"].forEach(id => document.getElementById(id).classList.add("hidden"));
}

function openLevelMenu() {
  closeModals();
  const scores = JSON.parse(localStorage.getItem("hotshot_scores") || "{}");
  const unlockedMax = Math.max(1, ...Object.keys(scores).map(Number)) + (Object.keys(scores).length ? 1 : 0);
  const grid = document.getElementById("level-grid");
  grid.innerHTML = "";

  for (let i = 1; i <= TOTAL_LEVELS; i++) {
    const btn = document.createElement("button");
    btn.className = "lvl-btn";
    const info = scores[i];
    btn.disabled = i > unlockedMax && !isAdmin;
    btn.innerHTML = btn.disabled ? `🔒 ${i}` : `<strong>${i}</strong><br>${info?.ace ? "⭐" : info ? "✓" : "○"}`;
    btn.onclick = () => { closeModals(); loadLevel(i); };
    grid.appendChild(btn);
  }
  document.getElementById("menu-overlay").classList.remove("hidden");
}

function showWinPopup(finalScore, isAce) {
  document.getElementById("win-title").innerText = isAce ? "⭐ ACE SCORE BEHAALD!" : `Level ${levelNum} Gehaald!`;
  document.getElementById("win-sub").innerText = `ACE Doel: ${aceTarget} punten`;
  const el = document.getElementById("win-score");
  el.innerText = "0";
  document.getElementById("win-overlay").classList.remove("hidden");

  let current = 0, step = Math.max(25, Math.ceil(finalScore / 45));
  const timer = setInterval(() => {
    current += step;
    if (current >= finalScore) { el.innerText = finalScore.toLocaleString("nl-NL"); clearInterval(timer); }
    else el.innerText = current.toLocaleString("nl-NL");
  }, 20);
}

function showLosePopup(orangeLeft) {
  document.getElementById("lose-sub").innerText = `Net niet! Je miste nog ${orangeLeft} oranje doel${orangeLeft === 1 ? "" : "en"}.`;
  document.getElementById("lose-overlay").classList.remove("hidden");
}
