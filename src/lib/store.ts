
import fs from "fs/promises";
import path from "path";
import { syncToGithub } from "./github";
const DATA = path.join(process.cwd(), "data");
export const DATA_FILES = ["site.json","products.json","categories.json","posts.json","faqs.json","promotions.json","tracking.json","ai.json","github.json","users.json","secrets.json","stats.json","inbox.json","newsletter.json","security.json"] as const;
export type DataFile = typeof DATA_FILES[number];
export async function readData<T>(file: DataFile): Promise<T> {
  const raw = await fs.readFile(path.join(DATA, file), "utf8");
  return JSON.parse(raw) as T;
}
export async function writeData(file: DataFile, data: unknown, message?: string): Promise<{local:boolean;github:boolean;githubError?:string}> {
  const text = JSON.stringify(data, null, 2) + "\n";
  let local = false;
  try { await fs.writeFile(path.join(DATA, file), text, "utf8"); local = true; } catch { local = false; }
  const gh = await syncToGithub("data/" + file, text, message || ("Update " + file + " from admin"));
  return { local, github: gh.ok, githubError: gh.error };
}
export async function readAllData(): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  for (const f of DATA_FILES) { try { out[f] = await readData(f); } catch { out[f] = null; } }
  return out;
}
