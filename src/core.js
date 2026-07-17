const DifficultyMultipliers = [1, 1.2, 1.4, 1.7, 2];

function pairKey(a, b) {
	return a < b ? `${a}:${b}` : `${b}:${a}`;
}

function moveTarget(target, [a, b]) {
	if (target === a) {
		return b;
	}
	if (target === b) {
		return a;
	}
	return target;
}

export function trackTarget(initialTarget, sequence) {
	let target = initialTarget;
	for (const [a, b] of sequence) {
		if (target === a) {
			target = b;
		} else if (target === b) {
			target = a;
		}
	}
	return target;
}

export function createShuffleSequence({
	cupCount,
	swapCount,
	random = Math.random,
	initialTarget = 0,
}) {
	if (!Number.isInteger(cupCount) || cupCount < 3) {
		throw new RangeError("cupCount must be an integer of at least 3");
	}
	if (!Number.isInteger(swapCount) || swapCount < 1) {
		throw new RangeError("swapCount must be a positive integer");
	}

	const pairs = [];
	for (let a = 0; a < cupCount; a += 1) {
		for (let b = a + 1; b < cupCount; b += 1) {
			pairs.push([a, b]);
		}
	}

	const sequence = [];
	let target = initialTarget;
	for (let index = 0; index < swapCount; index += 1) {
		const previous = sequence.at(-1);
		let choices = previous
			? pairs.filter(([a, b]) => pairKey(a, b) !== pairKey(...previous))
			: pairs;
		if (index === swapCount - 1) {
			choices = choices.filter((pair) => moveTarget(target, pair) !== initialTarget);
		}
		const randomIndex = Math.min(
			choices.length - 1,
			Math.floor(Math.max(0, random()) * choices.length),
		);
		const pair = [...choices[randomIndex]];
		sequence.push(pair);
		target = moveTarget(target, pair);
	}

	return sequence;
}

export function getStars({ won, withinTime, revived }) {
	if (!won) {
		return 0;
	}
	return 1 + Number(withinTime) + Number(!revived);
}

export function calculateReward({
	difficulty,
	combo,
	baseCoins,
	stars,
	revived,
	doubleCoins = false,
}) {
	const multiplier = DifficultyMultipliers[difficulty - 1] ?? 1;
	const cleanClearMultiplier = revived ? 1 : 1.2;
	const score = Math.round(100 * multiplier * (1 + combo * 0.1) * cleanClearMultiplier);
	let coins = baseCoins;
	if (stars === 3) {
		coins += 20;
	}
	if (combo >= 10) {
		coins += 30;
	} else if (combo >= 5) {
		coins += 10;
	}
	if (doubleCoins) {
		coins *= 2;
	}
	return { score, coins };
}

export function retimeAnimation(started, currentDuration, nextDuration, now) {
	const progress = (now - started) / currentDuration;
	return now - progress * nextDuration;
}
