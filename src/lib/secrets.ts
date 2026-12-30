
import { readData, writeData } from "./store";
import { decryptText, encryptText } from "./crypto";
type SecretsFile = { secrets: Record<string, string> };
export async function getSecret(name: string): Promise<string> {
  try {
    const f = await readData<SecretsFile>("secrets.json");
    const v = f.secrets[name];
    return v ? decryptText(v) : "";
  } catch { return ""; }
}
export async function setSecret(name: string, value: string): Promise<void> {
  const f = await readData<SecretsFile>("secrets.json").catch(() => ({ secrets: {} as Record<string,string> }));
  if (value) f.secrets[name] = encryptText(value); else delete f.secrets[name];
  const r = await writeData("secrets.json", f, "Update encrypted settings");
  if (!r.local && !r.github) throw new Error("Could not save. Configure GitHub sync or run on a writable server.");
}
export async function secretStatus(): Promise<Record<string, boolean>> {
  const f = await readData<SecretsFile>("secrets.json").catch(() => ({ secrets: {} as Record<string,string> }));
  const out: Record<string, boolean> = {};
  for (const k of Object.keys(f.secrets)) out[k] = true;
  return out;
}
