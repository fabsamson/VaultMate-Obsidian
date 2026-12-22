// Quick setup on the real pages of assets/pro-vault.
import { describe, expect, it } from "vitest";
import files from "virtual:vaultmate-pro-vault";

import { missingFolderTemplates, wouldRunTemplates } from "../src/features/quick-setup/obsidian-config";
import { FOLDER_TEMPLATES, isExample, MODULES, moduleOf, planSetup, SNIPPET_PATH, validateFolders, withFolderNames, type ModuleId } from "../src/features/quick-setup/pro-vault";
import { checkVault, detectModules, type VaultState } from "../src/features/quick-setup/vault-check";

const ALL = new Set<ModuleId>(MODULES.map(({ id }) => id));
const none = (): boolean => false;
const plan = (modules: Iterable<ModuleId>, over: { examples?: boolean; names?: Record<string, string>; exists?: (path: string) => boolean } = {}) =>
	planSetup(files, { modules: new Set(modules), examples: over.examples ?? false, names: over.names ?? {} }, over.exists ?? none);

/** Links of a plan to a page of the pro vault that the plan does not create; links filled in by Templater are left out. */
function brokenLinks(created: ReadonlyArray<{ path: string; text: string }>, names: Record<string, string> = {}): string[] {
	const made = new Set(created.flatMap(({ path }) => [path.replace(/\.md$/, ""), path.replace(/^.*\/|\.md$/g, "")]));
	const known = new Set(Object.keys(files).flatMap((path) => [withFolderNames(path, names).replace(/\.md$/, ""), path.replace(/^.*\/|\.md$/g, "")]));
	return created.flatMap(({ path, text }) => [...text.matchAll(/\[\[([^\]|#]+)/g)].map((match) => match[1] ?? "").filter((target) => (known.has(target) || /^\d\d-/.test(target)) && !made.has(target)).map((target) => `${path} -> ${target}`));
}

describe("the pages", () => {
	it("each belong to exactly one module", () => {
		for (const path of Object.keys(files)) expect(MODULES.filter((module) => module.paths.some((start) => path.startsWith(start))).length, path).toBe(1);
		expect(files[SNIPPET_PATH]).toContain("pro-nav");
	});

	it("have every folder template", () => {
		for (const { template, module } of FOLDER_TEMPLATES) expect(moduleOf(template), template).toBe(module);
		for (const { template } of FOLDER_TEMPLATES) expect(files).toHaveProperty([template]);
	});
});

describe("planSetup", () => {
	it("creates every page, without the examples unless asked", () => {
		expect(plan(ALL, { examples: true }).create.length).toBe(Object.keys(files).length - 1);
		const { create } = plan(ALL);
		expect(create.some(({ text }) => isExample(text))).toBe(false);
		expect(create.map(({ path }) => path)).not.toContain("10-Projets/Migration CRM.md");
	});

	it("leaves no link to a page that will not exist, for any choice of modules", () => {
		const others = MODULES.map(({ id }) => id).filter((id) => id !== "base");
		for (let mask = 0; mask < 1 << others.length; mask++) {
			const modules: ModuleId[] = ["base", ...others.filter((_, index) => mask & (1 << index))];
			for (const examples of [false, true]) expect(brokenLinks(plan(modules, { examples }).create), modules.join()).toEqual([]);
		}
	});

	it("drops the sections, tiles and rows of the modules left out, and keeps the others", () => {
		const home = plan(["base"]).create.find(({ path }) => path === "00-Accueil/Accueil.md")?.text ?? "";
		expect(home).not.toMatch(/10-Projets|35-Réunions|30-Journal|40-Zettelkasten/);
		expect(home).toContain("[[01-Inbox/Inbox|📥 Inbox]]");
		expect(home).toContain("## 🎯 Aujourd'hui");
		expect(plan(ALL).create.find(({ path }) => path === "00-Accueil/Accueil.md")?.text).toBe(files["00-Accueil/Accueil.md"]);
	});

	it("keeps the project template whole without the journal: its folder is only excluded there", () => {
		const project = plan(["base", "projects", "meetings"]).create.find(({ path }) => path === "60-Templates/Projet.md");
		expect(project?.text).toContain("# 📚 Notes liées");
	});

	it("never plans over a file that exists, and keeps the links to it", () => {
		const exists = (path: string): boolean => path === "10-Projets/Projets.md";
		const { create, kept } = plan(ALL, { exists });
		expect(kept).toEqual(["10-Projets/Projets.md"]);
		expect(create.map(({ path }) => path)).not.toContain("10-Projets/Projets.md");
		expect(create.find(({ path }) => path === "00-Accueil/Accueil.md")?.text).toContain("[[10-Projets/Projets|");
	});

	it("renames folders in paths, links and queries", () => {
		const names = { "10-Projets": "Work/Projects", "60-Templates": "Meta/Templates", "30-Journal": "10-Projets" };
		const { create, folders } = plan(ALL, { names, examples: true });
		expect(brokenLinks(create, names)).toEqual([]);
		expect(create.map(({ path }) => path)).toContain("Work/Projects/Projets.md");
		expect(create.find(({ path }) => path === "Work/Projects/Projets.md")?.text).toContain('file.inFolder("Work/Projects")');
		expect(create.some(({ text }) => /60-Templates|30-Journal/.test(text))).toBe(false);
		expect(folders).toContain("10-Projets/Daily");
	});
});

describe("validateFolders", () => {
	it("refuses names links or queries cannot hold, and duplicates", () => {
		const roots = ["10-Projets", "35-Réunions"];
		expect(validateFolders(roots, {})).toBeUndefined();
		expect(validateFolders(roots, { "10-Projets": "Équipe/Projets d'été" })).toBeTruthy();
		expect(validateFolders(roots, { "10-Projets": "Équipe/Projets" })).toBeUndefined();
		for (const name of ["", 'a"b', "a|b", ".hidden", "a#b"]) expect(validateFolders(roots, { "10-Projets": name }), name).toBeTruthy();
		expect(validateFolders(roots, { "10-Projets": "35-réunions" })).toBeTruthy();
	});
});

describe("Templater", () => {
	it("would run templates written outside its template folder", () => {
		expect(wouldRunTemplates(undefined, "60-Templates")).toBe(false);
		expect(wouldRunTemplates({ trigger_on_file_creation: false }, "60-Templates")).toBe(false);
		expect(wouldRunTemplates({ trigger_on_file_creation: true, templates_folder: "" }, "60-Templates")).toBe(true);
		expect(wouldRunTemplates({ trigger_on_file_creation: true, templates_folder: "Other" }, "60-Templates")).toBe(true);
		expect(wouldRunTemplates({ trigger_on_file_creation: true, templates_folder: "60-Templates" }, "60-Templates/Pro")).toBe(false);
	});

	it("keeps the folder templates that are set", () => {
		const missing = missingFolderTemplates({ folder_templates: [{ folder: "35-Réunions", template: "Mine.md" }] }, new Set<ModuleId>(["base", "meetings"]), {});
		expect(missing).toEqual([{ folder: "01-Inbox", template: "60-Templates/Note rapide.md" }]);
	});
});

describe("checkVault", () => {
	const created = new Set(plan(ALL).create.map(({ path }) => path));
	const good: VaultState = {
		modules: ALL,
		names: {},
		exists: (path) => created.has(path),
		bases: true,
		dailyNotes: true,
		dailyTemplate: "60-Templates/Daily pro",
		tasks: "on",
		templater: "on",
		templaterSettings: { templates_folder: "60-Templates", trigger_on_file_creation: true, enable_folder_templates: true, folder_templates: FOLDER_TEMPLATES.map(({ folder, template }) => ({ folder, template })) },
		snippetFile: true,
		snippetOn: true,
		projectTemplate: "60-Templates/Projet.md",
		tags: { project: "project", decision: "decision", idea: "idea" },
	};
	const toFix = (over: Partial<VaultState>): string[] => checkVault(files, { ...good, ...over }).filter((item) => !item.ok).map((item) => item.name);

	it("finds nothing after a full import", () => {
		expect(toFix({})).toEqual([]);
		expect(detectModules(files, good.exists)).toEqual(ALL);
	});

	it("names what is missing", () => {
		expect(toFix({ tasks: "missing", templater: "off", bases: false })).toEqual(["Bases", "Tasks", "Templater"]);
		expect(toFix({ snippetOn: false, dailyTemplate: undefined, projectTemplate: "" })).toEqual(["Daily notes", "Project template", "Style"]);
		expect(toFix({ exists: (path) => path !== "35-Réunions/Réunions.md" && created.has(path) })).toEqual(["Meetings"]);
		expect(toFix({ templaterSettings: { ...good.templaterSettings, trigger_on_file_creation: false } })).toEqual(["Templates of new notes"]);
		expect(toFix({ tags: { project: "projet", decision: "decision", idea: "idea" } })).toEqual(["Tags"]);
	});
});
