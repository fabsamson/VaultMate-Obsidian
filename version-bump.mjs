// Runs in `npm version <x.y.z> --no-git-tag-version`: copies the new version of package.json to the other files.
import fs from "node:fs";

const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
const manifest = JSON.parse(fs.readFileSync("manifest.json", "utf8"));
const versions = JSON.parse(fs.readFileSync("versions.json", "utf8"));
manifest.version = version;
versions[version] = manifest.minAppVersion;
fs.writeFileSync("manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
fs.writeFileSync("versions.json", `${JSON.stringify(versions, null, 2)}\n`);
fs.writeFileSync("README.md", fs.readFileSync("README.md", "utf8").replace(/^Current version: .*$/m, `Current version: ${version}.`));
