import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv, getEnvSync, loadRuntimeEnv } from "./env";

function getSessionSecret(): string {
  return getEnvSync("SESSION_SECRET") || "change-this-session-secret-in-production";
}

export async function getSupabaseAuthClients(): Promise<{
  url: string;
  adminClient: SupabaseClient | null;
  anonClient: SupabaseClient | null;
}> {
  await loadRuntimeEnv();

  let rawUrl =
    (await getEnv("SUPABASE_URL")) ||
    (await getEnv("VITE_SUPABASE_URL")) ||
    "";

  if (rawUrl.endsWith("/rest/v1/") || rawUrl.endsWith("/rest/v1")) {
    rawUrl = rawUrl.replace(/\/rest\/v1\/?$/, "");
  }
  rawUrl = rawUrl.replace(/\/+$/, "");

  const serviceRoleKey =
    (await getEnv("SUPABASE_SERVICE_ROLE_KEY")) ||
    (await getEnv("SERVICE_ROLE_KEY")) ||
    "";

  const anonKey =
    (await getEnv("SUPABASE_ANON_KEY")) ||
    (await getEnv("VITE_SUPABASE_ANON_KEY")) ||
    "";

  let adminClient: SupabaseClient | null = null;
  let anonClient: SupabaseClient | null = null;

  try {
    if (rawUrl && serviceRoleKey) {
      adminClient = createClient(rawUrl, serviceRoleKey, {
        auth: { persistSession: false },
      });
    }
  } catch (err) {
    console.warn("Could not create Supabase adminClient:", err);
  }

  try {
    if (rawUrl && anonKey) {
      anonClient = createClient(rawUrl, anonKey, {
        auth: { persistSession: false },
      });
    }
  } catch (err) {
    console.warn("Could not create Supabase anonClient:", err);
  }

  return { url: rawUrl, adminClient, anonClient };
}

interface RateLimitEntry {
  attempts: number;
  blockedUntil: number;
}
const loginAttempts = new Map<string, RateLimitEntry>();

export function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
}

const ADMIN_SALT = "laxman50thbashsalt2026";

export function checkRateLimit(key: string): { allowed: boolean; waitSeconds?: number } {
  const entry = loginAttempts.get(key.toLowerCase());
  const now = Date.now();

  if (entry && entry.blockedUntil > now) {
    const waitSeconds = Math.ceil((entry.blockedUntil - now) / 1000);
    return { allowed: false, waitSeconds };
  }

  return { allowed: true };
}

export function recordFailedAttempt(key: string): void {
  const now = Date.now();
  const k = key.toLowerCase();
  const entry = loginAttempts.get(k) || { attempts: 0, blockedUntil: 0 };
  entry.attempts += 1;

  if (entry.attempts >= 5) {
    entry.blockedUntil = now + 10 * 60 * 1000;
  }

  loginAttempts.set(k, entry);
}

export function resetRateLimit(key: string): void {
  loginAttempts.delete(key.toLowerCase());
}

/**
 * STRICT SUPABASE AUTHENTICATION:
 * Admin can ONLY log in with valid credentials verified against Supabase Auth.
 * Avoids calling auth.admin.listUsers() or extra table queries to minimize Supabase usage.
 */
export async function verifyAdminCredentials(
  identifier: string,
  password: string
): Promise<{ success: boolean; username?: string; error?: string }> {
  const cleanId = identifier.trim();
  const { adminClient, anonClient, url } = await getSupabaseAuthClients();

  if (!url || (!anonClient && !adminClient)) {
    const missing: string[] = [];
    if (!url) missing.push("SUPABASE_URL");
    if (!anonClient) missing.push("SUPABASE_ANON_KEY");
    if (!adminClient) missing.push("SERVICE_ROLE_KEY");
    return {
      success: false,
      error: `Supabase connection could not be established (missing/invalid: ${missing.join(", ")}). Please check Cloudflare Worker Variables & Secrets and redeploy.`,
    };
  }

  const client = anonClient || adminClient;

  // Supabase Built-in Auth (Email + Password)
  if (client) {
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: cleanId,
        password: password,
      });

      if (!error && data?.user) {
        const userIdentifier = data.user.email || cleanId;
        return { success: true, username: userIdentifier };
      }

      if (error) {
        console.warn("Supabase auth signInWithPassword failed:", error.message);
      }
    } catch (err: any) {
      console.warn("Supabase auth exception:", err?.message || err);
    }
  }

  return {
    success: false,
    error: "Invalid admin credentials. Please enter your Supabase email and password.",
  };
}

export function createSessionToken(username: string): string {
  const secret = getSessionSecret();
  const timestamp = Date.now();
  const expiresAt = timestamp + 7 * 24 * 60 * 60 * 1000;
  const payload = `${username}:${expiresAt}`;
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return Buffer.from(`${payload}:${signature}`).toString("base64url");
}

export function verifySessionToken(token: string): { valid: boolean; username?: string } {
  if (!token) return { valid: false };

  try {
    const secret = getSessionSecret();
    const decoded = Buffer.from(token, "base64url").toString("utf-8");
    const parts = decoded.split(":");
    if (parts.length !== 3) return { valid: false };

    const [username, expiresAtStr, signature] = parts;
    if (!username || !expiresAtStr || !signature) return { valid: false };

    const expiresAt = Number(expiresAtStr);

    if (isNaN(expiresAt) || Date.now() > expiresAt) {
      return { valid: false };
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${username}:${expiresAtStr}`)
      .digest("hex");

    const sigBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expectedSignature, "hex");

    if (
      sigBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expectedBuffer)
    ) {
      return { valid: true, username };
    }
  } catch (err) {
    console.error("Session verification failed:", err);
  }

  return { valid: false };
}
