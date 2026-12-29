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

function drawAimArrow() {
  const { angle, speed } = getLaunchParams(), powerPct = (speed - 7) / 10;
  let px = 400, py = 30, pvx = Math.cos(angle) * speed, pvy = Math.sin(angle) * speed;
  const dots = Math.round(12 + powerPct * 14);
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
  const t = getTheme(), g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, t.bgTop); g.addColorStop(1, t.bgBot); ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (timeScale < 1) { ctx.fillStyle = "rgba(251, 146, 60, 0.14)"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  if (balls.length === 0 && !(isAdmin && document.getElementById("editor-mode").checked)) drawAimArrow();

  ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.arc(400, 30, 14, 0, Math.PI * 2); ctx.fill();
  for (let p of pegs) {
    ctx.fillStyle = p.hit ? "#fff" : COLORS[p.color]; ctx.beginPath();
    if (p.shape === "circle") ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    else ctx.roundRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 5);
    ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.stroke();
  }

  ctx.fillStyle = bucket.trampolineHits > 0 ? "#10b981" : "#e11d48";
  ctx.beginPath(); ctx.moveTo(bucket.x - bucket.w / 2, bucket.y); ctx.lineTo(bucket.x + bucket.w / 2, bucket.y);
  ctx.lineTo(bucket.x + bucket.w * 0.36, bucket.y + bucket.h); ctx.lineTo(bucket.x - bucket.w * 0.36, bucket.y + bucket.h); ctx.fill();

  particles.forEach(pt => { ctx.globalAlpha = pt.life; ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2); ctx.fill(); });
  ctx.globalAlpha = 1;
  for (let b of balls) { ctx.fillStyle = "#eab308"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
  popups.forEach(p => { ctx.globalAlpha = Math.max(0, p.alpha); ctx.fillStyle = p.color; ctx.font = p.big ? "bold 18px sans-serif" : "bold 13px sans-serif"; ctx.textAlign = "center"; ctx.fillText(p.text, p.x, p.y); ctx.globalAlpha = 1; });
  ctx.restore();
}

function loop() {
  if (!(isAdmin && document.getElementById("editor-mode").checked)) { updatePhysics(); checkPegCollisions(); }
  draw(); requestAnimationFrame(loop);
}
const startLvl = Number(new URLSearchParams(window.location.search).get("lvl")) || 1;
loadLevel(startLvl);
loop();

