// Check vault setup: what the pro vault needs to work, and what to do when something is missing. Pure.
import { MODULES, moduleOf, planSetup, SNIPPET_PATH, TEMPLATES_ROOT, withFolderNames, type FolderNames, type ModuleId, type ProFiles } from "./pro-vault";
import { missingFolderTemplates, type PluginState, type TemplaterSettings } from "./obsidian-config";

export interface VaultState {
	modules: ReadonlySet<ModuleId>;
	names: FolderNames;
	exists: (path: string) => boolean;
	bases: boolean;
	dailyNotes: boolean;
	dailyTemplate: string | undefined;
	tasks: PluginState;
	templater: PluginState;
	templaterSettings: TemplaterSettings | undefined;
	snippetFile: boolean;
	snippetOn: boolean;
	projectTemplate: string;
	tags: { project: string; decision: string; idea: string };
}

export interface CheckItem {
	name: string;
	ok: boolean;
	/** What is right, or what to do. */
	text: string;
}

const PLUGIN_FIX: Record<Exclude<PluginState, "on">, string> = {
	off: "Turn it on in Settings, Community plugins.",
	missing: "Install it from Settings, Community plugins, Browse.",
};

/** The modules found in a vault made without Quick setup (from the zip): those whose first page is there. */
export function detectModules(files: ProFiles, exists: (path: string) => boolean): Set<ModuleId> {
	const landing = ["00-Accueil/Accueil.md", "10-Projets/Projets.md", "35-Réunions/Réunions.md", "40-Zettelkasten/Zettelkasten.md", "30-Journal/Journal.md", "99-Guide/Guide d'installation.md"];
	return new Set(landing.filter((path) => path in files && exists(path)).map((path) => moduleOf(path)).filter((id): id is ModuleId => id !== undefined));
}

export function checkVault(files: ProFiles, state: VaultState): CheckItem[] {
	const items: CheckItem[] = [];
	const add = (name: string, ok: boolean, good: string, fix: string): void => void items.push({ name, ok, text: ok ? good : fix });
	const { modules, names } = state;
	const named = (path: string): string => withFolderNames(path, names);

	add("Bases", state.bases, "The tables of the pages can show.", "Turn Bases on in Settings, Core plugins: the tables of the pages need it.");
	add("Tasks", state.tasks === "on", "The task lists can show.", state.tasks === "on" ? "" : `The task lists need the Tasks plugin. ${PLUGIN_FIX[state.tasks]}`);
	add("Templater", state.templater === "on", "The templates can run.", state.templater === "on" ? "" : `The templates need the Templater plugin. ${PLUGIN_FIX[state.templater]}`);

	const plan = planSetup(files, { modules, examples: false, names }, state.exists);
	for (const module of MODULES.filter(({ id }) => modules.has(id))) {
		const paths = module.paths.map(named);
		const gone = plan.create.map(({ path }) => path).filter((path) => paths.some((start) => path.startsWith(start)));
		add(module.name, gone.length === 0, "All its pages and templates are there.", `Missing: ${gone.join(", ")}. Run Quick setup again to create them.`);
	}

	const ts = state.templaterSettings;
	if (state.templater === "on" && ts) {
		const folder = named(TEMPLATES_ROOT);
		const own = (ts.templates_folder ?? "").replace(/^\/|\/$/g, "");
		add("Template folder", own !== "" && (folder === own || folder.startsWith(`${own}/`)), `Templater reads ${own}.`, `Set the template folder of Templater to ${folder}.`);
		const missing = missingFolderTemplates(ts, modules, names);
		const running = ts.trigger_on_file_creation === true && ts.enable_folder_templates !== false;
		add("Templates of new notes", running && missing.length === 0, "A new note starts from the template of its folder.", running ? `In Templater, add a folder template for ${missing.map((item) => item.folder).join(", ")}.` : "In Templater, turn on the trigger on new file creation and the folder templates.");
		const broken = (ts.folder_templates ?? []).filter((item) => item.template !== "" && !state.exists(item.template));
		if (broken.length > 0) add("Folder templates", false, "", `Templater points to templates that do not exist: ${broken.map((item) => item.template).join(", ")}.`);
	}
	if (modules.has("journal")) {
		const template = state.dailyTemplate?.replace(/\.md$/, "") ?? "";
		add("Daily notes", state.dailyNotes && template !== "" && state.exists(`${template}.md`), `Daily notes use ${template}.`, state.dailyNotes ? `Set the template of Daily notes to ${named("60-Templates/Daily pro")}.` : "Turn Daily notes on in Settings, Core plugins.");
	}
	if (modules.has("projects")) {
		const template = state.projectTemplate.replace(/\.md$/, "");
		add("Project template", template !== "" && state.exists(`${template}.md`), `New projects use ${template}.`, `Set the project template to ${named("60-Templates/Projet")} in the VaultMate settings.`);
	}
	const { tags } = state;
	add("Tags", tags.project === "project" && tags.decision === "decision" && tags.idea === "idea", "The pages and VaultMate use the same tags.", "The pages look for #project, #decision and #idea, but VaultMate uses other tags. Use the same ones in the VaultMate settings or in the pages.");
	add("Style", state.snippetFile && state.snippetOn, "The style of the pages is on.", state.snippetFile ? "Turn vault-pro on in Settings, Appearance, CSS snippets." : `The file ${SNIPPET_PATH} is missing. Run Quick setup again to create it.`);
	return items;
}
