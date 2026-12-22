// The Quick setup window: the modules, the folder names, and the exact list of what will be written.
import { cleanFolderPath } from "../../core/settings-model";
import type VaultMatePlugin from "../../main";
import { createDisclosure, createSectionHeader } from "../../ui/components";
import { JournalModal } from "../journal/journal-modals";
import { configSteps, templater, wouldRunTemplates } from "./obsidian-config";
import { HOME_PATH, MODULES, rootsOf, TEMPLATES_ROOT, validateFolders, withFolderNames, type ModuleId, type ProFiles, type SetupChoice } from "./pro-vault";
import { openVaultCheck, planImport, runImport } from "./quick-setup";

export interface SetupResult {
	created: number;
	kept: number;
	/** Files and settings that could not be written. */
	failed: string[];
}

const files = (count: number): string => `${count} ${count === 1 ? "file" : "files"}`;

export class QuickSetupModal extends JournalModal {
	private readonly modules = new Set<ModuleId>(MODULES.map(({ id }) => id));
	private readonly names: Record<string, string>;
	private examples = false;
	private configure = true;

	public constructor(
		private readonly plugin: VaultMatePlugin,
		private readonly pages: ProFiles,
	) {
		super(plugin.app);
		this.names = { ...plugin.settings.quickSetup.folders };
		// Templates go where Templater already looks for them.
		const own = cleanFolderPath(templater(plugin.app)?.settings?.templates_folder ?? "");
		if (own !== "" && !this.names[TEMPLATES_ROOT]) this.names[TEMPLATES_ROOT] = own;
	}

	public onOpen(): void {
		const { contentEl } = this;
		createSectionHeader(contentEl, "Quick setup");
		contentEl.createEl("p", { text: "Add a set of linked work pages, written in French, to this vault. Notes that already exist are never changed." });

		for (const module of MODULES) {
			this.check(contentEl, module.name, module.desc, true, module.id === "base", (on) => {
				if (on) this.modules.add(module.id);
				else this.modules.delete(module.id);
				drawFolders();
				update();
			});
		}
		createSectionHeader(contentEl, "Options");
		this.check(contentEl, "Example notes", "A made-up project with its meetings, 1:1 and knowledge notes, tagged exemple.", this.examples, false, (on) => {
			this.examples = on;
			update();
		});
		this.check(contentEl, "Fill in the settings", "Set the folders and templates in VaultMate, Daily notes and Templater, only where nothing is set yet.", this.configure, false, (on) => {
			this.configure = on;
			update();
		});

		const folders = createDisclosure(contentEl, { label: "Folder names" });
		const drawFolders = (): void => {
			folders.body.empty();
			for (const root of rootsOf(this.pages, this.modules)) {
				const row = folders.body.createEl("label", { cls: "vaultmate-field" });
				row.createSpan({ cls: "vaultmate-field-label", text: root });
				const input = row.createEl("input", { cls: "vaultmate-input", value: this.names[root] ?? root, attr: { type: "text" } });
				input.addEventListener("input", () => {
					this.names[root] = cleanFolderPath(input.value);
					update();
				});
			}
		};
		const preview = createDisclosure(contentEl, { label: "What will be written" });
		const error = contentEl.createEl("p", { cls: "vaultmate-setup-error", attr: { role: "alert" } });
		const actions = contentEl.createDiv({ cls: "vaultmate-actions" });
		this.button(actions, "Cancel", false, () => this.close());
		const send = this.button(actions, "", true, () => void submit());

		const update = (): void => {
			const problem = this.problem();
			error.setText(problem ?? "");
			error.hidden = !problem;
			preview.body.empty();
			send.disabled = !!problem;
			send.setText("Create the pages");
			if (problem) return;
			const plan = planImport(this.plugin, this.choice());
			const steps = this.configure ? configSteps(this.plugin, this.modules, this.names) : [];
			send.setText(plan.create.length > 0 ? `Create ${files(plan.create.length)}` : "Apply");
			this.paths(preview.body, `Created · ${plan.create.length}`, plan.create.map(({ path }) => path));
			this.paths(preview.body, `Already there, not changed · ${plan.kept.length}`, plan.kept);
			this.paths(preview.body, `Settings filled in · ${steps.length}`, steps.map(({ label }) => label));
		};
		const submit = async (): Promise<void> => {
			send.disabled = true;
			send.setText("Creating…");
			this.showResult(await runImport(this.plugin, this.choice(), this.configure));
		};
		drawFolders();
		update();
	}

	private choice(): SetupChoice {
		return { modules: this.modules, examples: this.examples, names: this.names };
	}

	private problem(): string | undefined {
		const invalid = validateFolders(rootsOf(this.pages, this.modules), this.names);
		if (invalid) return invalid;
		const settings = templater(this.app)?.settings;
		const target = this.names[TEMPLATES_ROOT] ?? TEMPLATES_ROOT;
		// With "Fill in the settings", an empty template folder is set before anything is written.
		const willSet = this.configure && !cleanFolderPath(settings?.templates_folder ?? "");
		if (willSet || !wouldRunTemplates(settings, target)) return undefined;
		const own = cleanFolderPath(settings?.templates_folder ?? "");
		return own === ""
			? "Templater runs on every new file and has no template folder: it would run these templates now. Turn on Fill in the settings, or set its template folder first."
			: `Templater runs on every new file outside ${own}: it would run these templates now. Put the templates in ${own}.`;
	}

	private check(parent: HTMLElement, name: string, desc: string, on: boolean, locked: boolean, change: (on: boolean) => void): void {
		const row = parent.createEl("label", { cls: "vaultmate-setup-module" });
		const box = row.createEl("input", { attr: { type: "checkbox" } });
		box.checked = on;
		box.disabled = locked;
		box.addEventListener("change", () => change(box.checked));
		const text = row.createDiv();
		text.createEl("strong", { text: name });
		text.createDiv({ cls: "vaultmate-muted", text: desc });
	}

	private paths(parent: HTMLElement, title: string, rows: readonly string[]): void {
		if (rows.length === 0) return;
		parent.createEl("strong", { text: title });
		const list = parent.createEl("ul", { cls: "vaultmate-setup-paths" });
		for (const row of rows) list.createEl("li", { text: row });
	}

	private showResult(result: SetupResult): void {
		const { contentEl } = this;
		contentEl.empty();
		createSectionHeader(contentEl, result.failed.length === 0 ? "Your pages are ready" : "Some items could not be written");
		contentEl.createEl("p", { text: `${files(result.created)} created, ${result.kept} already there and not changed.` });
		if (result.failed.length > 0) this.paths(contentEl, "Not written", result.failed);
		const actions = contentEl.createDiv({ cls: "vaultmate-actions" });
		this.button(actions, "Check setup", false, () => {
			this.close();
			void openVaultCheck(this.plugin);
		});
		this.button(actions, "Open home page", true, () => {
			this.close();
			void this.app.workspace.openLinkText(withFolderNames(HOME_PATH, this.names), "", false);
		}).focus();
	}
}
