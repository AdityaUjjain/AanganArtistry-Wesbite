import { access, readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";

const pages = ["index.html", "marketplace_candles.html", "checkout.html", "admin.html", "404.html"];
const failures = [];

for (const page of pages) {
  const source = await readFile(page, "utf8");
  if (!source.includes("<!DOCTYPE html>")) failures.push(`${page}: missing doctype`);
  if (!source.includes('name="viewport"')) failures.push(`${page}: missing viewport`);
  if (!source.includes("<title>")) failures.push(`${page}: missing title`);
  if (!source.includes("<main")) failures.push(`${page}: missing semantic main`);

  const localReferences = [...source.matchAll(/(?:href|src)="([^"#?]+)"/g)]
    .map((match) => match[1])
    .filter((value) => !/^(https?:|mailto:|tel:|data:|javascript:)/.test(value))
    .filter((value) => extname(value));

  for (const reference of localReferences) {
    const cleanReference = reference.replace(/^\.\//, "");
    try {
      await access(resolve(cleanReference));
    } catch {
      failures.push(`${page}: missing local asset ${reference}`);
    }
  }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Validated ${pages.length} pages and their local assets.`);
