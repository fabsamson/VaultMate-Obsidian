import { Notice, PluginSettingTab, SecretComponent, type Setting, type SettingDefinitionItem } from "obsidian";

import { validateBaseUrl } from "./core/ai/endpoint";
import { DEFAULT_SETTINGS, MAX_CONNECTIONS, validateActionsFolder, validateDistinctCollectionProperties, validateDistinctIdeaTag, validateDistinctProperties, validateDistinctTags, validateSeedSubtag, cleanSeedSubtag, cleanProjectTag, validateProjectTag, validatePropertyList, validatePropertyName, validateTag, validateTracksTitle, parseList, cleanFolderPath } from "./core/settings-model";
import { createDefaultActions } from "./features/ai-actions/default-actions";
import { createNewAction } from "./features/ai-actions/new-action";
import type VaultMatePlugin from "./main";

/** Settings stored as a list but edited as comma-separated text. */
const LIST_KEYS = new Set(["context.excludedFolders", "context.peopleProperties"]);
/** Settings stored as a number but edited in a dropdown, which holds text. */
const NUMBER_KEYS = new Set(["context.maxConnections", "weekly.staleDays"]);

/** Controls use `feature.name` keys (`journal.enabled`), which map to the nested settings object. */
export class VaultMateSettingTab extends PluginSettingTab {
	public constructor(private readonly plugin: VaultMatePlugin) {
		super(plugin.app, plugin);
	}

	public getSettingDefinitions(): SettingDefinitionItem[] {
		const { journal, ideas, location, collections } = this.plugin.settings;
		const propertyValidator = (index: 0 | 1 | 2) => (value: string): string | undefined => {
			const names = [location.latitudeProperty, location.longitudeProperty, location.labelProperty];
			names[index] = value;
			return validatePropertyName(value) ?? validateDistinctProperties(names);
		};
		return [
			{
				type: "group",
				heading: "Appearance",
				items: [
					{
						name: "Scene banner",
						desc: "Show the scene of the hour at the top of the VaultMate panel. Turn it off for a plainer panel that starts with its title.",
						control: { type: "toggle", key: "ui.banner" },
					},
					{
						name: "Animations",
						desc: "Animate the scene at the top of the VaultMate panel and the stamp that lands when you close a review, sort an idea or finish a track. They are always still when your system asks for reduced motion.",
						control: { type: "toggle", key: "ui.animations" },
					},
					{
						name: "Open page guides on first visit",
						desc: "Open the guide of a page of the VaultMate panel by itself the first time you visit it. The ? button at the top right of the page always opens it.",
						control: { type: "toggle", key: "guides.autoOpen" },
					},
				],
			},
			{
				type: "group",
				heading: "Ideas",
				items: [
					{
						name: "Enable ideas",
						desc: "Capture ideas as task lines in any note and sort them later: a new note, an addition to a note, a decision, a prediction, or nothing.",
						control: { type: "toggle", key: "ideas.enabled" },
					},
					{
						name: "Idea tag",
						desc: "Lines with this tag are ideas. Enter it without #.",
						control: {
							type: "text",
							key: "ideas.tag",
							placeholder: DEFAULT_SETTINGS.ideas.tag,
							validate: (value) => validateTag(value) ?? validateDistinctIdeaTag(value, journal.decisionTag) ?? validateDistinctIdeaTag(value, journal.predictionTag),
						},
					},
					{
						name: "Project seed sub-tag",
						desc: "Sub-tag of the idea tag for ideas that wait to become a project, such as projet for #idea/projet. Seeds leave the lists of ideas to tend and the project notes. Enter it without #. Leave empty to turn project seeds off.",
						control: { type: "text", key: "ideas.seedSubtag", placeholder: "No project seeds", validate: validateSeedSubtag },
					},
					{
						name: "New note folder",
						desc: "Folder of the notes created from ideas. Leave empty to use the location Obsidian sets for new notes.",
						control: { type: "folder", key: "ideas.newNoteFolder", placeholder: "Default location for new notes" },
					},
					{
						name: "New note template",
						desc: "Optional note used as the template of notes created from ideas. It can use {{title}}, {{idea}}, {{source}} and {{date}}.",
						control: { type: "file", key: "ideas.newNoteTemplate", placeholder: "No template", filter: (file) => file.extension === "md" },
					},
				],
			},
			{
				type: "group",
				heading: "Projects",
				items: [
					{
						name: "Enable projects",
						desc: "Move the tracks of a project note between statuses (explore, backlog, in progress, done, dropped), promote its ideas to tracks and start new projects.",
						control: { type: "toggle", key: "projects.enabled" },
					},
					{
						name: "Project tag",
						desc: "A note is a project when this tag is in its tags property. Text tags and subtags do not count.",
						control: { type: "text", key: "projects.tag", placeholder: DEFAULT_SETTINGS.projects.tag, validate: validateProjectTag },
					},
					{
						name: "Tracks section title",
						desc: "Heading of the Tracks section VaultMate creates in a note that has none. It needs the \u{1F9ED} symbol or the word track or tracks.",
						control: { type: "text", key: "projects.tracksTitle", placeholder: DEFAULT_SETTINGS.projects.tracksTitle, validate: validateTracksTitle },
					},
					{
						name: "Project folder",
						desc: "Folder of the notes created by New project. Leave empty to use the vault root.",
						control: { type: "folder", key: "projects.newProjectFolder", placeholder: "Vault root" },
					},
					{
						name: "Project template",
						desc: "Optional note used as the template of new projects. It can use {{title}} and {{date}}; VaultMate adds the project tag to its tags property. Leave empty for the built-in skeleton (Ideas and Notes sections).",
						control: { type: "file", key: "projects.newProjectTemplate", placeholder: "Built-in skeleton", filter: (file) => file.extension === "md" },
					},
				],
			},
			{
				type: "group",
				heading: "Month and week notes",
				items: [
					{
						name: "Monthly note template",
						desc: "Templater template used when the VaultMate app asks for a month's note that does not exist yet. It needs the Templater plugin.",
						control: { type: "file", key: "periodic.monthlyTemplate", placeholder: DEFAULT_SETTINGS.periodic.monthlyTemplate, filter: (file) => file.extension === "md" },
					},
					{
						name: "Monthly notes folder",
						desc: "Folder of the monthly notes, named like 2026-10.",
						control: { type: "folder", key: "periodic.monthlyFolder", placeholder: DEFAULT_SETTINGS.periodic.monthlyFolder },
					},
					{
						name: "Weekly note template",
						desc: "Templater template used when the VaultMate app asks for a week's note that does not exist yet. It needs the Templater plugin.",
						control: { type: "file", key: "periodic.weeklyTemplate", placeholder: DEFAULT_SETTINGS.periodic.weeklyTemplate, filter: (file) => file.extension === "md" },
					},
					{
						name: "Weekly notes folder",
						desc: "Folder of the weekly notes, named like 2026-W43.",
						control: { type: "folder", key: "periodic.weeklyFolder", placeholder: DEFAULT_SETTINGS.periodic.weeklyFolder },
					},
				],
			},
			{
				type: "group",
				heading: "Decision journal",
				items: [
					{
						name: "Enable decision journal",
						desc: "Track decisions and predictions written as task lines, and review them from the VaultMate panel.",
						control: { type: "toggle", key: "journal.enabled" },
					},
					{
						name: "Decision tag",
						desc: "Lines with this tag are decisions. Enter it without #.",
						control: {
							type: "text",
							key: "journal.decisionTag",
							placeholder: "decision",
							validate: (value) => validateTag(value) ?? validateDistinctTags(value, journal.predictionTag) ?? validateDistinctIdeaTag(ideas.tag, value),
						},
					},
					{
						name: "Prediction tag",
						desc: "Lines with this tag are predictions. Enter it without #.",
						control: {
							type: "text",
							key: "journal.predictionTag",
							placeholder: "prediction",
							validate: (value) => validateTag(value) ?? validateDistinctTags(journal.decisionTag, value) ?? validateDistinctIdeaTag(ideas.tag, value),
						},
					},
				],
			},
			{
				type: "group",
				heading: "Weekly review",
				items: [
					{
						name: "Inbox folder",
						desc: "The weekly review lists the notes waiting in this folder. Leave empty to skip the inbox.",
						control: { type: "text", key: "weekly.inboxFolder", placeholder: "No inbox" },
					},
					{
						name: "Projects without news",
						desc: "The weekly review lists the active projects that were not modified for this long.",
						control: { type: "dropdown", key: "weekly.staleDays", options: { "0": "Off", "7": "7 days", "14": "14 days", "30": "30 days" } },
					},
				],
			},
			{
				type: "group",
				heading: "New connections",
				items: [
					{
						name: "Enable new connections",
						desc: "Find a few notes that are not connected to the active note yet but whose ideas could work with it, with the reasons. Everything is computed on this device; nothing is sent anywhere.",
						control: { type: "toggle", key: "context.enabled" },
					},
					{
						name: "Excluded folders",
						desc: "Notes in these folders are never proposed. Separate folders with commas, for example Templates, Scripts.",
						control: { type: "text", key: "context.excludedFolders", placeholder: "Templates, Scripts" },
					},
					{
						name: "People and place properties",
						desc: "Two notes with the same value in one of these properties can be connected. Separate property names with commas.",
						control: { type: "text", key: "context.peopleProperties", placeholder: DEFAULT_SETTINGS.context.peopleProperties.join(", "), validate: validatePropertyList },
					},
					{
						name: "Maximum connections",
						desc: "Most connections shown for a note. Fewer is often better: nothing new is a normal result.",
						control: { type: "dropdown", key: "context.maxConnections", options: Object.fromEntries(Array.from({ length: MAX_CONNECTIONS }, (_, i) => [String(i + 1), String(i + 1)])) },
					},
				],
			},
			{
				type: "group",
				heading: "AI actions",
				items: [
					{
						name: "Enable AI actions",
						desc: "Run actions defined by files in your vault. Nothing is sent without a click and a preview of what leaves your vault.",
						control: { type: "toggle", key: "ai.enabled" },
					},
					{
						name: "AI base URL",
						desc: "OpenAI-compatible Chat Completions base URL. HTTPS is required, except for a local server.",
						control: { type: "text", key: "ai.baseUrl", placeholder: DEFAULT_SETTINGS.ai.baseUrl, validate: validateBaseUrl },
					},
					{
						name: "AI model",
						desc: "Model identifier supplied by your AI provider.",
						control: { type: "text", key: "ai.model", placeholder: DEFAULT_SETTINGS.ai.model, validate: (value) => (value.trim() ? undefined : "Enter an AI model identifier.") },
					},
					{
						name: "API key secret",
						desc: "Choose or create the named secret that holds your API key. It can be the same secret as another plugin's. The key itself is not saved in the plugin settings. A local server needs no key.",
						render: (setting) => this.addSecretPicker(setting),
					},
					{
						name: "Actions folder",
						desc: "Each Markdown file in this folder is an AI action.",
						control: { type: "folder", key: "ai.actionsFolder", placeholder: DEFAULT_SETTINGS.ai.actionsFolder, validate: validateActionsFolder },
					},
					{
						name: "Create default actions",
						desc: "Creates the Challenge this note, Recommend me and Next steps actions in the actions folder, without overwriting anything.",
						render: (setting) => setting.addButton((button) => button.setButtonText("Create actions").onClick(() => void this.createActions())),
					},
					{
						name: "New action",
						desc: "Creates a template action with every property explained, in the actions folder, and opens it.",
						render: (setting) => setting.addButton((button) => button.setButtonText("New action").onClick(() => void createNewAction(this.app, this.plugin.settings.ai.actionsFolder))),
					},
				],
			},
			{
				type: "group",
				heading: "Collections",
				items: [
					{
						name: "Collections folder",
						desc: "Folder of your collection notes (movies, series, books...). Leave empty to look in the whole vault. Used by the Recommend me action.",
						control: { type: "folder", key: "collections.folder", placeholder: "Whole vault" },
					},
					{
						name: "Type property",
						desc: "Property that tells what a note is, such as movie, series or book.",
						control: {
							type: "text",
							key: "collections.typeProperty",
							placeholder: DEFAULT_SETTINGS.collections.typeProperty,
							validate: (value) => validatePropertyName(value) ?? validateDistinctCollectionProperties(value, collections.ratingProperty),
						},
					},
					{
						name: "Rating property",
						desc: "Property that holds your rating from 0 to 10. 0 or empty means not rated.",
						control: {
							type: "text",
							key: "collections.ratingProperty",
							placeholder: DEFAULT_SETTINGS.collections.ratingProperty,
							validate: (value) => validatePropertyName(value) ?? validateDistinctCollectionProperties(collections.typeProperty, value),
						},
					},
				],
			},
			{
				type: "group",
				heading: "Location",
				items: [
					{
						name: "Enable location",
						desc: "Add a place to a note's properties by searching OpenStreetMap. A search is sent only when you press Search.",
						control: { type: "toggle", key: "location.enabled" },
					},
					{
						name: "Latitude property",
						desc: "Property that receives the latitude, as a number.",
						control: { type: "text", key: "location.latitudeProperty", placeholder: DEFAULT_SETTINGS.location.latitudeProperty, validate: propertyValidator(0) },
					},
					{
						name: "Longitude property",
						desc: "Property that receives the longitude, as a number.",
						control: { type: "text", key: "location.longitudeProperty", placeholder: DEFAULT_SETTINGS.location.longitudeProperty, validate: propertyValidator(1) },
					},
					{
						name: "Place label property",
						desc: "Property that receives the name of the place, as text.",
						control: { type: "text", key: "location.labelProperty", placeholder: DEFAULT_SETTINGS.location.labelProperty, validate: propertyValidator(2) },
					},
					{
						name: "Use the VaultMate Android app for the current position",
						desc: "On Android, adds a command that asks the VaultMate app for your current position. It needs the VaultMate app, which is optional; leave this off without it.",
						control: { type: "toggle", key: "location.androidApp" },
					},
				],
			},
		];
	}

	private addSecretPicker(setting: Setting): void {
		setting.addComponent((container) =>
			new SecretComponent(this.app, container).setValue(this.plugin.settings.ai.apiKeySecret).onChange(async (value) => {
				this.plugin.settings.ai.apiKeySecret = value;
				await this.plugin.saveSettings();
				this.plugin.onSettingsChanged();
			}),
		);
	}

	private async createActions(): Promise<void> {
		try {
			const created = await createDefaultActions(this.app, this.plugin.settings.ai.actionsFolder);
			new Notice(created.length > 0 ? `Created ${created.join(", ")}` : "The default actions already exist.");
		} catch (error) {
			new Notice(`Unable to create the default actions: ${error instanceof Error ? error.message : String(error)}`);
		}
	}

	public getControlValue(key: string): unknown {
		const [feature = "", name = ""] = key.split(".");
		const value = this.featureSettings(feature)?.[name];
		if (NUMBER_KEYS.has(key)) return String(value);
		return LIST_KEYS.has(key) && Array.isArray(value) ? value.join(", ") : value;
	}

	public async setControlValue(key: string, value: unknown): Promise<void> {
		const [feature = "", name = ""] = key.split(".");
		const settings = this.featureSettings(feature);
		if (!settings) return;
		if (NUMBER_KEYS.has(key)) settings[name] = Number(value);
		else if (key === "projects.tag" && typeof value === "string") settings[name] = cleanProjectTag(value);
		else if (key === "weekly.inboxFolder" && typeof value === "string") settings[name] = cleanFolderPath(value);
		else if (key === "ideas.seedSubtag" && typeof value === "string") settings[name] = cleanSeedSubtag(value);
		else settings[name] = LIST_KEYS.has(key) && typeof value === "string" ? parseList(value).map(key === "context.excludedFolders" ? cleanFolderPath : (item) => item).filter((item) => item !== "") : value;
		await this.plugin.saveSettings();
		this.plugin.onSettingsChanged();
	}

	private featureSettings(feature: string): Record<string, unknown> | undefined {
		return (this.plugin.settings as unknown as Record<string, Record<string, unknown> | undefined>)[feature];
	}
}