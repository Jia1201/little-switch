export const Width = 430;
export const Height = 820;

const Colors = {
	ink: "#241016",
	inkSoft: "#4f2b33",
	cream: "#fff5da",
	creamSoft: "#ead7ad",
	gold: "#f5c451",
	goldDark: "#9b5c19",
	teal: "#168c83",
	tealDark: "#07524f",
	burgundy: "#641f35",
	purple: "#6c36a4",
	red: "#c94a4a",
};

function clamp(value, min = 0, max = 1) {
	return Math.max(min, Math.min(max, value));
}

function roundedPath(ctx, x, y, width, height, radius) {
	const r = Math.min(radius, width / 2, height / 2);
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.arcTo(x + width, y, x + width, y + height, r);
	ctx.arcTo(x + width, y + height, x, y + height, r);
	ctx.arcTo(x, y + height, x, y, r);
	ctx.arcTo(x, y, x + width, y, r);
	ctx.closePath();
}

function fillRound(ctx, x, y, width, height, radius, fill, stroke, lineWidth = 1) {
	roundedPath(ctx, x, y, width, height, radius);
	ctx.fillStyle = fill;
	ctx.fill();
	if (stroke) {
		ctx.strokeStyle = stroke;
		ctx.lineWidth = lineWidth;
		ctx.stroke();
	}
}

function drawText(ctx, value, x, y, size, color = Colors.cream, align = "center", weight = 600) {
	ctx.font = `${weight} ${size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
	ctx.textAlign = align;
	ctx.textBaseline = "middle";
	ctx.fillStyle = color;
	ctx.fillText(value, x, y);
}

function starPath(ctx, x, y, outer, inner = outer * 0.46) {
	ctx.beginPath();
	for (let index = 0; index < 10; index += 1) {
		const angle = -Math.PI / 2 + (Math.PI * index) / 5;
		const radius = index % 2 === 0 ? outer : inner;
		const px = x + Math.cos(angle) * radius;
		const py = y + Math.sin(angle) * radius;
		if (index === 0) {
			ctx.moveTo(px, py);
		} else {
			ctx.lineTo(px, py);
		}
	}
	ctx.closePath();
}

function drawStar(ctx, x, y, radius, filled = true, alpha = 1) {
	ctx.save();
	ctx.globalAlpha = alpha;
	starPath(ctx, x, y, radius);
	ctx.fillStyle = filled ? Colors.gold : "#563d38";
	ctx.fill();
	ctx.strokeStyle = filled ? "#fff0a6" : "#89695c";
	ctx.lineWidth = 1.4;
	ctx.stroke();
	ctx.restore();
}

function drawCoin(ctx, x, y, radius = 10) {
	ctx.save();
	const gradient = ctx.createRadialGradient(x - 3, y - 4, 1, x, y, radius);
	gradient.addColorStop(0, "#fff5a3");
	gradient.addColorStop(0.55, Colors.gold);
	gradient.addColorStop(1, Colors.goldDark);
	ctx.fillStyle = gradient;
	ctx.beginPath();
	ctx.arc(x, y, radius, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "#ffe995";
	ctx.lineWidth = 1;
	ctx.stroke();
	drawText(ctx, "•", x, y - 1, radius * 1.4, "#a8671a", "center", 800);
	ctx.restore();
}

function drawGem(ctx, x, y, radius = 18, color = "blue", glow = 1) {
	ctx.save();
	ctx.shadowColor = color === "pink" ? "#ff7acb" : "#64d9ff";
	ctx.shadowBlur = 18 * glow;
	const main = color === "pink" ? "#f05cae" : "#2fb8df";
	const light = color === "pink" ? "#ffd0e9" : "#d5f9ff";
	ctx.beginPath();
	ctx.moveTo(x, y - radius);
	ctx.lineTo(x + radius * 0.82, y - radius * 0.25);
	ctx.lineTo(x + radius * 0.58, y + radius * 0.82);
	ctx.lineTo(x, y + radius * 1.12);
	ctx.lineTo(x - radius * 0.58, y + radius * 0.82);
	ctx.lineTo(x - radius * 0.82, y - radius * 0.25);
	ctx.closePath();
	const gradient = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
	gradient.addColorStop(0, light);
	gradient.addColorStop(0.35, main);
	gradient.addColorStop(1, color === "pink" ? "#8e246b" : "#13639b");
	ctx.fillStyle = gradient;
	ctx.fill();
	ctx.shadowBlur = 0;
	ctx.strokeStyle = light;
	ctx.lineWidth = 1.5;
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(x, y - radius);
	ctx.lineTo(x, y + radius * 1.1);
	ctx.moveTo(x - radius * 0.8, y - radius * 0.24);
	ctx.lineTo(x + radius * 0.8, y - radius * 0.24);
	ctx.strokeStyle = "rgb(255 255 255 / 38%)";
	ctx.stroke();
	ctx.restore();
}

function drawCup(ctx, x, y, width, alpha = 1, highlighted = false, eliminated = false) {
	const height = width * 1.2;
	ctx.save();
	ctx.globalAlpha = eliminated ? alpha * 0.28 : alpha;
	if (highlighted) {
		ctx.shadowColor = "#73f3dc";
		ctx.shadowBlur = 24;
	}
	const gradient = ctx.createLinearGradient(x - width / 2, y, x + width / 2, y + height);
	gradient.addColorStop(0, "#fff4af");
	gradient.addColorStop(0.18, "#c99235");
	gradient.addColorStop(0.48, "#6e3a26");
	gradient.addColorStop(0.75, "#d3a048");
	gradient.addColorStop(1, "#5c2c25");
	ctx.beginPath();
	ctx.ellipse(x, y + 8, width / 2, 10, 0, 0, Math.PI * 2);
	ctx.fillStyle = "#5a2927";
	ctx.fill();
	ctx.beginPath();
	ctx.moveTo(x - width / 2 + 2, y + 8);
	ctx.lineTo(x - width * 0.36, y + height - 8);
	ctx.quadraticCurveTo(x, y + height + 2, x + width * 0.36, y + height - 8);
	ctx.lineTo(x + width / 2 - 2, y + 8);
	ctx.closePath();
	ctx.fillStyle = gradient;
	ctx.fill();
	ctx.strokeStyle = highlighted ? "#8ff8e6" : "#f8d273";
	ctx.lineWidth = highlighted ? 3 : 1.5;
	ctx.stroke();
	ctx.beginPath();
	ctx.ellipse(x, y + height - 6, width * 0.38, 8, 0, 0, Math.PI * 2);
	ctx.fillStyle = "#7b482f";
	ctx.fill();
	ctx.strokeStyle = "#f2c86d";
	ctx.lineWidth = 2;
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(x - width * 0.38, y + height * 0.68);
	ctx.quadraticCurveTo(x, y + height * 0.78, x + width * 0.38, y + height * 0.68);
	ctx.strokeStyle = "rgb(255 226 132 / 60%)";
	ctx.lineWidth = 2;
	ctx.stroke();
	ctx.restore();

	if (eliminated) {
		ctx.save();
		ctx.strokeStyle = "#f37a72";
		ctx.lineWidth = 5;
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.moveTo(x - 13, y + 28);
		ctx.lineTo(x + 13, y + 54);
		ctx.moveTo(x + 13, y + 28);
		ctx.lineTo(x - 13, y + 54);
		ctx.stroke();
		ctx.restore();
	}
}

function drawBackIcon(ctx, x, y) {
	ctx.beginPath();
	ctx.moveTo(x + 7, y - 10);
	ctx.lineTo(x - 4, y);
	ctx.lineTo(x + 7, y + 10);
	ctx.stroke();
}

function drawLock(ctx, x, y) {
	ctx.save();
	ctx.strokeStyle = Colors.creamSoft;
	ctx.fillStyle = "#38242a";
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.arc(x, y - 4, 9, Math.PI, 0);
	ctx.stroke();
	fillRound(ctx, x - 12, y - 3, 24, 20, 5, "#38242a", Colors.creamSoft, 2);
	ctx.restore();
}

function drawItemIcon(ctx, type, x, y, scale = 1) {
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(scale, scale);
	ctx.lineWidth = 2.5;
	ctx.strokeStyle = Colors.cream;
	ctx.fillStyle = "rgb(255 255 255 / 12%)";
	if (type === "reveal") {
		ctx.beginPath();
		ctx.arc(-4, -3, 9, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(3, 4);
		ctx.lineTo(12, 13);
		ctx.stroke();
		drawStar(ctx, -4, -3, 4, true);
	} else if (type === "slow") {
		ctx.beginPath();
		ctx.arc(0, 0, 13, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(0, 0);
		ctx.lineTo(0, -8);
		ctx.moveTo(0, 0);
		ctx.lineTo(7, 4);
		ctx.stroke();
	} else {
		ctx.beginPath();
		ctx.arc(-6, 0, 8, 0, Math.PI * 2);
		ctx.arc(6, 0, 8, 0, Math.PI * 2);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(0, -12);
		ctx.lineTo(0, 12);
		ctx.stroke();
	}
	ctx.restore();
}

export class Renderer {
	constructor(canvas, assets) {
		this.canvas = canvas;
		this.ctx = canvas.getContext("2d");
		this.ctx.setTransform(2, 0, 0, 2, 0, 0);
		this.assets = assets;
		this.buttons = [];
	}

	button(id, x, y, width, height, label, options = {}) {
		const ctx = this.ctx;
		const disabled = options.disabled ?? false;
		const fill = disabled ? "rgb(64 48 51 / 82%)" : (options.fill ?? Colors.teal);
		const stroke = disabled ? "#6e5d5c" : (options.stroke ?? "#75d7c9");
		ctx.save();
		ctx.globalAlpha = disabled ? 0.72 : 1;
		ctx.shadowColor = options.shadow ?? "rgb(0 0 0 / 28%)";
		ctx.shadowBlur = options.flat ? 0 : 10;
		ctx.shadowOffsetY = options.flat ? 0 : 4;
		fillRound(ctx, x, y, width, height, options.radius ?? 8, fill, stroke, 1.5);
		ctx.restore();
		drawText(ctx, label, x + width / 2, y + height / 2 + 1, options.size ?? 17, disabled ? "#a99b91" : (options.color ?? Colors.cream), "center", 700);
		if (!disabled) {
			this.buttons.push({ id, x, y, width, height });
		}
	}

	iconButton(id, x, y, icon) {
		fillRound(this.ctx, x, y, 42, 42, 8, "rgb(24 13 17 / 76%)", "rgb(255 226 160 / 55%)", 1);
		this.ctx.save();
		this.ctx.strokeStyle = Colors.cream;
		this.ctx.fillStyle = Colors.cream;
		this.ctx.lineWidth = 3;
		this.ctx.lineCap = "round";
		this.ctx.lineJoin = "round";
		if (icon === "back") {
			drawBackIcon(this.ctx, x + 20, y + 21);
		} else if (icon === "pause") {
			this.ctx.fillRect(x + 14, y + 12, 5, 18);
			this.ctx.fillRect(x + 24, y + 12, 5, 18);
		} else if (icon === "settings") {
			this.ctx.beginPath();
			this.ctx.arc(x + 21, y + 21, 6, 0, Math.PI * 2);
			this.ctx.stroke();
			for (let index = 0; index < 8; index += 1) {
				const angle = (Math.PI * index) / 4;
				this.ctx.beginPath();
				this.ctx.moveTo(x + 21 + Math.cos(angle) * 10, y + 21 + Math.sin(angle) * 10);
				this.ctx.lineTo(x + 21 + Math.cos(angle) * 14, y + 21 + Math.sin(angle) * 14);
				this.ctx.stroke();
			}
		} else {
			drawText(this.ctx, "×", x + 21, y + 21, 28, Colors.cream, "center", 500);
		}
		this.ctx.restore();
		this.buttons.push({ id, x, y, width: 42, height: 42 });
	}

	draw(app, now) {
		this.buttons = [];
		this.drawBackground();
		if (app.screen === "home") {
			this.drawHome(app, now);
		} else if (app.screen === "levels") {
			this.drawLevels(app);
		} else if (app.screen === "store") {
			this.drawStore(app);
		} else if (app.screen === "settings") {
			this.drawSettings(app);
		} else if (app.screen === "game") {
			this.drawGame(app, now);
		} else if (app.screen === "result") {
			this.drawResult(app, now);
		}
		if (app.toast && now < app.toast.until) {
			this.drawToast(app.toast.message, now, app.toast.until);
		}
	}

	drawBackground() {
		const ctx = this.ctx;
		ctx.clearRect(0, 0, Width, Height);
		const image = this.assets.background;
		const scale = Math.max(Width / image.width, Height / image.height);
		const width = image.width * scale;
		const height = image.height * scale;
		ctx.drawImage(image, (Width - width) / 2, (Height - height) / 2, width, height);
	}

	drawShade(alpha = 0.45) {
		this.ctx.fillStyle = `rgb(13 7 9 / ${alpha})`;
		this.ctx.fillRect(0, 0, Width, Height);
	}

	drawMagician(x, y, width, bob = 0, alpha = 1) {
		const image = this.assets.magician;
		const height = width * (image.height / image.width);
		this.ctx.save();
		this.ctx.globalAlpha = alpha;
		this.ctx.drawImage(image, x, y + bob, width, height);
		this.ctx.restore();
	}

	drawStatPill(x, y, icon, value) {
		fillRound(this.ctx, x, y, 86, 34, 8, "rgb(20 12 15 / 78%)", "rgb(255 223 147 / 35%)");
		if (icon === "coin") {
			drawCoin(this.ctx, x + 18, y + 17, 9);
		} else {
			drawStar(this.ctx, x + 18, y + 17, 9, true);
		}
		drawText(this.ctx, String(value), x + 34, y + 18, 14, Colors.cream, "left", 700);
	}

	drawHome(app, now) {
		this.drawShade(0.22);
		const totalStars = Object.values(app.progress.levels).reduce((sum, level) => sum + level.stars, 0);
		this.drawStatPill(20, 22, "star", totalStars);
		this.drawStatPill(324, 22, "coin", app.progress.coins);

		this.ctx.save();
		this.ctx.shadowColor = "rgb(0 0 0 / 70%)";
		this.ctx.shadowBlur = 12;
		drawText(this.ctx, "小小魔术师", Width / 2, 92, 34, "#fff1bc", "center", 800);
		drawText(this.ctx, "寻找宝石", Width / 2, 132, 22, Colors.gold, "center", 700);
		this.ctx.restore();
		fillRound(this.ctx, 153, 155, 124, 28, 14, "rgb(15 91 85 / 82%)", "rgb(123 229 208 / 50%)");
		drawText(this.ctx, "第一章 · 新手舞台", Width / 2, 170, 12, "#dffbf4", "center", 600);
		this.drawMagician(63, 187, 304, Math.sin(now / 520) * 2);

		this.button("home-start", 55, 624, 320, 62, "开始演出", { fill: "#168c83", size: 21 });
		this.button("home-levels", 55, 700, 150, 52, "关卡", { fill: Colors.burgundy });
		this.button("home-store", 225, 700, 150, 52, "道具商店", { fill: Colors.purple, stroke: "#bf8ce8" });
		this.iconButton("home-settings", 194, 766, "settings");
	}

	drawHeader(title, backId, rightContent) {
		this.drawShade(0.46);
		this.iconButton(backId, 18, 20, "back");
		drawText(this.ctx, title, Width / 2, 42, 23, Colors.cream, "center", 800);
		if (rightContent !== undefined) {
			drawCoin(this.ctx, 353, 42, 9);
			drawText(this.ctx, String(rightContent), 371, 43, 14, Colors.cream, "left", 700);
		}
	}

	drawLevels(app) {
		this.drawHeader("第一章 · 新手舞台", "levels-back");
		fillRound(this.ctx, 45, 88, 340, 46, 8, "rgb(19 70 68 / 80%)", "rgb(122 218 198 / 35%)");
		drawText(this.ctx, `已解锁 ${app.progress.unlockedLevel} / 10`, Width / 2, 111, 14, "#d9f8ef", "center", 650);

		const nodes = [];
		for (let index = 0; index < 10; index += 1) {
			const row = Math.floor(index / 2);
			const forward = row % 2 === 0;
			const col = index % 2;
			const x = (forward ? [126, 304] : [304, 126])[col];
			const y = 185 + row * 116;
			nodes.push({ x, y });
		}
		this.ctx.save();
		this.ctx.strokeStyle = "rgb(246 197 82 / 48%)";
		this.ctx.lineWidth = 5;
		this.ctx.lineCap = "round";
		this.ctx.setLineDash([4, 12]);
		this.ctx.beginPath();
		nodes.forEach((node, index) => {
			if (index === 0) this.ctx.moveTo(node.x, node.y);
			else this.ctx.lineTo(node.x, node.y);
		});
		this.ctx.stroke();
		this.ctx.restore();

		nodes.forEach((node, index) => {
			const level = index + 1;
			const unlocked = level <= app.progress.unlockedLevel;
			const record = app.progress.levels[level] ?? { stars: 0 };
			this.ctx.save();
			this.ctx.shadowColor = "rgb(0 0 0 / 42%)";
			this.ctx.shadowBlur = 12;
			this.ctx.beginPath();
			this.ctx.arc(node.x, node.y, level === 10 ? 42 : 36, 0, Math.PI * 2);
			this.ctx.fillStyle = unlocked ? (level === 10 ? Colors.burgundy : Colors.tealDark) : "#2d2527";
			this.ctx.fill();
			this.ctx.strokeStyle = unlocked ? Colors.gold : "#685b58";
			this.ctx.lineWidth = level === 10 ? 4 : 3;
			this.ctx.stroke();
			this.ctx.restore();
			if (unlocked) {
				drawText(this.ctx, level === 10 ? "BOSS" : String(level), node.x, node.y - 2, level === 10 ? 13 : 20, Colors.cream, "center", 800);
				for (let star = 0; star < 3; star += 1) {
					drawStar(this.ctx, node.x - 18 + star * 18, node.y + 48, 7, star < record.stars);
				}
				this.buttons.push({ id: `level-${level}`, x: node.x - 45, y: node.y - 45, width: 90, height: 92 });
			} else {
				drawLock(this.ctx, node.x, node.y);
			}
		});
	}

	drawStore(app) {
		this.drawHeader("道具商店", "store-back", app.progress.coins);
		drawText(this.ctx, "演出行囊", 28, 102, 16, Colors.gold, "left", 700);
		const items = [
			{ key: "reveal", name: "透视镜", desc: "短暂高亮宝石杯", cost: 50, color: "#176e76" },
			{ key: "slow", name: "慢动作", desc: "降低本关交换速度", cost: 40, color: "#694096" },
			{ key: "eliminate", name: "二选一", desc: "排除两个错误杯", cost: 60, color: "#7a3345" },
		];
		items.forEach((item, index) => {
			const y = 126 + index * 148;
			fillRound(this.ctx, 24, y, 382, 124, 8, "rgb(28 16 21 / 90%)", "rgb(255 222 151 / 28%)");
			fillRound(this.ctx, 42, y + 22, 78, 78, 8, item.color, "rgb(255 255 255 / 24%)");
			drawItemIcon(this.ctx, item.key, 81, y + 61, 1.45);
			drawText(this.ctx, item.name, 140, y + 30, 18, Colors.cream, "left", 750);
			drawText(this.ctx, item.desc, 140, y + 58, 12, Colors.creamSoft, "left", 500);
			drawText(this.ctx, `持有 ${app.progress.inventory[item.key] ?? 0}`, 140, y + 88, 12, "#87d8c9", "left", 650);
			this.button(`buy-${item.key}`, 310, y + 68, 76, 36, `${item.cost}`, { fill: item.color, size: 14, flat: true });
			drawCoin(this.ctx, 323, y + 86, 7);
		});
		fillRound(this.ctx, 24, 602, 382, 78, 8, "rgb(103 36 48 / 75%)", "rgb(244 196 81 / 45%)");
		drawStar(this.ctx, 62, 641, 18, true);
		drawText(this.ctx, "首章通关奖励", 92, 627, 16, Colors.cream, "left", 700);
		drawText(this.ctx, "集齐 30 颗星，解锁传奇礼帽", 92, 652, 12, Colors.creamSoft, "left", 500);
	}

	drawSettings(app) {
		this.drawHeader("设置", "settings-back");
		const rows = [
			["bgm", "背景音乐"],
			["sfx", "游戏音效"],
			["vibration", "震动反馈"],
			["guide", "新手引导"],
		];
		rows.forEach(([key, label], index) => {
			const y = 130 + index * 86;
			fillRound(this.ctx, 34, y, 362, 66, 8, "rgb(28 16 21 / 86%)", "rgb(255 224 158 / 24%)");
			drawText(this.ctx, label, 60, y + 34, 16, Colors.cream, "left", 650);
			const enabled = app.progress.settings[key];
			fillRound(this.ctx, 316, y + 17, 58, 32, 16, enabled ? Colors.teal : "#55484a", enabled ? "#7be0cf" : "#76686a");
			this.ctx.beginPath();
			this.ctx.arc(enabled ? 358 : 332, y + 33, 11, 0, Math.PI * 2);
			this.ctx.fillStyle = Colors.cream;
			this.ctx.fill();
			this.buttons.push({ id: `toggle-${key}`, x: 300, y: y + 8, width: 88, height: 50 });
		});
		fillRound(this.ctx, 34, 512, 362, 90, 8, "rgb(17 74 70 / 72%)", "rgb(111 215 196 / 30%)");
		drawText(this.ctx, "最高连击", 58, 538, 13, "#a8e7da", "left", 600);
		drawText(this.ctx, String(app.progress.bestCombo), 58, 574, 27, Colors.cream, "left", 800);
		drawText(this.ctx, "本地进度会自动保存", 372, 575, 12, Colors.creamSoft, "right", 500);
	}

	drawGame(app, now) {
		const run = app.run;
		this.drawShade(0.06);
		fillRound(this.ctx, 14, 14, 402, 48, 8, "rgb(17 9 13 / 78%)", "rgb(255 225 153 / 28%)");
		for (let star = 0; star < 3; star += 1) drawStar(this.ctx, 35 + star * 24, 38, 9, true, 0.9);
		drawText(this.ctx, run.level.boss ? "BOSS" : `Lv ${run.level.id}`, 124, 39, 15, Colors.cream, "left", 750);
		drawCoin(this.ctx, 261, 38, 9);
		drawText(this.ctx, String(app.progress.coins), 278, 39, 13, Colors.cream, "left", 700);
		this.iconButton("game-pause", 362, 17, "pause");

		const magicianBob = run.phase === "shuffle" ? Math.sin(now / 110) * 1.5 : Math.sin(now / 600) * 1.5;
		this.drawMagician(72, 75, 286, magicianBob);
		this.drawSpeech(run, now);

		const ctx = this.ctx;
		const tableGradient = ctx.createLinearGradient(0, 470, 0, 670);
		tableGradient.addColorStop(0, "rgb(83 29 38 / 8%)");
		tableGradient.addColorStop(0.52, "rgb(63 20 29 / 44%)");
		tableGradient.addColorStop(1, "rgb(21 10 14 / 82%)");
		ctx.fillStyle = tableGradient;
		ctx.fillRect(0, 468, Width, 215);

		this.drawCups(run, now);
		this.drawPhaseBar(run, now);
		this.drawItems(app, run);

		if (run.sleightUntil > now) this.drawConfetti(now, run.sleightUntil);
		if (run.phase === "reveal" && run.correct) this.drawCelebration(now, run.revealStarted);
		if (run.paused) this.drawPauseModal();
	}

	drawSpeech(run, now) {
		let message = run.level.intro;
		if (run.phase === "show") message = run.level.fakeGem ? "蓝宝石才是真正目标！" : "看好这颗宝石！";
		if (run.phase === "setup") message = "杯子就位。";
		if (run.phase === "shuffle") message = "跟紧我的手...";
		if (run.phase === "pick") message = "宝石在哪里？";
		if (run.phase === "reveal") message = run.correct ? "精彩！" : "哎呀，再试一次。";
		const width = Math.min(250, Math.max(144, message.length * 17 + 34));
		const x = (Width - width) / 2;
		fillRound(this.ctx, x, 86, width, 42, 8, "rgb(255 248 224 / 94%)", "#d6a94b", 1.5);
		this.ctx.beginPath();
		this.ctx.moveTo(Width / 2 - 8, 128);
		this.ctx.lineTo(Width / 2 + 5, 128);
		this.ctx.lineTo(Width / 2, 139);
		this.ctx.closePath();
		this.ctx.fillStyle = "rgb(255 248 224 / 94%)";
		this.ctx.fill();
		drawText(this.ctx, message, Width / 2, 108, 14, Colors.ink, "center", 650);
	}

	drawCups(run, now) {
		const cupWidth = Math.min(72, 310 / run.level.cupCount);
		const baseY = 532;
		const showTarget = run.phase === "show";
		const revealTarget = run.phase === "reveal";
		const revealed = new Set();
		const gemIds = new Set();
		if (showTarget) {
			revealed.add(0);
			gemIds.add(0);
			if (run.level.fakeGem) {
				revealed.add(run.fakeGemId);
				gemIds.add(run.fakeGemId);
			}
		}
		if (revealTarget && run.chosenId !== null) {
			revealed.add(run.chosenId);
			if (run.chosenId === 0 || (run.level.fakeGem && run.chosenId === run.fakeGemId)) {
				gemIds.add(run.chosenId);
			}
		}
		if (revealTarget && !run.correct && now - run.revealStarted > 750) {
			revealed.add(0);
			gemIds.add(0);
		}

		for (const cup of run.cups) {
			if (!gemIds.has(cup.id)) continue;
			const color = cup.id === 0 ? "blue" : "pink";
			drawGem(this.ctx, cup.x, baseY + cupWidth * 0.56, Math.max(12, cupWidth * 0.25), color, 1 + Math.sin(now / 140) * 0.14);
		}

		for (const cup of run.cups) {
			const isRevealed = revealed.has(cup.id);
			const introAlpha = run.phase === "intro" ? (cup.id === 0 ? 1 : 0) : 1;
			const setupProgress = run.phase === "setup" ? clamp((now - run.phaseStarted) / 600) : 1;
			const alpha = cup.id === 0 ? 1 : introAlpha * setupProgress;
			const lift = isRevealed ? Math.min(82, 54 + cupWidth * 0.4) : 0;
			const highlighted = cup.id === 0 && run.highlightUntil > now;
			drawCup(this.ctx, cup.x, baseY - lift + cup.arc, cupWidth, alpha, highlighted, run.eliminated.has(cup.id));
			if (run.phase === "pick" && !run.eliminated.has(cup.id)) {
				this.buttons.push({ id: `cup-${cup.id}`, x: cup.x - cupWidth / 2 - 6, y: baseY - 10, width: cupWidth + 12, height: cupWidth * 1.35 + 20 });
			}
		}
	}

	drawPhaseBar(run, now) {
		const labels = { intro: "准备", show: "记住宝石", setup: "杯子就位", shuffle: "交换中", pick: "请选择", reveal: "揭晓" };
		fillRound(this.ctx, 154, 650, 122, 28, 14, "rgb(20 11 15 / 86%)", "rgb(255 225 153 / 35%)");
		drawText(this.ctx, labels[run.phase], Width / 2, 665, 12, Colors.cream, "center", 700);
		if (run.phase === "pick" && run.level.pickTime > 0) {
			const remaining = Math.max(0, run.pickDeadline - now);
			const ratio = remaining / (run.level.pickTime * 1000);
			fillRound(this.ctx, 55, 687, 320, 9, 5, "rgb(20 10 13 / 75%)");
			fillRound(this.ctx, 55, 687, 320 * ratio, 9, 5, ratio < 0.3 ? Colors.red : Colors.gold);
			drawText(this.ctx, `${(remaining / 1000).toFixed(1)}s`, 385, 692, 11, Colors.cream, "left", 650);
		}
	}

	drawItems(app, run) {
		const items = [
			["reveal", "透视"],
			["slow", "慢速"],
			["eliminate", "排除"],
		];
		items.forEach(([key, label], index) => {
			const x = 23 + index * 132;
			const count = app.progress.inventory[key] ?? 0;
			const used = run.usedItems.has(key);
			const disabled = count <= 0 || used || run.phase === "reveal" || run.phase === "intro";
			fillRound(this.ctx, x, 718, 120, 70, 8, disabled ? "rgb(34 29 31 / 86%)" : "rgb(25 86 81 / 92%)", disabled ? "#5d5252" : "#72d8c7");
			drawItemIcon(this.ctx, key, x + 31, 749, 1);
			drawText(this.ctx, label, x + 53, 743, 13, disabled ? "#8e8581" : Colors.cream, "left", 650);
			fillRound(this.ctx, x + 86, 757, 24, 20, 10, "rgb(12 8 10 / 68%)");
			drawText(this.ctx, String(count), x + 98, 768, 11, disabled ? "#8e8581" : Colors.gold, "center", 750);
			if (!disabled) this.buttons.push({ id: `item-${key}`, x, y: 708, width: 120, height: 82 });
		});
	}

	drawConfetti(now, until) {
		const elapsed = 520 - Math.max(0, until - now);
		this.ctx.save();
		this.ctx.fillStyle = "rgb(56 20 47 / 32%)";
		this.ctx.fillRect(0, 430, Width, 220);
		const colors = ["#f5c451", "#e35d8f", "#45c6b5", "#fff0c1"];
		for (let index = 0; index < 38; index += 1) {
			const seed = index * 73.17;
			const x = (seed * 3.1 + elapsed * (index % 2 ? 0.22 : -0.18)) % 500 - 35;
			const y = 420 + ((seed + elapsed * (0.35 + (index % 5) * 0.05)) % 220);
			this.ctx.fillStyle = colors[index % colors.length];
			this.ctx.save();
			this.ctx.translate(x, y);
			this.ctx.rotate(elapsed / 130 + index);
			this.ctx.fillRect(-4, -2, 8, 4);
			this.ctx.restore();
		}
		this.ctx.restore();
	}

	drawCelebration(now, started) {
		const elapsed = now - started;
		if (elapsed > 1800) return;
		this.ctx.save();
		for (let index = 0; index < 24; index += 1) {
			const angle = (Math.PI * 2 * index) / 24 + index * 0.17;
			const distance = clamp(elapsed / 900) * (80 + (index % 5) * 16);
			const x = Width / 2 + Math.cos(angle) * distance;
			const y = 565 + Math.sin(angle) * distance - elapsed * 0.035;
			drawStar(this.ctx, x, y, 4 + (index % 3), true, clamp(1 - elapsed / 1800));
		}
		this.ctx.restore();
	}

	drawPauseModal() {
		this.ctx.fillStyle = "rgb(8 5 7 / 72%)";
		this.ctx.fillRect(0, 0, Width, Height);
		fillRound(this.ctx, 55, 240, 320, 340, 8, "#241319", "#e0b458", 2);
		drawText(this.ctx, "演出暂停", Width / 2, 292, 26, Colors.cream, "center", 800);
		drawStar(this.ctx, Width / 2, 340, 20, true);
		this.button("pause-continue", 95, 388, 240, 52, "继续", { fill: Colors.teal });
		this.button("pause-retry", 95, 456, 240, 48, "重新开始", { fill: Colors.burgundy });
		this.button("pause-home", 95, 520, 240, 40, "返回主界面", { fill: "#46333a", stroke: "#806c70", size: 14 });
	}

	drawResult(app, now) {
		const result = app.run.result;
		this.drawShade(0.52);
		this.drawMagician(103, 58, 224, Math.sin(now / 550) * 2, 0.95);
		fillRound(this.ctx, 35, 325, 360, 444, 8, "rgb(33 17 23 / 96%)", result.won ? "#f1c458" : "#c96565", 2);
		drawText(this.ctx, result.won ? "演出成功" : "再试一次", Width / 2, 370, 27, result.won ? Colors.gold : "#f3988f", "center", 800);
		for (let index = 0; index < 3; index += 1) {
			const delay = index * 120;
			const scale = result.stars > index ? clamp((now - app.screenStarted - delay) / 280) : 1;
			drawStar(this.ctx, 165 + index * 50, 425, 19 * Math.max(0.2, scale), result.stars > index);
		}
		this.drawResultRow("得分", result.score, 488);
		this.drawResultRow("连击", `${result.combo} 次`, 532);
		this.drawResultRow("金币", `+${result.coins}`, 576, true);
		if (result.won && app.run.level.id < 10) {
			this.button("result-next", 75, 626, 280, 54, "下一关", { fill: Colors.teal, size: 18 });
		} else {
			this.button("result-retry", 75, 626, 280, 54, "再演一次", { fill: Colors.burgundy, size: 18 });
		}
		this.button("result-levels", 75, 694, 132, 44, "关卡", { fill: "#443238", stroke: "#766368", size: 14 });
		this.button("result-home", 223, 694, 132, 44, "主界面", { fill: "#443238", stroke: "#766368", size: 14 });
	}

	drawResultRow(label, value, y, coin = false) {
		drawText(this.ctx, label, 96, y, 14, Colors.creamSoft, "left", 550);
		if (coin) drawCoin(this.ctx, 293, y, 8);
		drawText(this.ctx, String(value), 334, y, 18, Colors.cream, "right", 750);
		this.ctx.strokeStyle = "rgb(255 225 159 / 14%)";
		this.ctx.lineWidth = 1;
		this.ctx.beginPath();
		this.ctx.moveTo(95, y + 22);
		this.ctx.lineTo(335, y + 22);
		this.ctx.stroke();
	}

	drawToast(message, now, until) {
		const remaining = until - now;
		const alpha = clamp(Math.min((1200 - remaining) / 140, remaining / 180));
		this.ctx.save();
		this.ctx.globalAlpha = alpha;
		const width = Math.min(330, Math.max(160, message.length * 15 + 34));
		fillRound(this.ctx, (Width - width) / 2, 92, width, 40, 8, "rgb(22 13 17 / 94%)", "rgb(246 197 82 / 55%)");
		drawText(this.ctx, message, Width / 2, 113, 13, Colors.cream, "center", 650);
		this.ctx.restore();
	}

	hitTest(x, y) {
		return [...this.buttons].reverse().find((button) => x >= button.x && x <= button.x + button.width && y >= button.y && y <= button.y + button.height)?.id;
	}
}
