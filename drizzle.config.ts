import { defineConfig } from "drizzle-kit";

// Load env for standalone drizzle-kit commands (Next.js loads these
// automatically for the app itself, but drizzle-kit runs outside Next).
// Try .env.local first (Next.js convention), fall back to .env.
for (const path of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(path);
    break;
  } catch {
    // Keep trying.
  }
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
