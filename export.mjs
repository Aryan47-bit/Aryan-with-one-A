import { models } from "./models.ts";
import { Group } from "three";
import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("exports", { recursive: true });
models().banks.forEach((meshes, i) => {
  const group = new Group();
  group.name = ["guitar", "piano", "drums", "flute"][i];
  group.add(...meshes);
  writeFileSync(
    "exports/" + group.name + ".json",
    JSON.stringify(group.toJSON()),
  );
});
