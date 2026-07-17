const StorageKey = "little-switch-progress-v1";

function freshProgress() {
	return {
		unlockedLevel: 1,
		coins: 120,
		bestCombo: 0,
		levels: {},
		settings: { bgm: true, sfx: true, vibration: true, guide: true },
		inventory: { reveal: 1, slow: 1, eliminate: 1 },
	};
}

function sanitize(parsed) {
	const fresh = freshProgress();
	if (!parsed || typeof parsed !== "object") {
		return fresh;
	}
	return {
		...fresh,
		...parsed,
		levels: parsed.levels && typeof parsed.levels === "object" ? parsed.levels : {},
		settings: { ...fresh.settings, ...(parsed.settings ?? {}) },
		inventory: { ...fresh.inventory, ...(parsed.inventory ?? {}) },
	};
}

export function createProgressStore(storage, maxLevel = 10) {
	function load() {
		try {
			return sanitize(JSON.parse(storage.getItem(StorageKey)));
		} catch {
			return freshProgress();
		}
	}

	function save(progress) {
		storage.setItem(StorageKey, JSON.stringify(progress));
		return progress;
	}

	return {
		load,
		completeLevel(level, result) {
			const progress = load();
			const previous = progress.levels[level] ?? { stars: 0, score: 0 };
			progress.levels[level] = {
				stars: Math.max(previous.stars, result.stars),
				score: Math.max(previous.score, result.score),
			};
			progress.unlockedLevel = Math.max(
				progress.unlockedLevel,
				Math.min(maxLevel, level + 1),
			);
			progress.coins += result.coins;
			progress.bestCombo = Math.max(progress.bestCombo, result.combo);
			return save(progress);
		},
		updateSettings(settings) {
			const progress = load();
			progress.settings = { ...progress.settings, ...settings };
			return save(progress);
		},
		spendCoins(cost) {
			const progress = load();
			if (progress.coins < cost) {
				return false;
			}
			progress.coins -= cost;
			save(progress);
			return true;
		},
		changeItem(item, amount) {
			const progress = load();
			const nextAmount = (progress.inventory[item] ?? 0) + amount;
			if (nextAmount < 0) {
				return false;
			}
			progress.inventory[item] = nextAmount;
			save(progress);
			return true;
		},
	};
}
