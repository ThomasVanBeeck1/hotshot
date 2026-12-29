function getLaunchParams() {
  const targetY = Math.max(15, mouse.y);
  const dx = mouse.x - 400, dy = targetY - 30;
  const speed = Math.min(17, Math.max(7, Math.hypot(dx, dy) / 24));
  return { angle: Math.atan2(dy, dx), speed };
}

function shootBall() {

if (!gameStarted || balls.length > 0 || ballsLeft <= 0 || levelFinished) return;
  if (balls.length > 0 || ballsLeft <= 0 || levelFinished) return;
  document.querySelectorAll(".pu-select").forEach(cb => cb.disabled = true);

  ballsLeft--; comboCount = 0;
  document.getElementById("balls-left").innerText = ballsLeft;
  playTone(220, "sine", 0.1);

  activePowerup = unlockedPowerup; unlockedPowerup = null;
  document.getElementById("active-pu").innerText = "Volgende: Geen";
  if (activePowerup === "trampoline") bucket.trampolineHits = 3;

  const { angle, speed } = getLaunchParams();
  const count = activePowerup === "multiball" ? 2 : 1;

  for (let i = 0; i < count; i++) {
    const spread = (i - (count - 1) / 2) * 0.14;
    balls.push({
      x: 400, y: 30, vx: Math.cos(angle + spread) * speed,
      vy: Math.sin(angle + spread) * speed, r: 8, wallBounces: 0, hasHitPeg: false, lastHitPos: null
    });
  }
}

function updatePhysics() {
  if (levelFinished) return;
  const hadBalls = balls.length > 0;
  const lastOrange = pegs.filter(p => p.color === "orange" && !p.hit);
  timeScale = (lastOrange.length === 1 && balls.some(b => Math.hypot(b.x - lastOrange[0].x, b.y - lastOrange[0].y) < 95)) ? 0.28 : 1;

  bucket.angle += 0.025 * timeScale;
  bucket.x = 400 + Math.sin(bucket.angle) * 320;
  if (shakeTime > 0) shakeTime--;

  // Laat geraakte pegs na 1 seconde (60 frames) vervagen en verdwijnen
  pegs.forEach(p => { if (p.hit) p.fadeTimer = (p.fadeTimer ?? 60) - 1; });
  pegs = pegs.filter(p => !p.hit || p.fadeTimer > 0);

  popups.forEach(p => { p.y += p.vy; p.alpha -= 0.016; }); popups = popups.filter(p => p.alpha > 0);
  particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life -= 0.03; }); particles = particles.filter(p => p.life > 0);

  for (let i = balls.length - 1; i >= 0; i--) {
    let b = balls[i];
    b.vy += gravity * timeScale; b.x += b.vx * timeScale; b.y += b.vy * timeScale;

    if (b.x - b.r < 0 || b.x + b.r > canvas.width) {
      b.x = b.x - b.r < 0 ? b.r : canvas.width - b.r;
      b.vx *= -0.85;
      if (!b.hasHitPeg) b.wallBounces++;
      playTone(180, "square", 0.06);
    }
    if (b.y + b.r >= bucket.y && b.y - b.r <= bucket.y + bucket.h &&
        b.x >= bucket.x - bucket.w / 2 && b.x <= bucket.x + bucket.w / 2 && b.vy > 0) {
      if (bucket.trampolineHits > 0) { b.vy = -Math.abs(b.vy) * 1.05; bucket.trampolineHits--; playTone(300, "triangle", 0.12); }
      else { ballsLeft++; document.getElementById("balls-left").innerText = ballsLeft; addPopup(bucket.x, bucket.y - 10, "+1 BAL!", "#10b981", true); playBucketSound(); balls.splice(i, 1); continue; }
    }
    if (b.y - b.r > canvas.height) balls.splice(i, 1);
  }
  if (hadBalls && balls.length === 0) {
    relocatePurplePeg(); // Nieuwe paarse peg verschijnt pas als volgende bal klaarstaat
      }
  if (balls.length === 0) {
    checkLevelStatus();    
  }

      b.trail = b.trail || [];
    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 12) b.trail.shift();

  document.getElementById("score").innerText = score;
}

function checkPegCollisions() {
  for (let b of balls) {
    for (let p of pegs) {
      if (p.shape === "circle") {
        let dx = b.x - p.x, dy = b.y - p.y, dist = Math.hypot(dx, dy);
        if (dist < b.r + p.r) {
          let nx = dx / dist, ny = dy / dist, dot = b.vx * nx + b.vy * ny;
          b.vx = (b.vx - 2 * dot * nx) * 0.85; b.vy = (b.vy - 2 * dot * ny) * 0.85;
          b.x = p.x + nx * (b.r + p.r); b.y = p.y + ny * (b.r + p.r);
          registerHit(b, p);
        }
      } else {
        let cx = Math.max(p.x - p.w / 2, Math.min(b.x, p.x + p.w / 2));
        let cy = Math.max(p.y - p.h / 2, Math.min(b.y, p.y + p.h / 2));
        let dx = b.x - cx, dy = b.y - cy;
        if (Math.hypot(dx, dy) < b.r) {
          if (Math.abs(dx) > Math.abs(dy)) b.vx *= -0.85;
          else { b.vy *= -0.55; b.y = dy < 0 ? p.y - p.h / 2 - b.r : p.y + p.h / 2 + b.r; }
          registerHit(b, p);
        }
      }
    }
  }
}
