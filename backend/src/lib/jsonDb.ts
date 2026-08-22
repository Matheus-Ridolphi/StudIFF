import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const dataDirectory = path.resolve(process.cwd(), "data");

async function ensureDataDirectory() {
  await mkdir(dataDirectory, { recursive: true });
}

function filePath(fileName: string) {
  return path.join(dataDirectory, fileName);
}

export async function readJson<T>(fileName: string, fallback: T): Promise<T> {
  await ensureDataDirectory();

  try {
    const content = await readFile(filePath(fileName), "utf-8");
    return JSON.parse(content) as T;
  } catch {
    await writeJson(fileName, fallback);
    return fallback;
  }
}

export async function writeJson<T>(fileName: string, data: T): Promise<void> {
  await ensureDataDirectory();
  await writeFile(filePath(fileName), JSON.stringify(data, null, 2), "utf-8");
}
