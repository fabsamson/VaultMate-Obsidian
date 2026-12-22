// The Quick setup and Check vault setup commands: what they read and write in the vault.
import { normalizePath, type App } from "obsidian";
import files from "virtual:vaultmate-pro-vault";

import type VaultMatePlugin from "../../main";
import { configSteps, corePluginOn, dailyOptions, pluginState, snippetOn, snippetPath, templater } from "./obsidian-config";
import { MODULES, planSetup, SNIPPET_PATH, type ModuleId, type SetupChoice, type SetupPlan } from "./pro-vault";
import { QuickSetupModal, type SetupResult } from "./quick-setup-modal";
import { checkVault, detectModules, type CheckItem } from "./vault-check";
import { VaultCheckModal } from "./vault-check-modal";

/** Call from `onload`. */
export function registerQuickSetup(plugin: VaultMatePlugin): void {
	plugin.addCommand({ id: "quick-setup", name: "Quick setup", icon: "layout-dashboard", callback: () => new QuickSetupModal(plugin, files).open() });
	plugin.addCommand({ id: "check-vault-setup", name: "Check vault setup", icon: "stethoscope", callback: () => void openVaultCheck(plugin) });
}

/** Whether a path is taken, ignoring case: Windows and macOS do not tell two cases apart. */
export function pathTaken(app: App): (path: string) => boolean {
	const taken = new Set(app.vault.getAllLoadedFiles().map((file) => file.path.normalize("NFC").toLowerCase()));
	return (path) => taken.has(path.normalize("NFC").toLowerCase());
}

export function planImport(plugin: VaultMatePlugin, choice: SetupChoice): SetupPlan {
	return planSetup(files, choice, pathTaken(plugin.app));
}

async function ensureFolder(app: App, path: string): Promise<void> {
	let current = "";
	for (const part of path.split("/")) {
		current = current === "" ? part : `${current}/${part}`;
		if (!app.vault.getFolderByPath(current)) await app.vault.createFolder(current);
	}
}

/** Writes the plan. A file that appeared in the meantime is kept; a failure on one file does not stop the others. */
export async function runImport(plugin: VaultMatePlugin, choice: SetupChoice, configure: boolean): Promise<SetupResult> {
	const { app, settings } = plugin;
	const result: SetupResult = { created: 0, kept: 0, failed: [] };
	const attempt = async (name: string, action: () => void | Promise<void>): Promise<boolean> => {
		try {
			await action();
			return true;
		} catch (error) {
			console.error(`VaultMate: quick setup, ${name}`, error);
			result.failed.push(name);
			return false;
		}
	};
	const steps = configure ? configSteps(plugin, choice.modules, choice.names) : [];
	for (const step of steps.filter(({ when }) => when === "before")) {
		// Without its template folder Templater could run the templates while they are written.
		if (!(await attempt(step.label, () => step.apply()))) return result;
	}
	const plan = planImport(plugin, choice);
	result.kept = plan.kept.length;
	for (const folder of plan.folders) await attempt(folder, () => ensureFolder(app, normalizePath(folder)));
	for (const { path, text } of plan.create) {
		const done = await attempt(path, async () => {
			const target = normalizePath(path);
			await ensureFolder(app, target.slice(0, target.lastIndexOf("/")));
			await app.vault.create(target, text);
		});
		if (done) result.created++;
	}
	await attempt(snippetPath(app), async () => {
		const { adapter } = app.vault;
		const target = snippetPath(app);
		if (await adapter.exists(target)) return;
		const folder = target.slice(0, target.lastIndexOf("/"));
		if (!(await adapter.exists(folder))) await adapter.mkdir(folder);
		await adapter.write(target, files[SNIPPET_PATH] ?? "");
	});
	for (const step of steps.filter(({ when }) => when === "after")) await attempt(step.label, () => step.apply());
	settings.quickSetup = {
		modules: [...new Set([...settings.quickSetup.modules, ...choice.modules])],
		folders: { ...settings.quickSetup.folders, ...Object.fromEntries(Object.entries(choice.names).filter(([from, to]) => from !== to)) },
	};
	await attempt("VaultMate settings", () => plugin.saveSettings());
	return result;
}

/** The checks of this vault, or null when it has no pro vault. */
async function runVaultCheck(plugin: VaultMatePlugin): Promise<CheckItem[] | null> {
	const { app, settings } = plugin;
	const exists = pathTaken(app);
	const known = new Set<string>(MODULES.map(({ id }) => id));
	const saved = settings.quickSetup.modules.filter((id): id is ModuleId => known.has(id));
	const modules = saved.length > 0 ? new Set(saved) : detectModules(files, exists);
	if (modules.size === 0) return null;
	return checkVault(files, {
		modules,
		names: settings.quickSetup.folders,
		exists,
		bases: corePluginOn(app, "bases"),
		dailyNotes: corePluginOn(app, "daily-notes"),
		dailyTemplate: dailyOptions(app)?.template,
		tasks: pluginState(app, "obsidian-tasks-plugin"),
		templater: pluginState(app, "templater-obsidian"),
		templaterSettings: templater(app)?.settings,
		snippetFile: await app.vault.adapter.exists(snippetPath(app)),
		snippetOn: snippetOn(app),
		projectTemplate: settings.projects.newProjectTemplate,
		tags: { project: settings.projects.tag, decision: settings.journal.decisionTag, idea: settings.ideas.tag },
	});
}

export async function openVaultCheck(plugin: VaultMatePlugin): Promise<void> {
	const items = await runVaultCheck(plugin);
	new VaultCheckModal(plugin.app, items, () => new QuickSetupModal(plugin, files).open()).open();
}
