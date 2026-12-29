window.BG_FILES = ["weide.jpg", "", ""];
window.BG_IMGS = window.BG_FILES.map(src => {
  if (!src) return null;
  const img = new Image();
  img.onerror = () => { img.failed = true; };
  img.src = src;
  return img;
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
  ctx.fillStyle = "rgba(15, 23, 42, 0.14)"; ctx.beginPath(); ctx.roundRect(18, 120, 18, 340, 9); ctx.fill();
  const grad = ctx.createLinearGradient(0, 460, 0, 120);
  grad.addColorStop(0, "#38bdf8"); grad.addColorStop(0.5, "#f59e0b"); grad.addColorStop(1, "#f43f5e");
  ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(18, 460 - 340 * pct, 18, 340 * pct, 9); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center"; ctx.fillText(`x${getBoardMultiplier()}`, 27, 110);

  ctx.fillStyle = "rgba(15, 23, 42, 0.14)"; ctx.beginPath(); ctx.roundRect(762, 120, 22, 230, 11); ctx.fill();
  for (let i = 0; i < Math.min(ballsLeft, 10); i++) drawGlossyBall({ x: 773, y: 335 - i * 21, r: 7 });

  ctx.font = "28px sans-serif"; ctx.textAlign = "left"; ctx.fillText(selectedAvatar.icon, 20, 82);
}

function drawAimArrow() {
  const { angle, speed } = getLaunchParams(), powerPct = (speed - 7) / 10;
  let px = 400, py = 30, pvx = Math.cos(angle) * speed, pvy = Math.sin(angle) * speed;
  const dots = Math.round(6 + powerPct * 7);
  for (let s = 0; s < dots; s++) {
    pvy += gravity; px += pvx; py += pvy;
    if (px < 8 || px > canvas.width - 8) pvx *= -0.85;
    ctx.fillStyle = `hsl(${Math.round((1 - powerPct * (s / dots)) * 120)}, 85%, 45%)`;
    ctx.beginPath(); ctx.arc(px, py, 2.5 + powerPct * 2.5, 0, Math.PI * 2); ctx.fill();
  }
}

function draw() {
  ctx.save();
  if (shakeTime > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
  const idx = Math.floor((levelNum - 1) / 10) % THEMES.length;
  const bgImg = window.BG_IMGS ? window.BG_IMGS[idx] : null;
  if (bgImg && bgImg.complete && !bgImg.failed && bgImg.naturalWidth > 0) ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
  else {
    const t = getTheme(), g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, t.bgTop); g.addColorStop(1, t.bgBot); ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (!gameStarted) { ctx.restore(); return; }
  if (timeScale < 1) { ctx.fillStyle = "rgba(251, 146, 60, 0.14)"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  drawHUD();
  if (balls.length === 0 && !levelFinished && !(isAdmin && document.getElementById("editor-mode")?.checked)) drawAimArrow();
    // 4. Duidelijke Power-up Medaillons (Groen & Rood)
  const icons = { fireball: "🔥", trampoline: "🟢", multiball: "⚡", bomb: "💥" };
  [chosenPowerups[0], chosenPowerups[1]].forEach((puId, i) => {
    const mx = 310 + i * 180, my = 72, isReady = activePowerup === puId || unlockedPowerup === puId;
    ctx.fillStyle = isReady ? "#fef08a" : "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.arc(mx, my, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = i === 0 ? "#22c55e" : "#f43f5e"; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = "16px sans-serif"; ctx.textAlign = "center"; ctx.fillText(icons[puId] || "?", mx, my + 6);
  });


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
}

function loop() {
  if (gameStarted && !(isAdmin && document.getElementById("editor-mode")?.checked)) { updatePhysics(); checkPegCollisions(); }
  draw(); requestAnimationFrame(loop);
}
fetchCloudLevels().then(() => { openWelcome(); loop(); });
