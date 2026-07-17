const Notes = [261.63, 329.63, 392, 523.25, 392, 329.63];

export class AudioManager {
	constructor(settings) {
		this.settings = settings;
		this.context = null;
		this.bgmTimer = null;
		this.noteIndex = 0;
	}

	unlock() {
		if (!this.context) {
			const AudioContext = window.AudioContext ?? window.webkitAudioContext;
			if (!AudioContext) {
				return;
			}
			this.context = new AudioContext();
		}
		if (this.context.state === "suspended") {
			this.context.resume();
		}
		if (this.settings.bgm) {
			this.startBgm();
		}
	}

	setSettings(settings) {
		this.settings = settings;
		if (settings.bgm) {
			this.startBgm();
		} else {
			this.stopBgm();
		}
	}

	tone(frequency, duration, volume = 0.035, type = "sine", offset = 0) {
		if (!this.context) {
			return;
		}
		const start = this.context.currentTime + offset;
		const oscillator = this.context.createOscillator();
		const gain = this.context.createGain();
		oscillator.type = type;
		oscillator.frequency.setValueAtTime(frequency, start);
		gain.gain.setValueAtTime(0.0001, start);
		gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
		gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
		oscillator.connect(gain).connect(this.context.destination);
		oscillator.start(start);
		oscillator.stop(start + duration + 0.03);
	}

	play(name) {
		if (!this.settings.sfx) {
			return;
		}
		const sounds = {
			click: () => this.tone(440, 0.08, 0.025, "triangle"),
			flip: () => this.tone(130, 0.12, 0.04, "sine"),
			swap: () => this.tone(260, 0.07, 0.018, "triangle"),
			item: () => {
				this.tone(660, 0.12, 0.025, "sine");
				this.tone(990, 0.16, 0.02, "sine", 0.06);
			},
			correct: () => {
				this.tone(523.25, 0.18, 0.045, "triangle");
				this.tone(659.25, 0.2, 0.04, "triangle", 0.1);
				this.tone(783.99, 0.3, 0.035, "triangle", 0.2);
			},
			wrong: () => {
				this.tone(220, 0.22, 0.04, "sawtooth");
				this.tone(164.81, 0.35, 0.032, "sawtooth", 0.12);
			},
		};
		(sounds[name] ?? sounds.click)();
	}

	startBgm() {
		if (!this.context || this.bgmTimer || !this.settings.bgm) {
			return;
		}
		const playNote = () => {
			if (document.hidden || !this.settings.bgm) {
				return;
			}
			const note = Notes[this.noteIndex % Notes.length];
			this.noteIndex += 1;
			this.tone(note / 2, 0.38, 0.009, "sine");
			this.tone(note, 0.2, 0.005, "triangle", 0.03);
		};
		playNote();
		this.bgmTimer = window.setInterval(playNote, 460);
	}

	stopBgm() {
		if (this.bgmTimer) {
			window.clearInterval(this.bgmTimer);
			this.bgmTimer = null;
		}
	}
}
