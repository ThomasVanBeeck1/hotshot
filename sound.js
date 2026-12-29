const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type = "sine", duration = 0.14, delay = 0) {
  if (!document.getElementById("sound-on")?.checked) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
  gain.gain.setValueAtTime(0.14, audioCtx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(audioCtx.currentTime + delay);
  osc.stop(audioCtx.currentTime + delay + duration);
}

function playPegSound(combo, isOrange) {
  const base = isOrange ? 440 : 330;
  playTone(base * Math.pow(1.06, Math.min(combo, 18)), "triangle", 0.16);
}

function playBankshotSound() {
  [523, 659, 784, 1046].forEach((f, i) => playTone(f, "sine", 0.18, i * 0.05));
}

function playBucketSound() {
  [440, 554, 659].forEach((f, i) => playTone(f, "triangle", 0.15, i * 0.06));
}

function playWinSound(isAce) {
  const notes = isAce ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
  notes.forEach((f, i) => playTone(f, "sine", 0.25, i * 0.09));
}
