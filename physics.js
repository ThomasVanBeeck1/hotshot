const FEVER_VALUES = [1000, 5000, 10000, 25000, 50000];

function getLaunchParams() {
  const dy = Math.max(15, mouse.y) - 30, dx = mouse.x - 400;
  return { angle: Math.atan2(dy, dx), speed: Math.min(18, Math.max(7.5, Math.hypot(dx, dy) / 23)) };
}

function shootBall(forcedAngle = null, forcedSpeed = null) {
  if (!gameStarted || (!feverMode && balls.length > 0) || ballsLeft <= 0 || levelFinished) return;
  ballsLeft--; comboCount = 0; cannonRecoil = 10; playTone(240, "sine", 0.1);
  activePowerups = feverMode ? [] : [...unlockedPowerups]; unlockedPowerups = [];
  if (activePowerups.includes("trampoline")) bucket.trampolineHits = 3;

  const { angle, speed } = forcedAngle !== null ? { angle: forcedAngle, speed: forcedSpeed } : getLaunchParams();
  const count = activePowerups.includes("multiball") ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const spread = (i - (count - 1) / 2) * 0.14;
    balls.push({ x: 400, y: 30, vx: Math.cos(angle + spread) * speed, vy: Math.sin(angle + spread) * speed, r: 8, wallBounces: 0, hasHitPeg: false, lastHitPos: null, trail: [] });
  }
}

function resolveBallCollisions(b) {
  const pierce = activePowerups.includes("fireball");
  for (let p of pegs) {
    if (pierce && p.hit) continue;
    const isStone = p.color === "stone", checkR = (pierce && !isStone) ? 48 : b.r;
    if (p.shape === "circle") {
      let dx = b.x - p.x, dy = b.y - p.y, dist = Math.hypot(dx, dy) || 0.01;
      if (dist < checkR + p.r) {
        if (!pierce || isStone) {
          let nx = dx / dist, ny = dy / dist, dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 2 * dot * nx) * 0.9; b.vy = (b.vy - 2 * dot * ny) * 0.9;
          b.x = p.x + nx * (b.r + p.r + 0.5); b.y = p.y + ny * (b.r + p.r + 0.5);
        }
        registerHit(b, p);
      }
    } else {
      const ang = p.angle || 0, cos = Math.cos(-ang), sin = Math.sin(-ang);
      const lx = (b.x - p.x) * cos - (b.y - p.y) * sin, ly = (b.x - p.x) * sin + (b.y - p.y) * cos;
      const cx = Math.max(-p.w / 2, Math.min(lx, p.w / 2)), cy = Math.max(-p.h / 2, Math.min(ly, p.h / 2));
      const dx = lx - cx, dy = ly - cy;
      if (Math.hypot(dx, dy) < checkR) {
        if (!pierce || isStone) {
          let lvx = b.vx * cos - b.vy * sin, lvy = b.vx * sin + b.vy * cos, nlx = lx, nly = ly;
          if (Math.abs(dx) > Math.abs(dy)) { lvx = (dx >= 0 ? 1 : -1) * Math.abs(lvx) * 0.9; nlx = (dx >= 0 ? 1 : -1) * (p.w / 2 + b.r + 0.5); }
          else { lvy = (dy >= 0 ? 1 : -1) * Math.abs(lvy) * 0.75; nly = (dy >= 0 ? 1 : -1) * (p.h / 2 + b.r + 0.5); }
          const c2 = Math.cos(ang), s2 = Math.sin(ang);
          b.vx = lvx * c2 - lvy * s2; b.vy = lvx * s2 + lvy * c2;
          b.x = p.x + nlx * c2 - nly * s2; b.y = p.y + nlx * s2 + nly * c2;
        }
        registerHit(b, p);
      }
    }
  }
}

function updatePhysics() {
  if (!gameStarted || levelFinished) return;
  if (cannonRecoil > 0) cannonRecoil *= 0.82;
  if (flashAlpha > 0) flashAlpha = Math.max(0, flashAlpha - 0.04);
  if (shakeTime > 0) shakeTime--;
  if (feverMode && ballsLeft > 0 && ++feverTimer % 26 === 0) shootBall(0.35 + Math.random() * 2.44, 11 + Math.random() * 5);

  const hadBalls = balls.length > 0, lastOrange = pegs.filter(p => p.color === "orange" && !p.hit);
  const nearLast = !feverMode && lastOrange.length === 1 && balls.some(b => Math.hypot(b.x - lastOrange[0].x, b.y - lastOrange[0].y) < 105);
  timeScale = nearLast ? 0.26 : 1; zoomTarget = nearLast ? lastOrange[0] : null;
  zoomScale += ((nearLast ? 1.38 : 1) - zoomScale) * 0.1;
  if (nearLast && ++heartbeatTimer % 28 === 0) playHeartbeat();

  bucket.w = 115 * getActivePerks().wideBucket;
  bucket.angle += 0.025 * timeScale; bucket.x = 400 + Math.sin(bucket.angle) * (380 - bucket.w / 2);
  pegs.forEach(p => { if (p.hit) p.fadeTimer = (p.fadeTimer ?? 60) - 1; }); pegs = pegs.filter(p => !p.hit || p.fadeTimer > 0);
  popups.forEach(p => { p.y += p.vy; p.alpha -= 0.015; }); popups = popups.filter(p => p.alpha > 0);
  particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life -= 0.03; }); particles = particles.filter(p => p.life > 0);

  for (let i = balls.length - 1; i >= 0; i--) {
    let b = balls[i];
    for (let s = 0; s < 8; s++) {
      b.vy += (gravity * timeScale) / 8; b.x += (b.vx * timeScale) / 8; b.y += (b.vy * timeScale) / 8;
      if (b.x <= b.r || b.x >= canvas.width - b.r) {
        b.x = b.x <= b.r ? b.r + 0.5 : canvas.width - b.r - 0.5;
        b.vx = (b.x < 400 ? 1 : -1) * Math.abs(b.vx) * 0.9;
        if (!b.hasHitPeg) b.wallBounces++; playTone(180, "square", 0.05);
      }
      resolveBallCollisions(b);
    }
    b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 14) b.trail.shift();
    if (feverMode && b.y + b.r >= 550) {
      const bonus = FEVER_VALUES[Math.min(4, Math.max(0, Math.floor(b.x / 160)))];
      score += bonus; flashAlpha = bonus === 25000 ? 0.55 : 0.2;
      addPopup(b.x, 535, `+${bonus.toLocaleString("nl-NL")}!`, "#f59e0b", bonus); playBankshotSound();
      balls.splice(i, 1); continue;
    } else if (!feverMode && b.vy > 0 && b.y + b.r >= bucket.y && b.y - b.r <= bucket.y + bucket.h && Math.abs(b.x - bucket.x) <= bucket.w / 2) {
      if (bucket.trampolineHits > 0) { b.vy = -Math.abs(b.vy) * 1.08; bucket.trampolineHits--; playTone(320, "triangle", 0.12); }
      else { ballsLeft++; addPopup(bucket.x, bucket.y - 10, "+1 BAL!", "#10b981", 10000); playBucketSound(); balls.splice(i, 1); continue; }
    }
    if (b.y - b.r > canvas.height) balls.splice(i, 1);
  }
  if (hadBalls && balls.length === 0 && !feverMode && levelGoalType !== "purple") relocatePurplePeg();
  if (balls.length === 0) checkLevelStatus();
  if (document.getElementById("score")) document.getElementById("score").innerText = score.toLocaleString("nl-NL");
}

function registerHit(ball, peg) {
  if (peg.color === "stone") { playTone(140, "square", 0.08); spawnParticles(ball.x, ball.y, "#cbd5e1", 6); return; }
  const isCleanBank = !ball.hasHitPeg && ball.wallBounces > 0;
  const isLongShot = ball.lastHitPos && Math.hypot(peg.x - ball.lastHitPos.x, peg.y - ball.lastHitPos.y) >= canvas.width * 0.6;
  ball.hasHitPeg = true; ball.lastHitPos = { x: peg.x, y: peg.y };

  if (!peg.hit) {
    peg.hit = true; peg.fadeTimer = 60; comboCount++;
    const base = peg.color === "orange" ? 500 : peg.color === "purple" ? 2000 : 100;
    let pts = Math.round(base * getBoardMultiplier() * (1 + (comboCount - 1) * 0.25));
    spawnParticles(peg.x, peg.y, activePowerups.includes("fireball") ? "#f97316" : PALETTE[peg.color].glow, isCleanBank ? 28 : 14);

    if (isCleanBank) {
      const bonus = Math.round((peg.color === "orange" ? 5000 : peg.color === "purple" ? 20000 : 1000) * getActivePerks().bankBonus);
      pts += bonus; shakeTime = 14; flashAlpha = 0.3;
      addPopup(peg.x, peg.y - 26, `BANKSHOT! +${bonus}`, "#f43f5e", bonus); playBankshotSound();
    } else if (isLongShot) {
      pts += 2500; addPopup(peg.x, peg.y - 24, "LONG SHOT! +2500", "#8b5cf6", 5000); playBankshotSound();
    } else playPegSound(comboCount, peg.color === "orange");

    const bigCombo = comboCount >= 5 && comboCount % 5 === 0 ? ` 🔥 ${comboCount}x!` : "";
    addPopup(peg.x, peg.y, `+${pts.toLocaleString("nl-NL")}${bigCombo}`, bigCombo ? "#f43f5e" : "#0f172a", bigCombo ? pts * 2 : pts);

    if (peg.color === "green" || peg.color === "red") {
      const pu = peg.color === "green" ? chosenPowerups[0] : (chosenPowerups[1] || chosenPowerups[0]);
      if (pu && !unlockedPowerups.includes(pu)) { unlockedPowerups.push(pu); addPopup(peg.x, peg.y - 26, `⚡ ${pu.toUpperCase()} KLAAR!`, "#10b981", 9000); }
    }
    if (activePowerups.includes("bomb")) {
      shakeTime = 12;
      pegs.forEach(p => { if (!p.hit && p.color !== "stone" && Math.hypot(p.x - peg.x, p.y - peg.y) < 85) { p.hit = true; p.fadeTimer = 60; } });
    }
    score += pts;
  }
}
