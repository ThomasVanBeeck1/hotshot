// Vul hier de exacte bestandsnaam van je .jpg/.png op GitHub in:
const BG_FILES = ["weide.jpg", "", ""];
const BG_IMGS = BG_FILES.map(src => {
  if (!src) return null;
  const img = new Image(); img.src = src; return img;
});

document.querySelectorAll(".pu-select").forEach(cb => {
  cb.onchange = () => { if (document.querySelectorAll(".pu-select:checked").length > 2) cb.checked = false; };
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
  if (e.button !== 0) return; updatePointer(e.clientX, e.clientY);
  if (isAdmin && document.getElementById("editor-mode").checked) { isDragging = true; lastDragPos = { ...mouse }; placeBrushAt(mouse.x, mouse.y); }
  else shootBall();
});
canvas.addEventListener("mousemove", e => {
  updatePointer(e.clientX, e.clientY);
  if (isDragging && isAdmin && document.getElementById("editor-mode").checked && Math.hypot(mouse.x - lastDragPos.x, mouse.y - lastDragPos.y) >= 34) {
    placeBrushAt(mouse.x, mouse.y); lastDragPos = { ...mouse };
  }
});
window.addEventListener("mouseup", () => isDragging = false);
canvas.addEventListener("touchstart", e => { e.preventDefault(); updatePointer(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
canvas.addEventListener("touchmove", e => { e.preventDefault(); updatePointer(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
canvas.addEventListener("touchend", e => { e.preventDefault(); shootBall(); }, { passive: false });
canvas.addEventListener("contextmenu", e => { e.preventDefault(); if (isAdmin && document.getElementById("editor-mode").checked) pegs = pegs.filter(p => Math.hypot(p.x - mouse.x, p.y - mouse.y) > 22); });

function drawScoreMeter() {
  const active = pegs.filter(p => !p.hit && p.color !== "stone").length;
  const pct = initialPegCount > 0 ? Math.min(1, Math.max(0, 1 - active / initialPegCount)) : 0;
  const x = 18, y = 110, w = 18, h = 360;
  ctx.fillStyle = "rgba(15, 23, 42, 0.12)"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill();
  const fillH = h * pct;
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, "#38bdf8"); grad.addColorStop(0.5, "#f59e0b"); grad.addColorStop(1, "#f43f5e");
  ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(x, y + h - fillH, w, fillH, 9); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
  ctx.fillText(`x${getBoardMultiplier()}`, x + w / 2, y - 10);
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
  const bgImg = BG_IMGS[idx];
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
  } else {
    const t = getTheme(), g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, t.bgTop); g.addColorStop(1, t.bgBot); ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (timeScale < 1) { ctx.fillStyle = "rgba(251, 146, 60, 0.14)"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  drawScoreMeter();
  if (balls.length === 0 && !levelFinished && !(isAdmin && document.getElementById("editor-mode").checked)) drawAimArrow();

  ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.arc(400, 30, 14, 0, Math.PI * 2); ctx.fill();
  for (let p of pegs) drawGlossyPeg(p);
  draw3DBucket();
  particles.forEach(pt => { ctx.globalAlpha = pt.life; ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2); ctx.fill(); });
  ctx.globalAlpha = 1;
  for (let b of balls) drawGlossyBall(b);
  popups.forEach(p => { ctx.globalAlpha = Math.max(0, p.alpha); ctx.fillStyle = p.color; ctx.font = p.big ? "bold 18px sans-serif" : "bold 13px sans-serif"; ctx.textAlign = "center"; ctx.fillText(p.text, p.x, p.y); ctx.globalAlpha = 1; });
  ctx.restore();
}

function loop() {
  if (!(isAdmin && document.getElementById("editor-mode").checked)) { updatePhysics(); checkPegCollisions(); }
  draw(); requestAnimationFrame(loop);
}
const startLvl = Number(new URLSearchParams(window.location.search).get("lvl")) || 1;
loadLevel(startLvl); loop();
