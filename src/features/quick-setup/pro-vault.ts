// What Quick setup can import, and the plan of an import: which files to write, with which text, and which
// ones are already there. Pure: no Obsidian import, so Vitest tests it on the real pages.

export type ModuleId = "base" | "projects" | "meetings" | "zettelkasten" | "journal" | "guide";

export interface SetupModule {
	id: ModuleId;
	name: string;
	desc: string;
	/** Beginnings of the paths that belong to the module. */
	paths: readonly string[];
	/** Folders the module needs even while they are empty. */
	folders: readonly string[];
}

export const SNIPPET_PATH = "snippets/vault-pro.css";
export const TEMPLATES_ROOT = "60-Templates";
export const HOME_PATH = "00-Accueil/Accueil.md";

export const MODULES: readonly SetupModule[] = [
	{ id: "base", name: "Home and Inbox", desc: "The dashboard, the Inbox, the user guide and the style of the pages. Always included.", paths: ["00-Accueil/", "01-Inbox/", "99-Guide/Mode d'emploi", "60-Templates/Note rapide", SNIPPET_PATH], folders: [] },
	{ id: "projects", name: "Projects", desc: "The projects dashboard, the archive, and the project and decision record templates.", paths: ["10-Projets/", "90-Archives/", "60-Templates/Projet", "60-Templates/Décision"], folders: [] },
	{ id: "meetings", name: "Meetings", desc: "The meetings page and a template that asks for the project and the participants.", paths: ["35-Réunions/", "60-Templates/Réunion"], folders: [] },
	{ id: "zettelkasten", name: "Zettelkasten", desc: "Knowledge notes by domain, with templates for a domain, a permanent note and a reading note.", paths: ["40-Zettelkasten/", "60-Templates/Note permanente", "60-Templates/Note de lecture", "60-Templates/Domaine de savoir"], folders: ["40-Zettelkasten/Domaines", "40-Zettelkasten/Permanentes", "40-Zettelkasten/Littérature"] },
	{ id: "journal", name: "Journal and 1:1", desc: "The daily note, and a page that prepares the 1:1 with your manager from the activity since the last one.", paths: ["30-Journal/", "60-Templates/Daily pro", "60-Templates/Préparation 1-1", "61-Subtemplates/"], folders: ["30-Journal/Daily", "30-Journal/1-1"] },
	{ id: "guide", name: "Work computer guide", desc: "How to install Obsidian and this vault on a work computer.", paths: ["99-Guide/Guide d'installation"], folders: [] },
];

/** The new notes of a folder start from a template (Templater's folder templates). */
export const FOLDER_TEMPLATES: ReadonlyArray<{ module: ModuleId; folder: string; template: string }> = [
	{ module: "base", folder: "01-Inbox", template: "60-Templates/Note rapide.md" },
	{ module: "meetings", folder: "35-Réunions", template: "60-Templates/Réunion.md" },
	{ module: "zettelkasten", folder: "40-Zettelkasten/Domaines", template: "60-Templates/Domaine de savoir.md" },
	{ module: "zettelkasten", folder: "40-Zettelkasten/Permanentes", template: "60-Templates/Note permanente.md" },
	{ module: "zettelkasten", folder: "40-Zettelkasten/Littérature", template: "60-Templates/Note de lecture.md" },
	{ module: "journal", folder: "30-Journal/1-1", template: "60-Templates/Préparation 1-1.md" },
];

export type ProFiles = Readonly<Record<string, string>>;
/** Top folder of the pro vault -> its name in this vault. A folder that is missing here keeps its name. */
export type FolderNames = Readonly<Record<string, string>>;

export function moduleOf(path: string): ModuleId | undefined {
	return MODULES.find((module) => module.paths.some((start) => path.startsWith(start)))?.id;
}

const rootOf = (path: string): string => path.slice(0, path.indexOf("/"));

/** The top folders the chosen modules use, sorted. */
export function rootsOf(files: ProFiles, modules: ReadonlySet<ModuleId>): string[] {
	const roots = Object.keys(files).filter((path) => path !== SNIPPET_PATH && modules.has(moduleOf(path) ?? "base")).map(rootOf);
	return [...new Set(roots)].sort();
}

/** An example note carries the `exemple` tag in its properties. */
export function isExample(text: string): boolean {
	const end = text.startsWith("---\n") ? text.indexOf("\n---\n", 4) : -1;
	return end > 0 && /^\s+- exemple$/m.test(text.slice(0, end));
}

/** Error message for a folder name as typed, or undefined. */
export function validateFolderName(name: string): string | undefined {
	if (name === "") return "Enter a folder name.";
	if (/["'\\:*?<>|#^[\]`{}$%]/.test(name)) return `"${name}" has a character that links or queries cannot hold.`;
	if (name.split("/").some((part) => part.startsWith(".") || part.trim() !== part)) return `"${name}" is not a folder name Obsidian can show.`;
	return undefined;
}

/** Error message for the folder names as a whole: each valid, and no two the same. */
export function validateFolders(roots: readonly string[], names: FolderNames): string | undefined {
	const seen = new Set<string>();
	for (const root of roots) {
		const name = names[root] ?? root;
		const error = validateFolderName(name);
		if (error) return error;
		if (seen.has(name.toLowerCase())) return `Two folders are named "${name}".`;
		seen.add(name.toLowerCase());
	}
	return undefined;
}

/** `text` (a path or the text of a page) with every top folder under its name in this vault. */
export function withFolderNames(text: string, names: FolderNames): string {
	const roots = Object.keys(names).filter((root) => names[root] !== root);
	if (roots.length === 0) return text;
	const pattern = new RegExp(`(?<![\\p{L}\\p{N}_-])(?:${roots.join("|")})(?![\\p{L}\\p{N}_-])`, "gu");
	return text.replace(pattern, (root) => names[root] ?? root);
}

/**
 * The text of a page without what points to pages that will not exist: sections whose table reads a missing
 * folder, table rows and tiles about it, and links (removed from the navigation, plain text elsewhere).
 */
export function prunePage(text: string, missing: { roots: readonly string[]; pages: ReadonlySet<string> }): string {
	if (missing.pages.size === 0) return text;
	const { roots, pages } = missing;
	const names = new Set([...pages].map((page) => page.slice(page.lastIndexOf("/") + 1)));
	const isMissing = (target: string): boolean => pages.has(target) || names.has(target);

	// Sections: from a level 1 or 2 heading to the next one, code blocks aside.
	const sections: string[][] = [[]];
	let fenced = false;
	for (const line of text.split("\n")) {
		if (line.startsWith("```")) fenced = !fenced;
		if (!fenced && /^#{1,2} /.test(line)) sections.push([]);
		sections[sections.length - 1]?.push(line);
	}
	// Four spaces: a filter of the table itself, not one inside a `not:`.
	const reads = (line: string): boolean => roots.some((root) => line.startsWith(`    - file.inFolder("${root}`) || line === `path includes ${root}`);
	const kept = sections.filter((section) => !section.some(reads)).flat();

	const out: string[] = [];
	let nav = false;
	for (const line of kept) {
		if (line.startsWith("> [!pro-nav]")) nav = true;
		else if (!line.startsWith(">")) nav = false;
		if (/^>? ?\|/.test(line) && roots.some((root) => line.includes(`\`${root}`))) continue;
		const tile = /^> - \[\[([^\]|]+)\|/.exec(line);
		if (tile && isMissing(tile[1] ?? "")) continue;
		out.push(
			line.replace(/( ?)\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, (link: string, space: string, target: string, label: string | undefined) => {
				if (!isMissing(target)) return link;
				return nav ? "" : space + (label ?? target.slice(target.lastIndexOf("/") + 1));
			}),
		);
	}
	return out.join("\n");
}

export interface SetupChoice {
	modules: ReadonlySet<ModuleId>;
	examples: boolean;
	names: FolderNames;
}

export interface SetupPlan {
	/** Notes to create, in path order. The style snippet is apart: it goes to the configuration folder. */
	create: Array<{ path: string; text: string }>;
	/** Paths already in the vault: they are left as they are. */
	kept: string[];
	folders: string[];
}

/** The plan of an import. `exists` tells whether a path (as named in this vault) is taken. */
export function planSetup(files: ProFiles, choice: SetupChoice, exists: (path: string) => boolean): SetupPlan {
	const target = (path: string): string => withFolderNames(path, choice.names);
	const pages = Object.keys(files).filter((path) => path !== SNIPPET_PATH).sort();
	const wanted = pages.filter((path) => choice.modules.has(moduleOf(path) ?? "base") && (choice.examples || !isExample(files[path] ?? "")));
	const wantedSet = new Set(wanted);
	const absent = pages.filter((path) => !wantedSet.has(path) && !exists(target(path)));
	const present = new Set(rootsOf(files, choice.modules));
	const roots = [...new Set(absent.map(rootOf))].filter((root) => !present.has(root));
	const missing = { roots, pages: new Set(absent.map((path) => path.replace(/\.md$/, ""))) };

	const plan: SetupPlan = { create: [], kept: [], folders: [] };
	for (const path of wanted) {
		if (exists(target(path))) plan.kept.push(target(path));
		else plan.create.push({ path: target(path), text: withFolderNames(prunePage(files[path] ?? "", missing), choice.names) });
	}
	plan.folders = MODULES.filter((module) => choice.modules.has(module.id)).flatMap((module) => module.folders.map(target)).filter((folder) => !exists(folder));
	return plan;
}
