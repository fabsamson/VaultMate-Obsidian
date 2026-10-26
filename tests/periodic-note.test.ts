import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, normalizeSettings } from "../src/core/settings-model";
import { backUrl, wantsBack } from "../src/features/app-link/back-link";
import { parseMonth, parseWeek, periodicNotePath } from "../src/features/app-link/periodic-note";

describe("parseMonth", () => {
	it("accepts YYYY-MM", () => {
		expect(parseMonth("2026-10")).toBe("2026-10");
		expect(parseMonth("2026-01")).toBe("2026-01");
	});
	it("refuses anything else", () => {
		for (const bad of [undefined, "", "2026-13", "2026-00", "2026-1", "26-10", "2026-10-01", "2026/10", "../2026-10"]) expect(parseMonth(bad)).toBeUndefined();
	});
});

describe("parseWeek", () => {
	it("accepts GGGG-Www", () => {
		expect(parseWeek("2026-W43")).toBe("2026-W43");
		expect(parseWeek("2026-W01")).toBe("2026-W01");
		expect(parseWeek("2026-W53")).toBe("2026-W53");
	});
	it("knows which years have 53 weeks", () => {
		expect(parseWeek("2020-W53")).toBe("2020-W53");
		expect(parseWeek("2024-W53")).toBeUndefined();
		expect(parseWeek("2025-W53")).toBeUndefined();
	});
	it("refuses anything else", () => {
		for (const bad of [undefined, "", "2026-W00", "2026-W54", "2026-43", "2026-w43", "2026-W4", "../2026-W43"]) expect(parseWeek(bad)).toBeUndefined();
	});
});

describe("periodicNotePath", () => {
	it("joins folder and name", () => {
		expect(periodicNotePath("30-Journal/Logs/Monthly", "2026-10")).toBe("30-Journal/Logs/Monthly/2026-10.md");
		expect(periodicNotePath("/Logs/Weekly/", "2026-W43")).toBe("Logs/Weekly/2026-W43.md");
		expect(periodicNotePath("", "2026-W43")).toBe("2026-W43.md");
	});
});

describe("back link for periodic notes", () => {
	it("builds the done and failed links", () => {
		expect(backUrl("monthly", "done")).toBe("vaultmate://back?kind=monthly&result=done");
		expect(backUrl("weekly", "failed", "no-templater")).toBe("vaultmate://back?kind=weekly&result=failed&reason=no-templater");
		expect(backUrl("weekly", "failed", "a b&c")).toBe("vaultmate://back?kind=weekly&result=failed&reason=a%20b%26c");
	});
	it("asks to return only with back=app", () => {
		expect(wantsBack({ month: "2026-10", back: "app" })).toBe(true);
		expect(wantsBack({ month: "2026-10" })).toBe(false);
	});
});

describe("periodic settings", () => {
	it("has the vault defaults", () => {
		expect(DEFAULT_SETTINGS.periodic).toEqual({ monthlyTemplate: "60-Templates/monthly.md", monthlyFolder: "30-Journal/Logs/Monthly", weeklyTemplate: "60-Templates/weekly_template.md", weeklyFolder: "30-Journal/Logs/Weekly" });
		expect(normalizeSettings({}).periodic).toEqual(DEFAULT_SETTINGS.periodic);
	});
	it("cleans loaded paths and falls back for an empty template or a bad type", () => {
		expect(normalizeSettings({ periodic: { monthlyFolder: "/Logs/M/", monthlyTemplate: " T/m.md ", weeklyTemplate: "", weeklyFolder: 3 } }).periodic).toEqual({
			...DEFAULT_SETTINGS.periodic,
			monthlyFolder: "Logs/M",
			monthlyTemplate: "T/m.md",
		});
		expect(normalizeSettings({ periodic: { weeklyFolder: "" } }).periodic.weeklyFolder).toBe("");
	});
});
