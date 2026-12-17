/** Chiptune blips made on the fly: no audio files to download. */

const TUNES = {
  move: [[440, 0.04]],
  open: [[392, 0.06], [523, 0.06], [659, 0.1]],
  close: [[523, 0.06], [392, 0.08]],
  jump: [[330, 0.05], [494, 0.08]],
  pickup: [[784, 0.06], [1047, 0.14]],
  bark: [[220, 0.05], [165, 0.07]],
  win: [[523, 0.09], [659, 0.09], [784, 0.09], [1047, 0.24]],
} satisfies Record<string, [number, number][]>;

export type SoundName = keyof typeof TUNES;

let audio: AudioContext | null = null;

export function playSound(name: SoundName) {
  audio ??= new AudioContext();
  void audio.resume();
  let at = audio.currentTime + 0.01;
  for (const [freq, len] of TUNES[name]) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.035, at);
    gain.gain.exponentialRampToValueAtTime(0.0005, at + len);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + len);
    at += len;
  }
}
