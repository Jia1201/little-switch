import test from "node:test";
import assert from "node:assert/strict";

import {
	calculateReward,
	createShuffleSequence,
	getStars,
	retimeAnimation,
	trackTarget,
} from "../src/core.js";

test("shuffle sequence uses legal pairs and avoids immediate reversals", () => {
	const sequence = createShuffleSequence({
		cupCount: 4,
		swapCount: 20,
		random: () => 0,
	});

	assert.equal(sequence.length, 20);
	for (const [index, pair] of sequence.entries()) {
		assert.equal(pair.length, 2);
		assert.notEqual(pair[0], pair[1]);
		assert.ok(pair[0] >= 0 && pair[0] < 4);
		assert.ok(pair[1] >= 0 && pair[1] < 4);
		if (index > 0) {
			assert.notDeepEqual(pair, sequence[index - 1]);
			assert.notDeepEqual(pair, sequence[index - 1].toReversed());
		}
	}
});

test("shuffle moves the tracked target away from its initial slot", () => {
	const sequence = createShuffleSequence({
		cupCount: 3,
		swapCount: 3,
		random: () => 0.9,
		initialTarget: 0,
	});

	assert.notEqual(trackTarget(0, sequence), 0);
});

test("shuffle cannot swap the target back to its initial slot", () => {
	const sequence = createShuffleSequence({
		cupCount: 3,
		swapCount: 3,
		random: () => 0,
		initialTarget: 0,
	});

	assert.notEqual(trackTarget(0, sequence), 0);
	assert.throws(
		() => createShuffleSequence({ cupCount: 2, swapCount: 2 }),
		/cupCount must be an integer of at least 3/,
	);
});

test("shuffle keeps a legal final choice when fallback constraints conflict", () => {
	const values = [0.4, 0.9, 0.1];
	const sequence = createShuffleSequence({
		cupCount: 3,
		swapCount: 3,
		random: () => values.shift(),
		initialTarget: 0,
	});

	assert.equal(sequence.length, 3);
	assert.notDeepEqual(sequence[1], sequence[2]);
	assert.notEqual(trackTarget(0, sequence), 0);
});

test("shuffle invariants hold across level-sized randomized sequences", () => {
	for (let cupCount = 3; cupCount <= 7; cupCount += 1) {
		for (let swapCount = 1; swapCount <= 14; swapCount += 1) {
			for (let seed = 1; seed <= 20; seed += 1) {
				let value = seed;
				const random = () => {
					value = (value * 16807) % 2147483647;
					return (value - 1) / 2147483646;
				};
				const sequence = createShuffleSequence({ cupCount, swapCount, random });
				assert.equal(sequence.length, swapCount);
				assert.notEqual(trackTarget(0, sequence), 0);
				for (let index = 1; index < sequence.length; index += 1) {
					assert.notDeepEqual(sequence[index], sequence[index - 1]);
				}
			}
		}
	}
});

test("stars reward a clean first-attempt clear", () => {
	assert.equal(getStars({ won: true, withinTime: true, revived: false }), 3);
	assert.equal(getStars({ won: true, withinTime: false, revived: false }), 2);
	assert.equal(getStars({ won: true, withinTime: true, revived: true }), 2);
	assert.equal(getStars({ won: false, withinTime: true, revived: false }), 0);
});

test("reward applies difficulty, combo, clean-clear and coin bonuses", () => {
	assert.deepEqual(
		calculateReward({
			difficulty: 3,
			combo: 10,
			baseCoins: 20,
			stars: 3,
			revived: false,
			doubleCoins: true,
		}),
		{ score: 336, coins: 140 },
	);
});

test("retiming an active animation preserves its current progress", () => {
	const now = 300;
	const oldStarted = 100;
	const oldDuration = 400;
	const newDuration = 800;
	const newStarted = retimeAnimation(oldStarted, oldDuration, newDuration, now);

	assert.equal((now - newStarted) / newDuration, (now - oldStarted) / oldDuration);
});
