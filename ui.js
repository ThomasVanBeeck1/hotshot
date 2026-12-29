const POWERUP_LIST = [
  { id: "fireball", icon: "🔥", name: "Vuurbal (Dwars door!)" },
  { id: "trampoline", icon: "🟢", name: "Trampoline (3x)" },
  { id: "multiball", icon: "⚡", name: "Multiball" },
  { id: "bomb", icon: "💥", name: "Explosie Peg" }
];
let chosenPowerups = ["fireball", "trampoline"];
let pendingLevelNum = 1;

function closeModals() {
  ["welcome-overlay", "prep-overlay", "vault-overlay", "win-overlay", "lose-overlay", "menu-overlay"].forEach(id => {
    document.getElementById(id)?.classList.add("hidden");
  });
}

function openLevelMenu() {
  gameStarted = false;
  closeModals();
  document.getElementById("game-hud").classList.add("hidden");
  document.getElementById("menu-overlay").classList.remove("hidden");
  drawJourneyMap();
}

function openPrepModal(lvl) {
  pendingLevelNum = lvl;
  gameStarted = false;
  closeModals();
  document.getElementById("game-hud").classList.add("hidden");
  const cloudLvl = typeof CLOUD_LEVELS !== "undefined" ? CLOUD_LEVELS[lvl] : null;
  const theme = THEMES[Math.floor((lvl - 1) / 10) % THEMES.length];
  document.getElementById("prep-title").innerText = `Level ${lvl} • ${cloudLvl ? cloudLvl.title : theme.name}`;
  document.getElementById("prep-sub").innerText = `ACE Doelscore: ${(cloudLvl ? cloudLvl.ace_target : 8000 + lvl * 1500).toLocaleString("nl-NL")}`;
  renderPowerupCards();
  renderLeaderboard(lvl);
  document.getElementById("prep-overlay").classList.remove("hidden");
}

function renderPowerupCards() {
  const box = document.getElementById("pu-cards");
  box.innerHTML = "";
  POWERUP_LIST.forEach(pu => {
    const idx = chosenPowerups.indexOf(pu.id);
    const btn = document.createElement("button");
    btn.className = "card-btn" + (idx !== -1 ? " active" : "");
    const tag = idx === 0 ? "🟢 Groene Peg" : idx === 1 ? "🔴 Rode Peg" : "Kies";
    btn.innerHTML = `<div>${pu.icon} ${pu.name}</div><small style="color:#2563eb;">${tag}</small>`;
    btn.onclick = () => {
      if (idx !== -1) chosenPowerups.splice(idx, 1);
      else if (chosenPowerups.length < 2) chosenPowerups.push(pu.id);
      renderPowerupCards();
    };
    box.appendChild(btn);
  });
}

function beginPreparedLevel() {
  closeModals();
  gameStarted = true;
  document.getElementById("game-hud").classList.remove("hidden");
  loadLevel(pendingLevelNum);
}

function backFromVault() {
  closeModals();
  if (gameStarted) document.getElementById("game-hud").classList.remove("hidden");
  else openWelcome();
}

function showWinPopup(finalScore, isAce) {
  gameStarted = false;
  document.getElementById("win-title").innerText = `${selectedAvatar.icon} ${isAce ? "⭐⭐⭐ ACE KROON!" : "⭐⭐☆ Level Gehaald!"}`;
  document.getElementById("win-sub").innerText = `ACE Doel: ${aceTarget.toLocaleString("nl-NL")} punten`;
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
  gameStarted = false;
  document.getElementById("lose-sub").innerText = `Net niet, ${selectedAvatar.icon}! Nog ${orangeLeft} oranje doel${orangeLeft === 1 ? "" : "en"} over.`;
  document.getElementById("lose-overlay").classList.remove("hidden");
}
