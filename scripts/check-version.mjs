// Checks that every file names the same version, and prints it. Used by the CI and release workflows.
import { readFileSync } from "node:fs";

const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const manifest = json("manifest.json");
const { version } = manifest;
const problems = [];
if (!/^\d+\.\d+\.\d+$/.test(version)) problems.push(`manifest.json: "${version}" is not x.y.z`);
if (json("package.json").version !== version) problems.push("package.json has another version");
if (json("package-lock.json").version !== version) problems.push("package-lock.json has another version");
if (json("versions.json")[version] !== manifest.minAppVersion) problems.push(`versions.json does not map ${version} to ${manifest.minAppVersion}`);
if (!readFileSync("README.md", "utf8").includes(`Current version: ${version}.`)) problems.push("README.md names another current version");
if (problems.length > 0) {
	console.error(`Version ${version} of manifest.json:\n- ${problems.join("\n- ")}\nRun: npm version <x.y.z> --no-git-tag-version`);
	process.exit(1);
}
console.log(version);
