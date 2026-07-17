import test from "node:test";
import assert from "node:assert/strict";

import { createProgressStore } from "../src/progress.js";

function createMemoryStorage() {
	const values = new Map();
	return {
		getItem: (key) => values.get(key) ?? null,
		setItem: (key, value) => values.set(key, value),
	};
}

test("progress store unlocks the next level and preserves best results", () => {
	const storage = createMemoryStorage();
	const store = createProgressStore(storage);

	store.completeLevel(1, { stars: 2, score: 180, coins: 30, combo: 1 });
	store.completeLevel(1, { stars: 1, score: 120, coins: 10, combo: 1 });

	const progress = store.load();
	assert.equal(progress.unlockedLevel, 2);
	assert.deepEqual(progress.levels[1], { stars: 2, score: 180 });
	assert.equal(progress.coins, 160);
	assert.equal(progress.bestCombo, 1);
});

test("corrupt storage falls back to fresh progress", () => {
	const storage = createMemoryStorage();
	storage.setItem("little-switch-progress-v1", "not-json");

	assert.deepEqual(createProgressStore(storage).load(), {
		unlockedLevel: 1,
		coins: 120,
		bestCombo: 0,
		levels: {},
		settings: { bgm: true, sfx: true, vibration: true, guide: true },
		inventory: { reveal: 1, slow: 1, eliminate: 1 },
	});
});

test("item and coin transactions never create negative balances", () => {
	const store = createProgressStore(createMemoryStorage());

	assert.equal(store.spendCoins(200), false);
	assert.equal(store.changeItem("reveal", -2), false);
	assert.equal(store.spendCoins(50), true);
	assert.equal(store.changeItem("reveal", 1), true);
	assert.equal(store.changeItem("reveal", -2), true);
	assert.equal(store.load().coins, 70);
	assert.equal(store.load().inventory.reveal, 0);
});
