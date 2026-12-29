const PALETTE = {
  blue:   { light: "#bae6fd", main: "#0284c7", dark: "#0369a1", glow: "#38bdf8" },
  orange: { light: "#fed7aa", main: "#f97316", dark: "#c2410c", glow: "#fb923c" },
  purple: { light: "#f3e8ff", main: "#a855f7", dark: "#6b21a8", glow: "#c084fc" },
  green:  { light: "#bbf7d0", main: "#22c55e", dark: "#15803d", glow: "#4ade80" },
  red:    { light: "#fecdd3", main: "#f43f5e", dark: "#be123c", glow: "#fb7185" },
  stone:  { light: "#cbd5e1", main: "#64748b", dark: "#334155", glow: "#94a3b8" }
};

function drawCannon() {
  const { angle } = getLaunchParams();
  ctx.save(); ctx.translate(400, 30); ctx.rotate(angle);
  const barrel = ctx.createLinearGradient(0, -10, 0, 10);
  barrel.addColorStop(0, "#94a3b8"); barrel.addColorStop(0.5, "#475569"); barrel.addColorStop(1, "#1e293b");
  ctx.fillStyle = barrel; ctx.beginPath(); ctx.roundRect(0, -9, 34, 18, 4); ctx.fill();
  ctx.restore();

  const dome = ctx.createRadialGradient(394, 24, 2, 400, 30, 18);
  dome.addColorStop(0, "#cbd5e1"); dome.addColorStop(0.6, "#475569"); dome.addColorStop(1, "#0f172a");
  ctx.fillStyle = dome; ctx.beginPath(); ctx.arc(400, 30, 17, 0, Math.PI * 2); ctx.fill();
}

function drawGlossyPeg(p) {
  const pal = PALETTE[p.color] || PALETTE.blue;
  ctx.save();
  ctx.globalAlpha = p.hit ? Math.max(0, (p.fadeTimer ?? 60) / 60) : 1;
  ctx.shadowColor = p.hit ? pal.glow : "rgba(15, 23, 42, 0.3)";
  ctx.shadowBlur = p.hit ? 18 : 7; ctx.shadowOffsetY = p.hit ? 0 : 4;

  if (p.shape === "circle") {
    ctx.fillStyle = p.color === "orange" || p.color === "purple" ? "#fde047" : "#e2e8f0";
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 1.5, 0, Math.PI * 2); ctx.fill();

    const grad = ctx.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.35, 1, p.x, p.y, p.r);
    grad.addColorStop(0, p.hit ? "#ffffff" : pal.light);
    grad.addColorStop(0.55, p.hit ? pal.light : pal.main); grad.addColorStop(1, pal.dark);
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(p.x, p.y, p.r - 0.5, 0, Math.PI * 2); ctx.fill();

    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.62, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath(); ctx.ellipse(p.x - p.r * 0.32, p.y - p.r * 0.32, p.r * 0.32, p.r * 0.16, -0.7, 0, Math.PI * 2); ctx.fill();
  } else {
    const x = p.x - p.w / 2, y = p.y - p.h / 2;
    const grad = ctx.createLinearGradient(x, y, x, y + p.h);
    grad.addColorStop(0, p.hit ? "#ffffff" : pal.light); grad.addColorStop(0.5, p.hit ? pal.light : pal.main); grad.addColorStop(1, pal.dark);
    ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(x, y, p.w, p.h, 7); ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = p.color === "orange" ? "#fef08a" : "rgba(255,255,255,0.65)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(x + 1, y + 1, p.w - 2, p.h - 2, 6); ctx.stroke();
  }
  ctx.restore();
}

function drawGlossyBall(b) {
  const skin = typeof activeSkin !== "undefined" ? activeSkin : { core: "#fde047", mid: "#eab308", edge: "#a16207", trail: "rgba(250,204,21,0.4)" };
  if (b.trail && b.trail.length > 1) {
    b.trail.forEach((pt, idx) => {
      const ratio = idx / b.trail.length;
      ctx.fillStyle = skin.trail; ctx.globalAlpha = ratio * 0.6;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, b.r * ratio, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  ctx.save(); ctx.shadowColor = "rgba(15, 23, 42, 0.35)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  const grad = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.35, 1, b.x, b.y, b.r);
  grad.addColorStop(0, skin.core); grad.addColorStop(0.55, skin.mid); grad.addColorStop(1, skin.edge);
  ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.beginPath(); ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.28, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function draw3DBucket() {
  const x = bucket.x, y = bucket.y, w = bucket.w, h = bucket.h, isTramp = bucket.trampolineHits > 0;
  ctx.save(); ctx.shadowColor = "rgba(15, 23, 42, 0.3)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  const grad = ctx.createLinearGradient(x - w / 2, y, x + w / 2, y);
  grad.addColorStop(0, isTramp ? "#059669" : "#be123c"); grad.addColorStop(0.5, isTramp ? "#34d399" : "#fb7185"); grad.addColorStop(1, isTramp ? "#047857" : "#9f1239");
  ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w * 0.36, y + h); ctx.lineTo(x - w * 0.36, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = isTramp ? "#a7f3d0" : "#ffe4e6"; ctx.beginPath(); ctx.roundRect(x - w / 2 - 4, y - 4, w + 8, 8, 4); ctx.fill();
  ctx.restore();
}
