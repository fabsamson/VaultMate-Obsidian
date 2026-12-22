// Serves the files of assets/pro-vault as one module, `virtual:vaultmate-pro-vault`: releases ship only
// main.js, so the pages Quick setup writes are inlined. Used by esbuild and by Vitest.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const PRO_VAULT_MODULE = "virtual:vaultmate-pro-vault";
const ROOT = "assets/pro-vault";

/** Vault path -> text, with LF line ends whatever the checkout. */
export function readProVault() {
	const files = {};
	const walk = (folder) => {
		for (const entry of readdirSync(join(ROOT, folder), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
			const path = folder === "" ? entry.name : `${folder}/${entry.name}`;
			if (entry.isDirectory()) walk(path);
			else files[path.normalize("NFC")] = readFileSync(join(ROOT, path), "utf8").replace(/\r\n/g, "\n");
		}
	};
	walk("");
	return files;
}

/** @returns {import("esbuild").Plugin} */
export function proVaultPlugin() {
	return {
		name: "vaultmate-pro-vault",
		setup(build) {
			build.onResolve({ filter: new RegExp(`^${PRO_VAULT_MODULE}$`) }, () => ({ path: PRO_VAULT_MODULE, namespace: "pro-vault" }));
			build.onLoad({ filter: /.*/, namespace: "pro-vault" }, () => ({ contents: JSON.stringify(readProVault()), loader: "json" }));
		},
	};
}
