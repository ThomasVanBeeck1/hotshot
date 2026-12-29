const FEVER_VALUES = [1000, 2000, 3000, 4000, 5000];

function getLaunchParams() {
  const targetY = Math.max(15, mouse.y);
  const dx = mouse.x - 400, dy = targetY - 30;
  const speed = Math.min(18, Math.max(7.5, Math.hypot(dx, dy) / 23));
  return { angle: Math.atan2(dy, dx), speed };
}

function shootBall(forcedAngle = null, forcedSpeed = null) {
  if (!gameStarted || (!feverMode && balls.length > 0) || ballsLeft <= 0 || levelFinished) return;
  ballsLeft--; comboCount = 0;
  playTone(240, "sine", 0.1);

  activePowerups = feverMode ? [] : [...unlockedPowerups];
  unlockedPowerups = [];
  if (activePowerups.includes("trampoline")) bucket.trampolineHits = 3;

  const { angle, speed } = forcedAngle !== null ? { angle: forcedAngle, speed: forcedSpeed } : getLaunchParams();
  const count = activePowerups.includes("multiball") ? 2 : 1;

  for (let i = 0; i < count; i++) {
    const spread = (i - (count - 1) / 2) * 0.14;
    balls.push({
      x: 400, y: 30, vx: Math.cos(angle + spread) * speed,
      vy: Math.sin(angle + spread) * speed, r: 8, wallBounces: 0, hasHitPeg: false, lastHitPos: null, trail: []
    });
  }
}

function updatePhysics() {
  if (!gameStarted || levelFinished) return;
  if (feverMode && ballsLeft > 0) {
    feverTimer++;
    if (feverTimer % 28 === 0) shootBall(0.35 + Math.random() * 2.44, 11 + Math.random() * 5);
  }
  const hadBalls = balls.length > 0;
  const lastOrange = pegs.filter(p => p.color === "orange" && !p.hit);
  timeScale = (!feverMode && lastOrange.length === 1 && balls.some(b => Math.hypot(b.x - lastOrange[0].x, b.y - lastOrange[0].y) < 95)) ? 0.28 : 1;

  bucket.angle += 0.025 * timeScale;
  bucket.x = 400 + Math.sin(bucket.angle) * 320;
  if (shakeTime > 0) shakeTime--;

  pegs.forEach(p => { if (p.hit) p.fadeTimer = (p.fadeTimer ?? 60) - 1; });
  pegs = pegs.filter(p => !p.hit || p.fadeTimer > 0);
  popups.forEach(p => { p.y += p.vy; p.alpha -= 0.015; }); popups = popups.filter(p => p.alpha > 0);
  particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life -= 0.03; }); particles = particles.filter(p => p.life > 0);

  const SUB_STEPS = 8;
  for (let i = balls.length - 1; i >= 0; i--) {
    let b = balls[i];
    for (let s = 0; s < SUB_STEPS; s++) {
      b.vy += (gravity * timeScale) / SUB_STEPS;
      b.x += (b.vx * timeScale) / SUB_STEPS;
      b.y += (b.vy * timeScale) / SUB_STEPS;
      if (b.x <= b.r) { b.x = b.r + 0.5; b.vx = Math.abs(b.vx) * 0.9; if (!b.hasHitPeg) b.wallBounces++; playTone(180, "square", 0.05); }
      else if (b.x >= canvas.width - b.r) { b.x = canvas.width - b.r - 0.5; b.vx = -Math.abs(b.vx) * 0.9; if (!b.hasHitPeg) b.wallBounces++; playTone(180, "square", 0.05); }
      resolveBallCollisions(b);
    }
    b.trail = b.trail || []; b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 12) b.trail.shift();

    if (feverMode && b.y + b.r >= 550) {
      const slot = Math.min(4, Math.max(0, Math.floor(b.x / 160)));
      const bonus = FEVER_VALUES[slot];
      score += bonus; addPopup(b.x, 535, `+${bonus.toLocaleString("nl-NL")}!`, "#f59e0b", bonus); playBankshotSound();
      balls.splice(i, 1); continue;
    } else if (!feverMode && b.y + b.r >= bucket.y && b.y - b.r <= bucket.y + bucket.h &&
        b.x >= bucket.x - bucket.w / 2 && b.x <= bucket.x + bucket.w / 2 && b.vy > 0) {
      if (bucket.trampolineHits > 0) { b.vy = -Math.abs(b.vy) * 1.08; bucket.trampolineHits--; playTone(320, "triangle", 0.12); }
      else { ballsLeft++; addPopup(bucket.x, bucket.y - 10, "+1 BAL!", "#10b981", 10000); playBucketSound(); balls.splice(i, 1); continue; }
    }
    if (b.y - b.r > canvas.height) balls.splice(i, 1);
  }
  if (hadBalls && balls.length === 0 && !feverMode) relocatePurplePeg();
  if (balls.length === 0) checkLevelStatus();
  if (document.getElementById("score")) document.getElementById("score").innerText = score.toLocaleString("nl-NL");
}

function resolveBallCollisions(b) {
  const pierce = activePowerups.includes("fireball");
  for (let p of pegs) {
    if (pierce && p.hit) continue;
    const isStone = p.color === "stone";
    const checkR = (pierce && !isStone) ? 48 : b.r; // Stenen gebruiken altijd de echte bal-straal (b.r)

    if (p.shape === "circle") {
      let dx = b.x - p.x, dy = b.y - p.y, dist = Math.hypot(dx, dy);
      if (dist < checkR + p.r) {
        if (!pierce || isStone) {
          let nx = dx / dist, ny = dy / dist, dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 2 * dot * nx) * 0.9; b.vy = (b.vy - 2 * dot * ny) * 0.9;
          b.x = p.x + nx * (b.r + p.r + 0.5); b.y = p.y + ny * (b.r + p.r + 0.5);
        }
        registerHit(b, p);
      }
    } else {
      let cx = Math.max(p.x - p.w / 2, Math.min(b.x, p.x + p.w / 2)), cy = Math.max(p.y - p.h / 2, Math.min(b.y, p.y + p.h / 2));
      let dx = b.x - cx, dy = b.y - cy, dist = Math.hypot(dx, dy);
      if (dist < checkR) {
        if (!pierce || isStone) {
          if (Math.abs(dx) > Math.abs(dy)) { b.vx = (dx >= 0 ? 1 : -1) * Math.abs(b.vx) * 0.9; b.x = dx >= 0 ? p.x + p.w / 2 + b.r + 0.5 : p.x - p.w / 2 - b.r - 0.5; }
          else { b.vy = (dy >= 0 ? 1 : -1) * Math.abs(b.vy) * 0.65; b.y = dy >= 0 ? p.y + p.h / 2 + b.r + 0.5 : p.y - p.h / 2 - b.r - 0.5; }
        }
        registerHit(b, p);
      }
    }
  }
}
function checkPegCollisions() {}
