// The runtime side of the app links: going back to the VaultMate Android app, and today's daily note on request.
import { moment, normalizePath, Notice, Platform, TFile, TFolder } from "obsidian";

import type VaultMatePlugin from "../../main";
import { backUrl, dailyNotePath, wantsBack, type BackKind, type BackResult } from "./back-link";
import { parseMonth, parseWeek, periodicNotePath, type PeriodicKind } from "./periodic-note";

/** Opens the app's `vaultmate://back` link. Mobile only: on desktop there is no app to return to. */
export function returnToApp(kind: BackKind, result: BackResult, reason?: string): void {
	if (Platform.isMobile) activeWindow.open(backUrl(kind, result, reason));
}

/** The core Daily notes plugin is not in the public typings. */
interface CommandsApi {
	commands?: Record<string, unknown>;
	executeCommandById(id: string): boolean;
}
interface InternalPluginsApi {
	getPluginById(id: string): { instance?: { options?: { folder?: string; format?: string } } } | undefined;
}

const WAIT_MS = 10_000;
const STEP_MS = 250;

/** `obsidian://vaultmate-daily?back=app`: has Obsidian open or create today's daily note (its own command, so the user's template applies). It never writes by itself. */
export function registerDailyLink(plugin: VaultMatePlugin): void {
	plugin.registerObsidianProtocolHandler("vaultmate-daily", (params) => void onDailyLink(plugin, wantsBack(params)));
}

async function onDailyLink(plugin: VaultMatePlugin, back: boolean): Promise<void> {
	const { app } = plugin;
	const { commands } = app as unknown as { commands: CommandsApi };
	const id = Object.keys(commands.commands ?? {}).find((key) => key === "daily-notes" || key.startsWith("daily-notes:"));
	if (!id) {
		fail(back, "The Daily notes core plugin is turned off. Turn it on in Obsidian to create today's note.");
		return;
	}
	const options = (app as unknown as { internalPlugins?: InternalPluginsApi }).internalPlugins?.getPluginById("daily-notes")?.instance?.options;
	// The `moment` typings are not installed here: the call is typed by hand.
	const name = (moment as unknown as () => { format(pattern: string): string })().format(options?.format?.trim() || "YYYY-MM-DD");
	const path = normalizePath(dailyNotePath(options?.folder, name));
	commands.executeCommandById(id);
	for (let waited = 0; waited <= WAIT_MS; waited += STEP_MS) {
		if (app.vault.getFileByPath(path)) {
			if (back) returnToApp("daily", "done");
			return;
		}
		await new Promise((resolve) => window.setTimeout(resolve, STEP_MS));
	}
	fail(back, "Today's daily note was not created. Check the Daily notes settings.");
}

function fail(back: boolean, message: string): void {
	new Notice(message);
	if (back) returnToApp("daily", "error");
}

/** The part of the Templater API used here; checked at run time because its shape is not guaranteed. */
interface TemplaterApi {
	create_new_note_from_template?: (template: TFile, folder?: TFolder | string, filename?: string, openNewNote?: boolean) => Promise<TFile | undefined>;
}

/** `obsidian://vaultmate-monthly?month=YYYY-MM&back=app` and `vaultmate-weekly?week=GGGG-Www&back=app`: open the period note, or create it from its Templater template. VaultMate never writes the note itself. */
export function registerPeriodicLinks(plugin: VaultMatePlugin): void {
	plugin.registerObsidianProtocolHandler("vaultmate-monthly", (params) => void onPeriodicLink(plugin, "monthly", parseMonth(params.month), wantsBack(params)));
	plugin.registerObsidianProtocolHandler("vaultmate-weekly", (params) => void onPeriodicLink(plugin, "weekly", parseWeek(params.week), wantsBack(params)));
}

async function onPeriodicLink(plugin: VaultMatePlugin, kind: PeriodicKind, period: string | undefined, back: boolean): Promise<void> {
	const { app } = plugin;
	const failPeriodic = (message: string, reason: string): void => {
		new Notice(message);
		if (back) returnToApp(kind, "failed", reason);
	};
	if (!period) {
		failPeriodic(`The ${kind === "monthly" ? "month" : "week"} in the link is not valid.`, "bad-period");
		return;
	}
	const { periodic } = plugin.settings;
	const folder = normalizePath(kind === "monthly" ? periodic.monthlyFolder : periodic.weeklyFolder);
	const templatePath = normalizePath(kind === "monthly" ? periodic.monthlyTemplate : periodic.weeklyTemplate);
	const path = normalizePath(periodicNotePath(folder, period));

	const existing = app.vault.getFileByPath(path);
	if (existing) {
		await app.workspace.getLeaf(false).openFile(existing);
		if (back) returnToApp(kind, "done");
		return;
	}
	const templater = (app as unknown as { plugins?: { plugins?: Record<string, { templater?: TemplaterApi } | undefined> } }).plugins?.plugins?.["templater-obsidian"]?.templater;
	const create = templater?.create_new_note_from_template;
	if (!templater || typeof create !== "function") {
		failPeriodic("The Templater plugin is needed to create this note. Turn it on, or create the note in Obsidian yourself.", "no-templater");
		return;
	}
	const template = app.vault.getFileByPath(templatePath);
	if (!template) {
		failPeriodic(`The template ${templatePath} was not found. Check it in the VaultMate settings.`, "no-template");
		return;
	}
	try {
		let target: TFolder | string = folder;
		if (folder !== "" && folder !== "/") target = app.vault.getFolderByPath(folder) ?? (await app.vault.createFolder(folder));
		await create.call(templater, template, target, period, true);
	} catch (error) {
		console.error("VaultMate: could not create the period note", error);
		failPeriodic("The note could not be created from its template. Check the template and the folder in the VaultMate settings.", "create-failed");
		return;
	}
	if (!(await waitForIndexed(plugin, path))) {
		failPeriodic("The note was not created. Check the template and the folder in the VaultMate settings.", "not-created");
		return;
	}
	if (back) returnToApp(kind, "done");
}

/** The file once it exists and Obsidian has read its metadata, or undefined after the wait. */
async function waitForIndexed(plugin: VaultMatePlugin, path: string): Promise<TFile | undefined> {
	const { vault, metadataCache } = plugin.app;
	for (let waited = 0; waited <= WAIT_MS; waited += STEP_MS) {
		const file = vault.getFileByPath(path);
		if (file && metadataCache.getFileCache(file)) return file;
		await new Promise((resolve) => window.setTimeout(resolve, STEP_MS));
	}
	return undefined;
}
