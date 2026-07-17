const rawLevels = [
	[3, 3, 1, 2, 0, 0, false, "跟紧第一只杯子"],
	[3, 4, 1, 1.8, 0, 0, false, "再来一次，别眨眼"],
	[4, 4, 1, 1.5, 0, 0, false, "多了一只杯子"],
	[4, 5, 1.3, 1.2, 0, 0, false, "手会更快一点"],
	[4, 6, 1.3, 1, 0, 1, false, "小心彩纸障眼法"],
	[5, 6, 1.3, 1, 0, 0, false, "五只杯子的考验"],
	[5, 7, 1.3, 0.8, 0, 0, true, "记住蓝色目标宝石"],
	[5, 8, 1.7, 0.8, 12, 2, false, "彩纸会出现两次"],
	[6, 9, 1.7, 0.6, 10, 0, false, "六杯高速挑战"],
	[6, 10, 1.7, 0.6, 8, 2, false, "终场演出，接受挑战"],
];

export const levels = rawLevels.map(
	([cupCount, swapCount, speed, showTime, pickTime, sleightCount, fakeGem, intro], index) => ({
		id: index + 1,
		chapter: 1,
		cupCount,
		swapCount,
		speed,
		showTime,
		pickTime,
		sleightCount,
		fakeGem,
		intro,
		boss: index === 9,
		difficulty: index < 2 ? 1 : index < 6 ? 2 : 3,
		baseCoins: Math.min(30, 10 + index * 2),
	}),
);

export function getLevel(id) {
	return levels.find((level) => level.id === id) ?? levels[0];
}
