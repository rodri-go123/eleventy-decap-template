import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const uploadsRoot = path.resolve("content/uploads");
const supportedExtensions = new Set([".jpg", ".jpeg", ".png"]);

async function findImages(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name === "_processed") continue;

    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await findImages(entryPath)));
      continue;
    }

    if (supportedExtensions.has(path.extname(entry.name).toLowerCase())) {
      files.push(entryPath);
    }
  }

  return files;
}

const images = await findImages(uploadsRoot);

for (const imagePath of images) {
  const outputDirectory = path.join(path.dirname(imagePath), "_processed");
  const outputName = `${path.basename(imagePath, path.extname(imagePath))}.webp`;
  const outputPath = path.join(outputDirectory, outputName);

  await mkdir(outputDirectory, { recursive: true });
  await sharp(imagePath).webp({ quality: 85 }).toFile(outputPath);
  console.log(`Converted to WebP: ${imagePath} -> ${outputPath}`);
}

console.log(
  `✅ Conversion complete! Images saved in '_processed' subfolders inside ${uploadsRoot}.`
);