// 使用 Web Audio API 產生輕快無外部依賴的兒童互動音效

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, startOffset: number, duration: number, type: OscillatorType = 'sine', volume = 0.14) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** 單格答對時的清脆提示音 */
export function playStepCorrectSound(): void {
  playTone(659.25, 0, 0.12, 'triangle', 0.14); // E5
}

/** 整題答對時的歡樂慶祝和弦 */
export function playSuccessChime(): void {
  playTone(523.25, 0.0, 0.14, 'triangle', 0.16); // C5
  playTone(659.25, 0.09, 0.14, 'triangle', 0.16); // E5
  playTone(783.99, 0.18, 0.16, 'triangle', 0.16); // G5
  playTone(1046.5, 0.28, 0.35, 'triangle', 0.18); // C6
}

/** 答錯時的輕柔提示音 */
export function playErrorBuzz(): void {
  playTone(220, 0.0, 0.12, 'sine', 0.13);
  playTone(185, 0.1, 0.18, 'sine', 0.13);
}
