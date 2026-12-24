/**
 * Unified server environment reader for Node.js (.env), Vite (import.meta.env),
 * and Cloudflare Workers (process.env + cloudflare:workers).
 */

let cachedCfEnv: Record<string, unknown> | null = null;
let cfEnvChecked = false;

export async function loadRuntimeEnv(): Promise<Record<string, unknown> | null> {
  if (cfEnvChecked) return cachedCfEnv;
  cfEnvChecked = true;
  try {
    // Dynamic import so local Node/Vite dev does not fail on cloudflare:workers
    const cfMod = await import(/* @vite-ignore */ "cloudflare:workers");
    if (cfMod && cfMod.env) {
      cachedCfEnv = cfMod.env as Record<string, unknown>;
    }
  } catch {
    cachedCfEnv = null;
  }
  return cachedCfEnv;
}

export function getEnvSync(name: string): string {
  const cfGlobalEnv = (globalThis as unknown as { __env__?: Record<string, unknown> }).__env__;
  if (cfGlobalEnv && typeof cfGlobalEnv[name] === "string" && (cfGlobalEnv[name] as string).length > 0) {
    return cfGlobalEnv[name] as string;
  }

  const fromProcess =
    typeof process !== "undefined" && process.env ? process.env[name] : undefined;
  if (typeof fromProcess === "string" && fromProcess.length > 0) {
    return fromProcess;
  }

  const metaEnv = (import.meta as unknown as { env?: Record<string, unknown> }).env;
  const fromMeta = metaEnv ? metaEnv[name] : undefined;
  if (typeof fromMeta === "string" && fromMeta.length > 0) {
    return fromMeta;
  }

  if (cachedCfEnv && typeof cachedCfEnv[name] === "string") {
    return cachedCfEnv[name] as string;
  }

  return "";
}

export async function getEnv(name: string): Promise<string> {
  const syncVal = getEnvSync(name);
  if (syncVal) return syncVal;

  const cfEnv = await loadRuntimeEnv();
  if (cfEnv && typeof cfEnv[name] === "string") {
    return cfEnv[name] as string;
  }

  return "";
}
