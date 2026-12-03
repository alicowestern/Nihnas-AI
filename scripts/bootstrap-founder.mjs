#!/usr/bin/env node
/**
 * Secure one-time bootstrap script to create the initial Founder account
 * in Supabase Auth and register them in `public.admin_users` with role = 'founder'.
 *
 * Usage:
 *   node scripts/bootstrap-founder.mjs
 *
 * Requires `.env.local` (or environment variables):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *   INITIAL_FOUNDER_EMAIL (optional; prompts if omitted)
 *
 * Never hardcodes passwords or exposes a public signup endpoint.
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local or environment."
  );
  process.exit(1);
}

const realtime =
  typeof globalThis.WebSocket === "undefined"
    ? {
        transport: class NoopServerWebSocket {
          constructor() {
            throw new Error("Realtime WebSockets require Node.js 22+.");
          }
        },
      }
    : undefined;

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
  ...(realtime ? { realtime } : {}),
});

async function main() {
  const { data: existingFounders, error: checkError } = await supabase
    .from("admin_users")
    .select("id, email, full_name")
    .eq("role", "founder");

  if (checkError) {
    console.error("Failed checking existing founders (have migrations run?):", checkError.message);
    process.exit(1);
  }

  if (existingFounders && existingFounders.length > 0) {
    console.log("A Founder account is already registered:", existingFounders[0].email);
    console.log("Aborting bootstrap to preserve existing founder ownership.");
    process.exit(0);
  }

  const rl = readline.createInterface({ input, output });
  try {
    const defaultEmail = process.env.INITIAL_FOUNDER_EMAIL || "";
    const emailInput = await rl.question(
      `Initial Founder Email${defaultEmail ? ` [${defaultEmail}]` : ""}: `
    );
    const email = (emailInput.trim() || defaultEmail).toLowerCase();

    if (!email || !email.includes("@")) {
      console.error("A valid email address is required.");
      process.exit(1);
    }

    const fullName = (await rl.question("Founder Full Name: ")).trim();
    if (!fullName) {
      console.error("Full name is required.");
      process.exit(1);
    }

    const password = await rl.question(
      "Initial Password (min 12 chars; change immediately after login): "
    );
    if (password.length < 12) {
      console.error("Password must be at least 12 characters.");
      process.exit(1);
    }

    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (createError || !created.user) {
      console.error("Failed to create Supabase Auth user:", createError?.message);
      process.exit(1);
    }

    const { error: insertError } = await supabase.from("admin_users").insert({
      id: created.user.id,
      email,
      full_name: fullName,
      role: "founder",
      is_active: true,
      created_by: created.user.id,
    });

    if (insertError) {
      console.error("Failed inserting admin_users founder record:", insertError.message);
      process.exit(1);
    }

    await supabase.from("audit_logs").insert({
      actor_id: created.user.id,
      actor_email: email,
      actor_role: "founder",
      action: "bootstrap_founder",
      entity_type: "admin_users",
      entity_id: created.user.id,
      details: { note: "Initial founder account provisioned via CLI bootstrap." },
    });

    console.log("\nFounder account created successfully!");
    console.log(`Email: ${email}`);
    console.log("Sign in at /admin/login");
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error("Bootstrap error:", err);
  process.exit(1);
});
