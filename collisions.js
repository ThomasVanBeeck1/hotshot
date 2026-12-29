function resolveBallCollisions(b) {
  const pierce = activePowerups.includes("fireball");
  for (let p of pegs) {
    if (pierce && p.hit) continue;
    const isStone = p.color === "stone";
    const checkR = (pierce && !isStone) ? 48 : b.r;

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
      let cx = Math.max(p.x - p.w / 2, Math.min(b.x, p.x + p.w / 2));
      let cy = Math.max(p.y - p.h / 2, Math.min(b.y, p.y + p.h / 2));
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

function getBoardMultiplier() {
  const active = pegs.filter(p => !p.hit && p.color !== "stone").length;
  const pct = initialPegCount > 0 ? 1 - active / initialPegCount : 0;
  return pct >= 0.85 ? 5 : pct >= 0.65 ? 3 : pct >= 0.4 ? 2 : pct >= 0.2 ? 1.5 : 1;
}

function relocatePurplePeg() {
  pegs.forEach(p => { if (!p.hit && p.color === "purple") p.color = "blue"; });
  const blues = pegs.filter(p => !p.hit && p.color === "blue");
  if (blues.length) blues[Math.floor(Math.random() * blues.length)].color = "purple";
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
      const rawBonus = peg.color === "orange" ? 5000 : peg.color === "purple" ? 20000 : 1000;
      const bonus = Math.round(rawBonus * getActivePerks().bankBonus);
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
