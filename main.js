window.BG_FILES = ["weide.jpg", "", ""];
window.BG_IMGS = window.BG_FILES.map(src => {
  if (!src) return null;
  const img = new Image(); img.onerror = () => { img.failed = true; }; img.src = src; return img;
});

function updatePointer(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  mouse.x = (clientX - rect.left) * (canvas.width / rect.width);
  mouse.y = (clientY - rect.top) * (canvas.height / rect.height);
}
function placeBrushAt(x, y) {
  const [color, shape] = document.getElementById("brush-type").value.split("-");
  pegs.push({ x, y, r: 12, w: 36, h: 18, color, shape, hit: false });
}

canvas.addEventListener("mousedown", e => {
  if (e.button !== 0 || !gameStarted) return; updatePointer(e.clientX, e.clientY);
  if (isAdmin && document.getElementById("editor-mode")?.checked) { isDragging = true; lastDragPos = { ...mouse }; placeBrushAt(mouse.x, mouse.y); }
  else shootBall();
});
canvas.addEventListener("mousemove", e => {
  updatePointer(e.clientX, e.clientY);
  if (isDragging && isAdmin && document.getElementById("editor-mode")?.checked && Math.hypot(mouse.x - lastDragPos.x, mouse.y - lastDragPos.y) >= 34) {
    placeBrushAt(mouse.x, mouse.y); lastDragPos = { ...mouse };
  }
});
window.addEventListener("mouseup", () => isDragging = false);
canvas.addEventListener("touchstart", e => { e.preventDefault(); updatePointer(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
canvas.addEventListener("touchmove", e => { e.preventDefault(); updatePointer(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
canvas.addEventListener("touchend", e => { e.preventDefault(); shootBall(); }, { passive: false });
canvas.addEventListener("contextmenu", e => { e.preventDefault(); if (isAdmin && document.getElementById("editor-mode")?.checked) pegs = pegs.filter(p => Math.hypot(p.x - mouse.x, p.y - mouse.y) > 22); });

function drawHUD() {
  const active = pegs.filter(p => !p.hit && p.color !== "stone").length;
  const pct = initialPegCount > 0 ? Math.min(1, Math.max(0, 1 - active / initialPegCount)) : 0;

  // Power-up Box Linksboven (los van het kanon)
  ctx.fillStyle = "rgba(15, 23, 42, 0.78)"; ctx.beginPath(); ctx.roundRect(12, 12, 165, 88, 12); ctx.fill();
  ctx.fillStyle = "#94a3b8"; ctx.font = "bold 10px sans-serif"; ctx.textAlign = "left";
  ctx.fillText(`${selectedAvatar.icon} POWER-UPS`, 22, 28);
  const icons = { fireball: "🔥 Vuurbal", trampoline: "🟢 Trampoline", multiball: "⚡ Multiball", bomb: "💥 Explosie" };
  [chosenPowerups[0], chosenPowerups[1]].forEach((puId, i) => {
    const y = 48 + i * 24, isAct = activePowerups.includes(puId), isRdy = unlockedPowerups.includes(puId);
    ctx.fillStyle = isAct ? "#f97316" : isRdy ? "#22c55e" : "#e2e8f0";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(`${i === 0 ? "🟢" : "🔴"} ${icons[puId] || "-"}`, 22, y);
    if (isAct || isRdy) ctx.fillText(isAct ? "ACTIEF" : "KLAAR", 125, y);
  });

  // Multiplier balk links
  ctx.fillStyle = "rgba(15, 23, 42, 0.14)"; ctx.beginPath(); ctx.roundRect(18, 130, 18, 330, 9); ctx.fill();
  const grad = ctx.createLinearGradient(0, 460, 0, 130);
  grad.addColorStop(0, "#38bdf8"); grad.addColorStop(0.5, "#f59e0b"); grad.addColorStop(1, "#f43f5e");
  ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(18, 460 - 330 * pct, 18, 330 * pct, 9); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center"; ctx.fillText(`x${getBoardMultiplier()}`, 27, 120);

  // Ballenkoker rechts
  ctx.fillStyle = "rgba(15, 23, 42, 0.14)"; ctx.beginPath(); ctx.roundRect(762, 120, 22, 230, 11); ctx.fill();
  for (let i = 0; i < Math.min(ballsLeft, 10); i++) drawGlossyBall({ x: 773, y: 335 - i * 21, r: 7 });

  // Doel-banner rechtsboven
  if (typeof levelGoalText !== "undefined" && levelGoalText) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)"; ctx.beginPath(); ctx.roundRect(555, 12, 230, 32, 10); ctx.fill();
    ctx.fillStyle = "#fde047"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(levelGoalText, 670, 32);
  }
}

function draw() {
  ctx.save();
  if (shakeTime > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
  if (zoomTarget && zoomScale > 1.01) {
    ctx.translate(400, 300); ctx.scale(zoomScale, zoomScale);
    ctx.translate(-400 - (zoomTarget.x - 400) * 0.35, -300 - (zoomTarget.y - 300) * 0.35);
  }
  const idx = Math.floor((levelNum - 1) / 10) % THEMES.length, bgImg = window.BG_IMGS?.[idx];
  if (bgImg && bgImg.complete && !bgImg.failed && bgImg.naturalWidth > 0) ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
  else { const t = getTheme(), g = ctx.createLinearGradient(0, 0, 0, canvas.height); g.addColorStop(0, t.bgTop); g.addColorStop(1, t.bgBot); ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height); }

  if (!gameStarted) { ctx.restore(); return; }
  if (timeScale < 1) { ctx.fillStyle = "rgba(251, 146, 60, 0.14)"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  drawHUD();
  if (balls.length === 0 && !levelFinished && !(isAdmin && document.getElementById("editor-mode")?.checked)) drawAimGuide();
  drawCannon();
  for (let p of pegs) drawGlossyPeg(p);
  draw3DBucket();
  particles.forEach(pt => { ctx.globalAlpha = pt.life; ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2); ctx.fill(); });
  ctx.globalAlpha = 1;
  for (let b of balls) drawGlossyBall(b);
  popups.forEach(p => {
    ctx.globalAlpha = Math.max(0, p.alpha); ctx.font = `900 ${p.size || 14}px 'Segoe UI', sans-serif`; ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 3; ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y); ctx.globalAlpha = 1;
  });
  ctx.restore();
  if (flashAlpha > 0) { ctx.fillStyle = `rgba(255,255,255,${flashAlpha})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
}

function loop() {
  if (gameStarted && !(isAdmin && document.getElementById("editor-mode")?.checked)) updatePhysics();
  draw(); requestAnimationFrame(loop);
}
fetchCloudLevels().then(() => { openWelcome(); loop(); });
