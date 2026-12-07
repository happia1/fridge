import "server-only";
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { promisify } from "node:util";

export type NaverEvent = { title: string; time: string };

export async function getNaverEvents(): Promise<NaverEvent[]> {
  if (process.platform !== "darwin" || !process.env.FRIDGE_PERSONAL_EMAIL) return [];

  try {
    const { stdout } = await promisify(execFile)(
      resolve("scripts/.fridge-calendar"), [], { timeout: 2500 }
    );
    return JSON.parse(stdout) as NaverEvent[];
  } catch {
    return [];
  }
}
