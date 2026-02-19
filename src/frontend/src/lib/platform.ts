import { platform } from "@tauri-apps/plugin-os";

let _platform: string | null = null;

export async function getPlatform(): Promise<string> {
  if (_platform) return _platform;
  try {
    _platform = await platform();
    return _platform;
  } catch {
    return "unknown";
  }
}

export async function isAndroid(): Promise<boolean> {
  const p = await getPlatform();
  return p === "android";
}

export async function isDesktop(): Promise<boolean> {
  const p = await getPlatform();
  return p === "macos" || p === "windows" || p === "linux";
}

export async function isMacOS(): Promise<boolean> {
  const p = await getPlatform();
  return p === "macos";
}
