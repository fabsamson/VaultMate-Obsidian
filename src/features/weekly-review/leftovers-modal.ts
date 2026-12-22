// The Weekly review's own window: the notes left in the Inbox and the projects without news.
import type { App } from "obsidian";

import { createSectionHeader } from "../../ui/components";
import { baseName } from "../context/note-meta";
import { JournalModal } from "../journal/journal-modals";
import type { Leftovers } from "./weekly-review";

export class LeftoversModal extends JournalModal {
	public constructor(
		app: App,
		private readonly leftovers: Leftovers,
		closed: (goOn: boolean) => void,
	) {
		super(app);
		this.onClosed = (result) => closed(result === "done");
	}

	public onOpen(): void {
		const { contentEl, leftovers } = this;
		contentEl.createEl("p", { cls: "vaultmate-muted", text: "Open a note to deal with it: it opens in a new tab behind this window." });
		if (leftovers.inbox.length > 0) {
			createSectionHeader(contentEl, `Inbox to empty · ${leftovers.inbox.length}`);
			this.list(leftovers.inbox.map((path) => ({ path, detail: "" })));
		}
		if (leftovers.stale.length > 0) {
			createSectionHeader(contentEl, `Projects without news · ${leftovers.stale.length}`);
			this.list(leftovers.stale.map(({ path, days }) => ({ path, detail: `${days} days` })));
		}
		const actions = contentEl.createDiv({ cls: "vaultmate-actions" });
		this.button(actions, "Continue", true, () => {
			this.written = true;
			this.close();
		}).focus();
	}

	private list(rows: ReadonlyArray<{ path: string; detail: string }>): void {
		const list = this.contentEl.createEl("ul", { cls: "vaultmate-setup-list" });
		for (const { path, detail } of rows) {
			const item = list.createEl("li");
			const link = item.createEl("button", { cls: "vaultmate-link", text: baseName(path), attr: { type: "button" } });
			link.addEventListener("click", () => void this.app.workspace.openLinkText(path, "", "tab"));
			if (detail !== "") item.createSpan({ cls: "vaultmate-muted", text: detail });
		}
	}
}
