// The result of Check vault setup: what to fix first, then what works.
import { setIcon, type App } from "obsidian";

import { createSectionHeader } from "../../ui/components";
import { JournalModal } from "../journal/journal-modals";
import type { CheckItem } from "./vault-check";

export class VaultCheckModal extends JournalModal {
	public constructor(
		app: App,
		private readonly items: readonly CheckItem[] | null,
		private readonly quickSetup: () => void,
	) {
		super(app);
	}

	public onOpen(): void {
		const { contentEl, items } = this;
		if (!items) {
			createSectionHeader(contentEl, "Check vault setup");
			contentEl.createEl("p", { text: "This vault does not have the work pages yet. Quick setup creates them." });
		} else {
			const bad = items.filter((item) => !item.ok);
			createSectionHeader(contentEl, bad.length === 0 ? "Everything is ready" : `${bad.length} ${bad.length === 1 ? "thing" : "things"} to fix`);
			if (bad.length > 0) this.list(bad);
			const good = items.filter((item) => item.ok);
			if (good.length > 0) {
				if (bad.length > 0) createSectionHeader(contentEl, "Working");
				this.list(good);
			}
		}
		const actions = contentEl.createDiv({ cls: "vaultmate-actions" });
		this.button(actions, "Quick setup…", !items, () => {
			this.close();
			this.quickSetup();
		});
		this.button(actions, "Close", !!items, () => this.close());
	}

	private list(items: readonly CheckItem[]): void {
		const list = this.contentEl.createEl("ul", { cls: "vaultmate-setup-checks" });
		for (const item of items) {
			const row = list.createEl("li");
			setIcon(row.createSpan({ cls: "vaultmate-setup-icon", attr: { role: "img", "aria-label": item.ok ? "Ready" : "To fix" } }), item.ok ? "check" : "triangle-alert");
			const text = row.createDiv();
			text.createEl("strong", { text: item.name });
			text.createDiv({ cls: "vaultmate-muted", text: item.text });
		}
	}
}
