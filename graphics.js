const PALETTE = {
  blue:   { light: "#bae6fd", main: "#0284c7", dark: "#0369a1", glow: "#38bdf8" },
  orange: { light: "#fed7aa", main: "#f97316", dark: "#c2410c", glow: "#fb923c" },
  purple: { light: "#f3e8ff", main: "#a855f7", dark: "#6b21a8", glow: "#c084fc" },
  green:  { light: "#bbf7d0", main: "#22c55e", dark: "#15803d", glow: "#4ade80" },
  red:    { light: "#fecdd3", main: "#f43f5e", dark: "#be123c", glow: "#fb7185" },
  stone:  { light: "#e2e8f0", main: "#64748b", dark: "#334155", glow: "#94a3b8" }
};

function drawAimGuide() {
  if (balls.length > 0 || feverMode || levelFinished || isAdmin) return;
  const { angle, speed } = getLaunchParams();
  const ratio = (speed - 7.5) / 10.5;
  ctx.fillStyle = ratio < 0.45 ? "#22c55e" : ratio < 0.8 ? "#f59e0b" : "#ef4444";
  let px = 400, py = 30, vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed;
  for (let i = 1; i <= 14; i++) {
    vy += gravity; px += vx; py += vy;
    if (px < 8 || px > 792) vx *= -0.9;
    ctx.globalAlpha = 1 - i / 15;
    ctx.beginPath(); ctx.arc(px, py, Math.max(2, 5 - i * 0.2), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawCannon() {
  const { angle } = getLaunchParams(), recoil = typeof cannonRecoil !== "undefined" ? cannonRecoil : 0;
  ctx.save(); ctx.translate(400, 30); ctx.rotate(angle);
  const barrel = ctx.createLinearGradient(0, -10, 0, 10);
  barrel.addColorStop(0, "#e2e8f0"); barrel.addColorStop(0.5, "#64748b"); barrel.addColorStop(1, "#1e293b");
  ctx.fillStyle = barrel; ctx.beginPath(); ctx.roundRect(-recoil, -9, 34, 18, 4); ctx.fill();
  ctx.restore();
  const dome = ctx.createRadialGradient(394, 24, 2, 400, 30, 18);
  dome.addColorStop(0, "#f8fafc"); dome.addColorStop(0.6, "#475569"); dome.addColorStop(1, "#0f172a");
  ctx.fillStyle = dome; ctx.beginPath(); ctx.arc(400, 30, 17, 0, Math.PI * 2); ctx.fill();
}

function drawGlossyPeg(p) {
  const pal = PALETTE[p.color] || PALETTE.blue;
  ctx.save(); ctx.globalAlpha = p.hit ? Math.max(0, (p.fadeTimer ?? 60) / 60) : 1;
  ctx.shadowColor = p.hit ? pal.glow : "rgba(15,23,42,0.32)"; ctx.shadowBlur = p.hit ? 18 : 7; ctx.shadowOffsetY = p.hit ? 0 : 4;
  if (p.shape === "circle") {
    ctx.fillStyle = (p.color === "orange" || p.color === "purple") ? "#fde047" : "#e2e8f0";
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 1.8, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.35, 1, p.x, p.y, p.r);
    g.addColorStop(0, p.hit ? "#fff" : pal.light); g.addColorStop(0.55, p.hit ? pal.light : pal.main); g.addColorStop(1, pal.dark);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r - 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.ellipse(p.x - p.r * 0.32, p.y - p.r * 0.32, p.r * 0.32, p.r * 0.16, -0.7, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.translate(p.x, p.y);
    if (p.angle) ctx.rotate(p.angle);
    const x = -p.w / 2, y = -p.h / 2;
    const g = ctx.createLinearGradient(x, y, x, y + p.h);
    g.addColorStop(0, p.hit ? "#fff" : pal.light); g.addColorStop(0.5, p.hit ? pal.light : pal.main); g.addColorStop(1, pal.dark);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, p.w, p.h, 7); ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath(); ctx.roundRect(x + 3, y + 2, p.w - 6, p.h * 0.35, 4); ctx.fill();
    ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.roundRect(x, y, p.w, p.h, 7); ctx.stroke();
  }
  ctx.restore();
}

function drawGlossyBall(b) {
  const isFire = typeof activePowerups !== "undefined" && activePowerups.includes("fireball") && balls.includes(b);
  const skin = isFire ? { core: "#fff7ed", mid: "#f97316", edge: "#dc2626", trail: "rgba(249,115,22,0.55)" }
    : (typeof activeSkin !== "undefined" ? activeSkin : { core: "#fde047", mid: "#eab308", edge: "#a16207", trail: "rgba(250,204,21,0.45)" });
  if (isFire) { ctx.fillStyle = "rgba(249,115,22,0.22)"; ctx.beginPath(); ctx.arc(b.x, b.y, 48, 0, Math.PI * 2); ctx.fill(); }
  (b.trail || []).forEach((pt, idx) => {
    const r = idx / b.trail.length; ctx.fillStyle = skin.trail; ctx.globalAlpha = r * 0.65;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, b.r * r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1; ctx.save(); ctx.shadowColor = isFire ? "#f97316" : "rgba(15,23,42,0.35)"; ctx.shadowBlur = isFire ? 16 : 8;
  const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.35, 1, b.x, b.y, b.r);
  g.addColorStop(0, skin.core); g.addColorStop(0.55, skin.mid); g.addColorStop(1, skin.edge);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

function draw3DBucket() {
  if (feverMode) {
    const cols = ["#38bdf8", "#a855f7", "#f59e0b", "#a855f7", "#38bdf8"];
    FEVER_VALUES.forEach((val, idx) => {
      ctx.fillStyle = cols[idx]; ctx.fillRect(idx * 160 + 2, 550, 156, 50);
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 3; ctx.strokeRect(idx * 160 + 2, 550, 156, 50);
      ctx.fillStyle = "#fff"; ctx.font = "bold 15px sans-serif"; ctx.textAlign = "center"; ctx.fillText(val.toLocaleString("nl-NL"), idx * 160 + 80, 580);
    });
    return;
  }
  const { x, y, w, h, trampolineHits } = bucket;
  if (trampolineHits > 0) {
    ctx.strokeStyle = "#475569"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 8, y + 6); ctx.lineTo(x - w / 2, y + h); ctx.moveTo(x + w / 2 - 8, y + 6); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
    ctx.fillStyle = "#10b981"; ctx.beginPath(); ctx.ellipse(x, y + 4, w / 2, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ecfdf5"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.fillText(`TRAMPOLINE (${trampolineHits}x)`, x, y + 25);
    return;
  }
  ctx.save(); ctx.shadowColor = "rgba(15,23,42,0.3)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  const g = ctx.createLinearGradient(x - w / 2, y, x + w / 2, y);
  g.addColorStop(0, "#be123c"); g.addColorStop(0.5, "#fb7185"); g.addColorStop(1, "#9f1239");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * 0.36, y + h); ctx.lineTo(x - w * 0.36, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe4e6"; ctx.beginPath(); ctx.roundRect(x - w / 2 - 4, y - 4, w + 8, 8, 4); ctx.fill(); ctx.restore();
}
