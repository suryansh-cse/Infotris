import { cp, mkdir, readdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outputDirectory = join(dirname(fileURLToPath(import.meta.url)), "../out");
const prefixedDirectory = join(outputDirectory, "Infotris");

await rm(prefixedDirectory, { recursive: true, force: true });
await mkdir(prefixedDirectory);

for (const entry of await readdir(outputDirectory, { withFileTypes: true })) {
  if (entry.name !== "Infotris") {
    await cp(
      join(outputDirectory, entry.name),
      join(prefixedDirectory, entry.name),
      { recursive: true },
    );
  }
}
