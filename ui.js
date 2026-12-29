function closeModals() {
  ["welcome-overlay", "vault-overlay", "win-overlay", "lose-overlay", "menu-overlay"].forEach(id => document.getElementById(id).classList.add("hidden"));
}


function openLevelMenu() {
  closeModals();
  document.getElementById("menu-overlay").classList.remove("hidden");
  drawJourneyMap();
}

function showWinPopup(finalScore, isAce) {
  const starTxt = isAce ? "⭐⭐⭐ ACE KROON!" : "⭐⭐☆ Level Gehaald!";
  document.getElementById("win-title").innerText = `${selectedAvatar.icon} ${starTxt}`;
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
  document.getElementById("lose-sub").innerText = `Net niet, ${selectedAvatar.icon}! Nog ${orangeLeft} oranje doel${orangeLeft === 1 ? "" : "en"} over.`;
  document.getElementById("lose-overlay").classList.remove("hidden");
}
