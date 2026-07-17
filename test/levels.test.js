import test from "node:test";
import assert from "node:assert/strict";

import { levels } from "../src/levels.js";

test("chapter one exposes the ten GDD level configurations", () => {
	assert.equal(levels.length, 10);
	assert.deepEqual(
		levels.map(({ cupCount, swapCount }) => [cupCount, swapCount]),
		[
			[3, 3],
			[3, 4],
			[4, 4],
			[4, 5],
			[4, 6],
			[5, 6],
			[5, 7],
			[5, 8],
			[6, 9],
			[6, 10],
		],
	);
	assert.equal(levels[7].pickTime, 12);
	assert.equal(levels[9].pickTime, 8);
	assert.equal(levels[9].boss, true);
	assert.equal(levels[9].sleightCount, 2);
});

test("every level has safe playable timing and reward values", () => {
	for (const [index, level] of levels.entries()) {
		assert.equal(level.id, index + 1);
		assert.ok(level.showTime >= 0.3);
		assert.ok(level.speed > 0);
		assert.ok(level.baseCoins >= 10 && level.baseCoins <= 30);
		assert.ok(level.difficulty >= 1 && level.difficulty <= 5);
	}
});
