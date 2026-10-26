// The way back to the VaultMate Android app (see README, "Back link"). Pure.
//
//   obsidian://vaultmate-idea|vaultmate-review|vaultmate-daily?...&back=app
//   -> vaultmate://back?kind=idea|review|daily&result=done|cancel|error
//   obsidian://vaultmate-monthly?month=YYYY-MM&back=app | vaultmate-weekly?week=GGGG-Www&back=app
//   -> vaultmate://back?kind=monthly|weekly&result=done | result=failed&reason=...

export type BackKind = "idea" | "review" | "daily" | "monthly" | "weekly";
export type BackResult = "done" | "cancel" | "error" | "failed";

/** Whether the link asks to return to the app once the work is finished. */
export function wantsBack(params: Readonly<Record<string, string | undefined>>): boolean {
	return params.back === "app";
}

export function backUrl(kind: BackKind, result: BackResult, reason?: string): string {
	const base = `vaultmate://back?kind=${kind}&result=${result}`;
	return reason ? `${base}&reason=${encodeURIComponent(reason)}` : base;
}

/** The vault path of a daily note: the folder of the Daily notes plugin (may be empty or have slashes around it), then the formatted name with `.md`. */
export function dailyNotePath(folder: string | undefined, name: string): string {
	const parts = (folder ?? "").split("/").filter((part) => part.trim() !== "");
	return [...parts, `${name}.md`].join("/");
}
