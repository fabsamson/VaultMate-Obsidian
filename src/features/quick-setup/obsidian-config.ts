// The settings Quick setup fills in and Check vault setup reads: VaultMate's own, and those of Obsidian and
// Templater, which are not in the public typings. Every access is checked at run time; a setting that already
// has a value is never changed.
import type { App } from "obsidian";

import type VaultMatePlugin from "../../main";
import { FOLDER_TEMPLATES, SNIPPET_PATH, TEMPLATES_ROOT, withFolderNames, type FolderNames, type ModuleId } from "./pro-vault";

export interface TemplaterSettings {
	templates_folder?: string;
	trigger_on_file_creation?: boolean;
	enable_folder_templates?: boolean;
	folder_templates?: Array<{ folder: string; template: string }>;
}
interface TemplaterPlugin {
	settings?: TemplaterSettings;
	save_settings?: () => Promise<void>;
	event_handler?: { update_trigger_file_on_creation?: () => void };
}
interface DailyOptions {
	folder?: string;
	format?: string;
	template?: string;
}
interface CorePlugin {
	enabled?: boolean;
	instance?: { options?: DailyOptions };
	saveData?: (data: unknown) => Promise<void>;
}
interface HiddenApi {
	plugins?: { plugins?: Record<string, unknown>; manifests?: Record<string, unknown> };
	internalPlugins?: { getPluginById?: (id: string) => CorePlugin | null | undefined };
	customCss?: { enabledSnippets?: Set<string>; readSnippets?: () => Promise<void>; setCssEnabledStatus?: (name: string, enabled: boolean) => void };
}

const hidden = (app: App): HiddenApi => app as unknown as HiddenApi;
const SNIPPET_NAME = "vault-pro";

export type PluginState = "on" | "off" | "missing";

export function pluginState(app: App, id: string): PluginState {
	const { plugins } = hidden(app);
	if (plugins?.plugins?.[id]) return "on";
	return plugins?.manifests?.[id] ? "off" : "missing";
}

export function corePluginOn(app: App, id: string): boolean {
	return hidden(app).internalPlugins?.getPluginById?.(id)?.enabled === true;
}

export function templater(app: App): TemplaterPlugin | undefined {
	return hidden(app).plugins?.plugins?.["templater-obsidian"] as TemplaterPlugin | undefined;
}

export function dailyOptions(app: App): DailyOptions | undefined {
	return hidden(app).internalPlugins?.getPluginById?.("daily-notes")?.instance?.options;
}

export function snippetPath(app: App): string {
	return `${app.vault.configDir}/${SNIPPET_PATH}`;
}

export function snippetOn(app: App): boolean {
	return hidden(app).customCss?.enabledSnippets?.has(SNIPPET_NAME) === true;
}

export async function enableSnippet(app: App): Promise<void> {
	const css = hidden(app).customCss;
	await css?.readSnippets?.();
	css?.setCssEnabledStatus?.(SNIPPET_NAME, true);
}

/** The folder templates of the chosen modules whose folder has none yet, under this vault's folder names. */
export function missingFolderTemplates(settings: TemplaterSettings, modules: ReadonlySet<ModuleId>, names: FolderNames): Array<{ folder: string; template: string }> {
	const taken = new Set((settings.folder_templates ?? []).map(({ folder }) => folder.replace(/\/$/, "")));
	return FOLDER_TEMPLATES.filter(({ module }) => modules.has(module))
		.map(({ folder, template }) => ({ folder: withFolderNames(folder, names), template: withFolderNames(template, names) }))
		.filter(({ folder }) => !taken.has(folder));
}

/**
 * Templater runs the commands of any new file outside its template folder, so it would run our templates while
 * they are written. True when that is the case for `folder`.
 */
export function wouldRunTemplates(settings: TemplaterSettings | undefined, folder: string): boolean {
	if (settings?.trigger_on_file_creation !== true) return false;
	const own = (settings.templates_folder ?? "").replace(/^\/|\/$/g, "");
	return own === "" || (folder !== own && !folder.startsWith(`${own}/`));
}

export interface ConfigStep {
	/** What will change, for the preview. */
	label: string;
	/** "before": must be set before the files are written. */
	when: "before" | "after";
	apply(): void | Promise<void>;
}

/** The settings that are still empty and that the chosen modules need. */
export function configSteps(plugin: VaultMatePlugin, modules: ReadonlySet<ModuleId>, names: FolderNames): ConfigStep[] {
	const { app, settings } = plugin;
	const named = (path: string): string => withFolderNames(path, names);
	const steps: ConfigStep[] = [];
	const own = (label: string, change: () => void): void => {
		steps.push({
			label: `VaultMate: ${label}`,
			when: "after",
			apply: async () => {
				change();
				await plugin.saveSettings();
				plugin.onSettingsChanged();
			},
		});
	};
	const inbox = named("01-Inbox");
	if (settings.weekly.inboxFolder === "") own(`the weekly review looks at ${inbox}`, () => (settings.weekly.inboxFolder = inbox));
	if (settings.ideas.newNoteFolder === "") own(`notes made from ideas go to ${inbox}`, () => (settings.ideas.newNoteFolder = inbox));
	if (modules.has("projects") && settings.projects.newProjectFolder === "" && settings.projects.newProjectTemplate === "") {
		own(`new projects go to ${named("10-Projets")}, from the Projet template`, () => {
			settings.projects.newProjectFolder = named("10-Projets");
			settings.projects.newProjectTemplate = named("60-Templates/Projet.md");
		});
	}
	const daily = hidden(app).internalPlugins?.getPluginById?.("daily-notes");
	const options = daily?.instance?.options;
	if (modules.has("journal") && options && !options.folder && !options.template) {
		steps.push({
			label: `Daily notes: folder ${named("30-Journal/Daily")}, template Daily pro`,
			when: "after",
			apply: async () => {
				options.folder = named("30-Journal/Daily");
				options.template = named("60-Templates/Daily pro");
				await daily?.saveData?.(options);
			},
		});
	}
	const tp = templater(app);
	const ts = tp?.settings;
	if (tp && ts) {
		const folder = named(TEMPLATES_ROOT);
		if (!ts.templates_folder || ts.templates_folder === "/") {
			steps.push({
				label: `Templater: template folder ${folder}`,
				when: "before",
				apply: async () => {
					ts.templates_folder = folder;
					await tp.save_settings?.();
				},
			});
		}
		const added = missingFolderTemplates(ts, modules, names);
		if (added.length > 0 || ts.trigger_on_file_creation !== true) {
			steps.push({
				label: `Templater: run on new files, with a template for ${added.map((item) => item.folder).join(", ") || "the new folders"}`,
				when: "after",
				apply: async () => {
					// Templater keeps one empty row by default.
					ts.folder_templates = [...(ts.folder_templates ?? []).filter((item) => item.folder !== "" || item.template !== ""), ...added];
					ts.enable_folder_templates = true;
					ts.trigger_on_file_creation = true;
					await tp.save_settings?.();
					tp.event_handler?.update_trigger_file_on_creation?.();
				},
			});
		}
	}
	if (!snippetOn(app)) steps.push({ label: "Appearance: turn the vault-pro style on", when: "after", apply: () => enableSnippet(app) });
	return steps;
}
