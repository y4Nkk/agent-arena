let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(frequency, duration, type = "sine", volume = 0.1) {
  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch {
    // Audio not supported
  }
}

export function playSendSound() {
  playTone(880, 0.08, "sine", 0.08);
  setTimeout(() => playTone(1100, 0.06, "sine", 0.05), 50);
}

export function playReceiveSound() {
  playTone(660, 0.1, "sine", 0.08);
  setTimeout(() => playTone(880, 0.08, "sine", 0.06), 80);
  setTimeout(() => playTone(1046, 0.12, "sine", 0.04), 150);
}
