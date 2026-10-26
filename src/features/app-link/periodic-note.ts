// Monthly and weekly notes asked for by the VaultMate Android app. Pure: parameters and paths. See README, "Back link".

export type PeriodicKind = "monthly" | "weekly";

/** `YYYY-MM` with a month from 01 to 12, or undefined. */
export function parseMonth(value: string | undefined): string | undefined {
	const match = /^(\d{4})-(\d{2})$/.exec(value ?? "");
	if (!match) return undefined;
	const month = Number(match[2]);
	return month >= 1 && month <= 12 ? value : undefined;
}

/** ISO week `GGGG-Www` with a week from 01 to 53 (53 only in a year that has one), or undefined. */
export function parseWeek(value: string | undefined): string | undefined {
	const match = /^(\d{4})-W(\d{2})$/.exec(value ?? "");
	if (!match) return undefined;
	const week = Number(match[2]);
	return week >= 1 && week <= isoWeeksInYear(Number(match[1])) ? value : undefined;
}

/** 52 or 53: a year has 53 ISO weeks when 1 January or 31 December is a Thursday. */
function isoWeeksInYear(year: number): number {
	const day = (y: number): number => new Date(Date.UTC(y, 0, 1)).getUTCDay();
	const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
	return day(year) === 4 || (leap && day(year) === 3) ? 53 : 52;
}

/** The vault path of a period note: `<folder>/<name>.md`; the folder may be empty or have stray slashes. */
export function periodicNotePath(folder: string, name: string): string {
	const parts = folder.split("\\").join("/").split("/").filter((part) => part.trim() !== "");
	return [...parts, `${name}.md`].join("/");
}
