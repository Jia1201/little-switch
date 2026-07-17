import { AudioManager } from "./audio.js";
import { calculateReward, createShuffleSequence, getStars, retimeAnimation } from "./core.js";
import { Height, Renderer, Width } from "./draw.js";
import { getLevel } from "./levels.js";
import { createProgressStore } from "./progress.js";

function loadImage(source) {
	return new Promise((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = reject;
		image.src = source;
	});
}

function slotPositions(cupCount) {
	const spacing = Math.min(100, 342 / (cupCount - 1));
	const start = (Width - spacing * (cupCount - 1)) / 2;
	return Array.from({ length: cupCount }, (_, index) => start + index * spacing);
}

function easeInOut(value) {
	return 0.5 - Math.cos(Math.PI * value) / 2;
}

class GameApp {
	constructor(renderer) {
		this.renderer = renderer;
		this.progressStore = createProgressStore(window.localStorage);
		this.progress = this.progressStore.load();
		this.audio = new AudioManager(this.progress.settings);
		this.screen = "home";
		this.screenStarted = performance.now();
		this.settingsReturn = "home";
		this.combo = 0;
		this.run = null;
		this.toast = null;
		this.frame = this.frame.bind(this);
	}

	start() {
		this.bindInput();
		requestAnimationFrame(this.frame);
	}

	bindInput() {
		const canvas = this.renderer.canvas;
		canvas.addEventListener("pointerdown", (event) => {
			event.preventDefault();
			this.audio.unlock();
			const bounds = canvas.getBoundingClientRect();
			const x = ((event.clientX - bounds.left) / bounds.width) * Width;
			const y = ((event.clientY - bounds.top) / bounds.height) * Height;
			this.handleAction(this.renderer.hitTest(x, y), performance.now());
		});
		window.addEventListener("keydown", (event) => {
			if (event.key === "Escape" && this.screen === "game") {
				this.togglePause(performance.now());
			}
		});
		document.addEventListener("visibilitychange", () => {
			if (document.hidden && this.screen === "game" && !this.run.paused && this.run.phase !== "reveal") {
				this.pause(performance.now());
			}
		});
	}

	frame(now) {
		this.update(now);
		this.renderer.draw(this, now);
		requestAnimationFrame(this.frame);
	}

	setScreen(screen, now = performance.now()) {
		this.screen = screen;
		this.screenStarted = now;
	}

	showToast(message, now = performance.now()) {
		this.toast = { message, until: now + 1200 };
	}

	startLevel(id, now = performance.now()) {
		const level = getLevel(id);
		const positions = slotPositions(level.cupCount);
		const sequence = createShuffleSequence({
			cupCount: level.cupCount,
			swapCount: level.swapCount,
			initialTarget: 0,
		});
		const sleightIndexes = new Set();
		for (let index = 0; index < level.sleightCount; index += 1) {
			sleightIndexes.add(Math.max(1, Math.floor(((index + 1) * sequence.length) / (level.sleightCount + 1))));
		}
		this.run = {
			level,
			phase: "intro",
			phaseStarted: now,
			cups: positions.map((x, index) => ({ id: index, slot: index, x, arc: 0 })),
			sequence,
			swapIndex: 0,
			activeSwap: null,
			sleightIndexes,
			sleightUntil: 0,
			fakeGemId: Math.min(1, level.cupCount - 1),
			pickDeadline: Infinity,
			chosenId: null,
			correct: false,
			revealStarted: 0,
			highlightUntil: 0,
			eliminated: new Set(),
			usedItems: new Set(),
			speedFactor: 1,
			paused: false,
			pausedAt: 0,
			result: null,
		};
		this.setScreen("game", now);
	}

	update(now) {
		if (this.screen !== "game" || !this.run || this.run.paused) {
			return;
		}
		const run = this.run;
		const elapsed = now - run.phaseStarted;
		if (run.phase === "intro" && elapsed >= 1450) {
			this.enterPhase("show", now);
		} else if (run.phase === "show" && elapsed >= run.level.showTime * 1000) {
			this.audio.play("flip");
			this.enterPhase("setup", now);
		} else if (run.phase === "setup" && elapsed >= 680) {
			this.enterPhase("shuffle", now);
		} else if (run.phase === "shuffle") {
			this.updateShuffle(now);
		} else if (run.phase === "pick" && now >= run.pickDeadline) {
			this.resolvePick(-1, now);
		} else if (run.phase === "reveal" && elapsed >= 1950) {
			this.setScreen("result", now);
		}
	}

	enterPhase(phase, now) {
		this.run.phase = phase;
		this.run.phaseStarted = now;
		if (phase === "pick") {
			this.run.pickDeadline = this.run.level.pickTime > 0 ? now + this.run.level.pickTime * 1000 : Infinity;
		}
	}

	updateShuffle(now) {
		const run = this.run;
		if (!run.activeSwap && run.swapIndex >= run.sequence.length) {
			this.enterPhase("pick", now);
			return;
		}

		if (!run.activeSwap) {
			const [slotA, slotB] = run.sequence[run.swapIndex];
			const cupA = run.cups.find((cup) => cup.slot === slotA);
			const cupB = run.cups.find((cup) => cup.slot === slotB);
			run.activeSwap = {
				cupA,
				cupB,
				slotA,
				slotB,
				startA: cupA.x,
				startB: cupB.x,
				started: now,
				duration: (620 / run.level.speed) * run.speedFactor,
			};
			if (run.sleightIndexes.has(run.swapIndex)) {
				run.sleightUntil = now + 520;
			}
		}

		const swap = run.activeSwap;
		const progress = Math.min(1, (now - swap.started) / swap.duration);
		const eased = easeInOut(progress);
		swap.cupA.x = swap.startA + (swap.startB - swap.startA) * eased;
		swap.cupB.x = swap.startB + (swap.startA - swap.startB) * eased;
		swap.cupA.arc = -Math.sin(progress * Math.PI) * 12;
		swap.cupB.arc = Math.sin(progress * Math.PI) * 7;
		if (progress < 1) {
			return;
		}

		swap.cupA.x = swap.startB;
		swap.cupB.x = swap.startA;
		swap.cupA.arc = 0;
		swap.cupB.arc = 0;
		swap.cupA.slot = swap.slotB;
		swap.cupB.slot = swap.slotA;
		run.swapIndex += 1;
		run.activeSwap = null;
		this.audio.play("swap");
	}

	resolvePick(chosenId, now) {
		const run = this.run;
		if (run.phase !== "pick") {
			return;
		}
		const won = chosenId === 0;
		const withinTime = run.level.pickTime === 0 || now <= run.pickDeadline;
		if (won) {
			this.combo += 1;
		} else {
			this.combo = 0;
		}
		const stars = getStars({ won, withinTime, revived: false });
		const reward = won
			? calculateReward({
				difficulty: run.level.difficulty,
				combo: this.combo,
				baseCoins: run.level.baseCoins,
				stars,
				revived: false,
			})
			: { score: 0, coins: 0 };
		run.chosenId = chosenId;
		run.correct = won;
		run.revealStarted = now;
		run.result = { won, stars, ...reward, combo: this.combo };
		this.enterPhase("reveal", now);
		if (won) {
			this.progress = this.progressStore.completeLevel(run.level.id, {
				stars,
				score: reward.score,
				coins: reward.coins,
				combo: this.combo,
			});
		}
		this.audio.play(won ? "correct" : "wrong");
		if (this.progress.settings.vibration && navigator.vibrate) {
			navigator.vibrate(won ? 45 : [70, 45, 90]);
		}
	}

	useItem(item, now) {
		const run = this.run;
		if (run.usedItems.size >= 2) {
			this.showToast("每关最多使用两个道具", now);
			return;
		}
		if ((this.progress.inventory[item] ?? 0) <= 0) {
			this.showToast("道具数量不足", now);
			return;
		}
		if (item === "slow" && !["show", "setup", "shuffle"].includes(run.phase)) {
			this.showToast("慢动作要在交换结束前使用", now);
			return;
		}
		if (item === "eliminate" && run.phase !== "pick") {
			this.showToast("请选择阶段再使用二选一", now);
			return;
		}
		if (item === "reveal" && !["shuffle", "pick"].includes(run.phase)) {
			this.showToast("交换开始后才能使用透视镜", now);
			return;
		}
		if (!this.progressStore.changeItem(item, -1)) {
			return;
		}
		run.usedItems.add(item);
		if (item === "reveal") {
			run.highlightUntil = now + 900;
		} else if (item === "slow") {
			run.speedFactor = 1.55;
			if (run.activeSwap) {
				const nextDuration = run.activeSwap.duration * 1.55;
				run.activeSwap.started = retimeAnimation(
					run.activeSwap.started,
					run.activeSwap.duration,
					nextDuration,
					now,
				);
				run.activeSwap.duration = nextDuration;
			}
		} else {
			const wrongCups = run.cups.filter((cup) => cup.id !== 0);
			wrongCups.sort(() => Math.random() - 0.5).slice(0, 2).forEach((cup) => run.eliminated.add(cup.id));
		}
		this.progress = this.progressStore.load();
		this.audio.play("item");
	}

	pause(now) {
		this.run.paused = true;
		this.run.pausedAt = now;
	}

	resume(now) {
		const run = this.run;
		const shift = now - run.pausedAt;
		run.phaseStarted += shift;
		if (Number.isFinite(run.pickDeadline)) run.pickDeadline += shift;
		if (run.activeSwap) run.activeSwap.started += shift;
		if (run.highlightUntil > run.pausedAt) run.highlightUntil += shift;
		if (run.sleightUntil > run.pausedAt) run.sleightUntil += shift;
		run.paused = false;
	}

	togglePause(now) {
		if (!this.run || this.run.phase === "reveal") return;
		if (this.run.paused) this.resume(now);
		else this.pause(now);
	}

	buyItem(item, now) {
		const costs = { reveal: 50, slow: 40, eliminate: 60 };
		if (!this.progressStore.spendCoins(costs[item])) {
			this.showToast("金币不足", now);
			return;
		}
		this.progressStore.changeItem(item, 1);
		this.progress = this.progressStore.load();
		this.audio.play("item");
		this.showToast("道具已放入行囊", now);
	}

	toggleSetting(key) {
		const settings = { ...this.progress.settings, [key]: !this.progress.settings[key] };
		this.progress = this.progressStore.updateSettings(settings);
		this.audio.setSettings(this.progress.settings);
	}

	handleAction(action, now) {
		if (!action) return;
		this.audio.play("click");

		if (this.screen === "game" && this.run.paused) {
			if (action === "pause-continue") this.resume(now);
			if (action === "pause-retry") this.startLevel(this.run.level.id, now);
			if (action === "pause-home") this.setScreen("home", now);
			return;
		}

		if (action === "home-start") this.startLevel(this.progress.unlockedLevel, now);
		else if (action === "home-levels") this.setScreen("levels", now);
		else if (action === "home-store") this.setScreen("store", now);
		else if (action === "home-settings") {
			this.settingsReturn = "home";
			this.setScreen("settings", now);
		} else if (action === "levels-back" || action === "store-back") this.setScreen("home", now);
		else if (action === "settings-back") this.setScreen(this.settingsReturn, now);
		else if (action.startsWith("level-")) this.startLevel(Number(action.slice(6)), now);
		else if (action.startsWith("buy-")) this.buyItem(action.slice(4), now);
		else if (action.startsWith("toggle-")) this.toggleSetting(action.slice(7));
		else if (action === "game-pause") this.togglePause(now);
		else if (action.startsWith("cup-")) this.resolvePick(Number(action.slice(4)), now);
		else if (action.startsWith("item-")) this.useItem(action.slice(5), now);
		else if (action === "result-next") this.startLevel(this.run.level.id + 1, now);
		else if (action === "result-retry") this.startLevel(this.run.level.id, now);
		else if (action === "result-levels") this.setScreen("levels", now);
		else if (action === "result-home") this.setScreen("home", now);
	}
}

async function bootstrap() {
	const loading = document.querySelector("#loading");
	try {
		const [background, magician] = await Promise.all([
			loadImage("./assets/stage-background.png"),
			loadImage("./assets/magician.png"),
		]);
		const renderer = new Renderer(document.querySelector("#game"), { background, magician });
		const app = new GameApp(renderer);
		loading.classList.add("hidden");
		app.start();
	} catch (error) {
		loading.textContent = "舞台素材加载失败，请刷新重试";
		console.error(error);
	}
}

bootstrap();
