const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type = "sine", duration = 0.14, delay = 0, vol = 0.14) {
  if (!document.getElementById("sound-on")?.checked) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const t = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(t); osc.stop(t + duration);
}

function playPegSound(combo, isOrange) {
  const base = isOrange ? 440 : 330;
  playTone(base * Math.pow(1.06, Math.min(combo, 20)), "triangle", 0.16);
}

function playHeartbeat() {
  playTone(65, "sine", 0.18, 0, 0.25);
  playTone(55, "sine", 0.22, 0.16, 0.2);
}

function playBankshotSound() {
  [523, 659, 784, 1046].forEach((f, i) => playTone(f, "sine", 0.18, i * 0.05));
}

function playBucketSound() {
  [440, 554, 659].forEach((f, i) => playTone(f, "triangle", 0.15, i * 0.06));
}

function playWinSound(isAce) {
  const notes = isAce ? [523, 659, 784, 1046, 1318, 1568] : [523, 659, 784];
  notes.forEach((f, i) => playTone(f, "sine", 0.26, i * 0.08));
}
