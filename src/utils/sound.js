// Trình phát nhạc "Happy Birthday" bằng Web Audio API (chạy offline, không cần file MP3)
class BirthdayAudio {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timerIds = [];
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playNote(freq, duration, startTime, volume = 0.14) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.92);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  playMelody() {
    this.init();
    this.stopMelody();
    this.isPlaying = true;

    // Nốt nhạc Happy Birthday (tần số Hz, thời lượng giây)
    const notes = [
      [261.63, 0.3], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [349.23, 0.5], [329.63, 0.9],
      [261.63, 0.3], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [392.00, 0.5], [349.23, 0.9],
      [261.63, 0.3], [261.63, 0.2], [523.25, 0.5], [440.00, 0.5], [349.23, 0.5], [329.63, 0.5], [293.66, 0.8],
      [466.16, 0.3], [466.16, 0.2], [440.00, 0.5], [349.23, 0.5], [392.00, 0.5], [349.23, 1.0],
    ];

    const scheduleLoop = () => {
      if (!this.isPlaying || !this.ctx) return;
      let t = this.ctx.currentTime + 0.05;
      let totalDuration = 0;

      for (const [freq, dur] of notes) {
        this.playNote(freq, dur, t);
        t += dur;
        totalDuration += dur;
      }

      const id = setTimeout(() => {
        if (this.isPlaying) scheduleLoop();
      }, (totalDuration + 0.8) * 1000);
      this.timerIds.push(id);
    };

    scheduleLoop();
  }

  stopMelody() {
    this.isPlaying = false;
    this.timerIds.forEach((id) => clearTimeout(id));
    this.timerIds = [];
  }

  playPop() {
    this.init();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(120, t + 0.12);
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.12);
  }
}

export const birthdayAudio = new BirthdayAudio();
